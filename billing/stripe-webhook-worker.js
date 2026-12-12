/**
 * Econify Billing & Pro AI Tutor Cloudflare Worker (Zero-Dependency, $0/month)
 *
 * Routes:
 *   GET  /health          -> Health check
 *   POST /stripe-webhook  -> Stripe subscription webhook -> updates Neon profiles.plan
 *   POST /tutor           -> Pro-only AP Econ AI Tutor (verifies Neon JWT + plan='pro', proxies Gemini 3.5 Flash)
 *   POST /redeem-code     -> Redeems a revocable lifetime Pro invite code (verifies Neon JWT)
 *   POST /admin/codes     -> Owner-only code manager (list, create, revoke, restore via X-Admin-Secret)
 *
 * Cloudflare Worker Secrets (Settings -> Variables and Secrets -> Add Encrypted Secret):
 *   - STRIPE_WEBHOOK_SECRET : whsec_... (from Stripe Developers -> Webhooks)
 *   - NEON_DATABASE_URL     : postgresql://... (from Neon Console -> Connect)
 *   - GEMINI_API_KEY        : Your Google AI Studio Gemini API key (NEVER commit to git!)
 *   - ADMIN_SECRET          : Your private owner passcode for managing/revoking Pro invite codes
 */

const SIGNATURE_TOLERANCE_SEC = 300;
const NEON_DATA_API_BASE = 'https://ep-sweet-silence-beamwrvd.apirest.c-9.us-east-2.aws.neon.tech/neondb/rest/v1';
const GEMINI_MODEL = 'gemini-3.5-flash';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Secret'
};

function jsonResponse(obj, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json', ...extraHeaders }
  });
}

function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function verifyStripeSignature(rawBody, sigHeader, secret) {
  if (!sigHeader || !secret) return false;
  const parts = sigHeader.split(',').map((p) => p.trim());
  let timestamp = '';
  const signatures = [];
  for (const p of parts) {
    if (p.startsWith('t=')) timestamp = p.slice(2);
    else if (p.startsWith('v1=')) signatures.push(p.slice(3));
  }
  if (!timestamp || !signatures.length) return false;

  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum)) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - tsNum) > SIGNATURE_TOLERANCE_SEC) return false;

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signedPayload = `${timestamp}.${rawBody}`;
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signedPayload));
  const expectedHex = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return signatures.some((sig) => timingSafeEqualHex(sig, expectedHex));
}

async function neonSql(databaseUrl, query, params = []) {
  const parsed = new URL(databaseUrl);
  const endpoint = `https://${parsed.hostname}/sql`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Neon-Connection-String': databaseUrl
    },
    body: JSON.stringify({ query, params })
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Neon SQL error (${res.status}): ${errText}`);
  }
  return res.json();
}

async function verifyProViaNeonJwt(jwt) {
  if (!jwt || jwt.split('.').length !== 3) {
    return { ok: false, status: 401, error: 'Missing or invalid session token. Please sign in again.' };
  }
  const res = await fetch(`${NEON_DATA_API_BASE}/profiles?select=id,plan&limit=1`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${jwt}`,
      Accept: 'application/json'
    }
  });
  if (res.status === 401 || res.status === 403) {
    return { ok: false, status: 401, error: 'Your session expired. Please sign in again.' };
  }
  if (!res.ok) {
    return { ok: false, status: 502, error: 'Could not verify your Econify Pro subscription.' };
  }
  const rows = await res.json().catch(() => []);
  const profile = Array.isArray(rows) ? rows[0] : null;
  if (!profile || profile.plan !== 'pro') {
    return { ok: false, status: 403, error: 'Econify Pro is required to use the AI Econ Tutor.' };
  }
  return { ok: true, userId: profile.id };
}

async function handleTutorRequest(request, env) {
  if (!env.GEMINI_API_KEY) {
    return jsonResponse(
      { error: 'AI Tutor is not activated yet. Add GEMINI_API_KEY as an encrypted secret in your Cloudflare Worker settings.' },
      503,
      CORS_HEADERS
    );
  }

  const authHeader = request.headers.get('Authorization') || '';
  const jwt = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const check = await verifyProViaNeonJwt(jwt);
  if (!check.ok) {
    return jsonResponse({ error: check.error }, check.status, CORS_HEADERS);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400, CORS_HEADERS);
  }

  const rawMessages = Array.isArray(body?.messages) ? body.messages.slice(-12) : [];
  if (!rawMessages.length) {
    return jsonResponse({ error: 'Ask a question to start the AI Tutor.' }, 400, CORS_HEADERS);
  }

  const contents = rawMessages
    .map((m) => {
      const text = String(m?.text || '').trim().slice(0, 2000);
      if (!text) return null;
      return {
        role: m?.role === 'assistant' ? 'model' : 'user',
        parts: [{ text }]
      };
    })
    .filter(Boolean);

  if (!contents.length) {
    return jsonResponse({ error: 'Empty message.' }, 400, CORS_HEADERS);
  }

  const simContext = body?.simContext && typeof body.simContext === 'object' ? body.simContext : null;
  let contextNote = '';
  if (simContext && simContext.inWorkspace && simContext.title) {
    const metricsStr = Array.isArray(simContext.metrics) && simContext.metrics.length
      ? simContext.metrics.map((m) => `${m.label}: ${m.value}`).join(', ')
      : '';
    contextNote = `\nActive simulator context: ${simContext.course || 'AP Economics'} — ${simContext.title} (${simContext.topic || ''}).${metricsStr ? ` Live readouts: ${metricsStr}.` : ''}`;
  }

  const systemText = [
    'You are Econify AI Tutor, an expert AP Microeconomics and AP Macroeconomics teacher aligned with the Fall 2026 College Board CED.',
    'Style: concise, crisp, encouraging, and exam-focused. Use short paragraphs or bullet points, clear curve-shift notation (e.g., AD→, SRAS←, P↑, Q↓), and College Board FRQ scoring logic.',
    'When the student asks to be quizzed, ask ONE sharp AP-style question at a time and wait for their answer before revealing the full explanation.',
    'When grading a student answer, tell them directly whether it would earn the AP FRQ point and why.',
    contextNote
  ].join(' ');

  const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
  const gemRes = await fetch(geminiEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemText }] },
      contents,
      generationConfig: {
        temperature: 0.45,
        maxOutputTokens: 700
      }
    })
  });

  const gemData = await gemRes.json().catch(() => ({}));
  if (!gemRes.ok) {
    const msg = gemData?.error?.message || `Gemini API error (${gemRes.status})`;
    return jsonResponse({ error: msg }, 502, CORS_HEADERS);
  }

  const parts = gemData?.candidates?.[0]?.content?.parts || [];
  const reply = parts.map((p) => p?.text || '').join('').trim();
  if (!reply) {
    return jsonResponse({ error: 'The AI Tutor returned an empty response. Please try again.' }, 502, CORS_HEADERS);
  }

  return jsonResponse({ reply }, 200, CORS_HEADERS);
}

function normalizePromoCode(raw) {
  return String(raw || '').trim().toUpperCase();
}

function isValidPromoCode(code) {
  return /^[A-Z0-9][A-Z0-9_-]{2,39}$/.test(code);
}

async function verifyNeonUserJwt(jwt) {
  if (!jwt || jwt.split('.').length !== 3) {
    return { ok: false, status: 401, error: 'Missing or invalid session token. Please sign in again.' };
  }
  const res = await fetch(`${NEON_DATA_API_BASE}/profiles?select=id,email,plan,promo_code,stripe_subscription_id&limit=1`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${jwt}`,
      Accept: 'application/json'
    }
  });
  if (res.status === 401 || res.status === 403) {
    return { ok: false, status: 401, error: 'Your session expired. Please sign in again.' };
  }
  if (!res.ok) {
    return { ok: false, status: 502, error: 'Could not verify your Econify account.' };
  }
  const rows = await res.json().catch(() => []);
  const profile = Array.isArray(rows) ? rows[0] : null;
  if (!profile || !profile.id) {
    return { ok: false, status: 404, error: 'Account profile not initialized yet. Refresh the page and try again.' };
  }
  return { ok: true, profile };
}

async function handleRedeemCode(request, env) {
  if (!env.NEON_DATABASE_URL) {
    return jsonResponse({ error: 'Server database connection is not configured.' }, 503, CORS_HEADERS);
  }

  const authHeader = request.headers.get('Authorization') || '';
  const jwt = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const check = await verifyNeonUserJwt(jwt);
  if (!check.ok) {
    return jsonResponse({ error: check.error }, check.status, CORS_HEADERS);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400, CORS_HEADERS);
  }

  const code = normalizePromoCode(body?.code);
  if (!isValidPromoCode(code)) {
    return jsonResponse(
      { error: 'Enter a valid invite code (3–40 letters, numbers, hyphens, or underscores).' },
      400,
      CORS_HEADERS
    );
  }

  const { profile } = check;
  if (profile.plan === 'pro' && profile.promo_code === code) {
    return jsonResponse(
      { ok: true, alreadyPro: true, code, message: 'You already have Econify Pro unlocked with this code.' },
      200,
      CORS_HEADERS
    );
  }

  try {
    const claimed = await neonSql(
      env.NEON_DATABASE_URL,
      `update public.promo_codes
       set uses_count = uses_count + 1
       where code = $1
         and revoked = false
         and (max_uses is null or uses_count < max_uses)
       returning code, note, max_uses, uses_count`,
      [code]
    );

    const claimedRow = Array.isArray(claimed?.rows) ? claimed.rows[0] : null;
    if (!claimedRow) {
      const lookup = await neonSql(
        env.NEON_DATABASE_URL,
        `select code, revoked, max_uses, uses_count from public.promo_codes where code = $1`,
        [code]
      );
      const existing = Array.isArray(lookup?.rows) ? lookup.rows[0] : null;
      if (!existing) {
        return jsonResponse({ error: 'That invite code does not exist.' }, 404, CORS_HEADERS);
      }
      if (existing.revoked) {
        return jsonResponse({ error: 'That invite code has been revoked.' }, 403, CORS_HEADERS);
      }
      return jsonResponse({ error: 'That invite code has reached its maximum number of uses.' }, 403, CORS_HEADERS);
    }

    await neonSql(
      env.NEON_DATABASE_URL,
      `update public.profiles
       set plan = 'pro',
           promo_code = $2,
           updated_at = now()
       where id = $1`,
      [profile.id, code]
    );

    return jsonResponse(
      { ok: true, code, message: 'Lifetime Econify Pro unlocked! Welcome to Pro.' },
      200,
      CORS_HEADERS
    );
  } catch (err) {
    return jsonResponse({ error: `Could not redeem code: ${err.message}` }, 500, CORS_HEADERS);
  }
}

async function handleAdminCodes(request, env) {
  if (!env.ADMIN_SECRET) {
    return jsonResponse(
      { error: 'Admin Code Manager is not activated yet. Add ADMIN_SECRET as an encrypted secret in your Cloudflare Worker settings.' },
      503,
      CORS_HEADERS
    );
  }
  if (!env.NEON_DATABASE_URL) {
    return jsonResponse({ error: 'Server database connection is not configured.' }, 503, CORS_HEADERS);
  }

  const providedSecret = (request.headers.get('X-Admin-Secret') || '').trim();
  if (!providedSecret || !timingSafeEqualHex(providedSecret, String(env.ADMIN_SECRET).trim())) {
    return jsonResponse({ error: 'Invalid admin passcode.' }, 401, CORS_HEADERS);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400, CORS_HEADERS);
  }

  const action = String(body?.action || 'list').trim().toLowerCase();

  try {
    if (action === 'list') {
      const res = await neonSql(
        env.NEON_DATABASE_URL,
        `select c.code,
                c.note,
                c.max_uses,
                c.uses_count,
                c.revoked,
                c.created_at,
                c.revoked_at,
                (select count(*)::int from public.profiles p where p.promo_code = c.code and p.plan = 'pro') as active_users
         from public.promo_codes c
         order by c.revoked asc, c.created_at desc`
      );
      return jsonResponse({ ok: true, codes: res?.rows || [] }, 200, CORS_HEADERS);
    }

    if (action === 'create') {
      const code = normalizePromoCode(body?.code);
      if (!isValidPromoCode(code)) {
        return jsonResponse(
          { error: 'Code must be 3–40 characters using A–Z, 0–9, hyphens, or underscores.' },
          400,
          CORS_HEADERS
        );
      }
      const note = String(body?.note || '').trim().slice(0, 160);
      let maxUses = null;
      if (body?.maxUses !== null && body?.maxUses !== undefined && String(body.maxUses).trim() !== '') {
        const parsed = Number.parseInt(String(body.maxUses), 10);
        if (!Number.isFinite(parsed) || parsed < 1) {
          return jsonResponse({ error: 'Max uses must be a whole number of 1 or higher (or blank for unlimited).' }, 400, CORS_HEADERS);
        }
        maxUses = parsed;
      }

      const inserted = await neonSql(
        env.NEON_DATABASE_URL,
        `insert into public.promo_codes (code, note, max_uses)
         values ($1, $2, $3)
         on conflict (code) do nothing
         returning code, note, max_uses, uses_count, revoked, created_at, revoked_at`,
        [code, note, maxUses]
      );
      const row = Array.isArray(inserted?.rows) ? inserted.rows[0] : null;
      if (!row) {
        return jsonResponse({ error: `Code "${code}" already exists.` }, 409, CORS_HEADERS);
      }
      return jsonResponse({ ok: true, code: { ...row, active_users: 0 } }, 201, CORS_HEADERS);
    }

    if (action === 'revoke') {
      const code = normalizePromoCode(body?.code);
      if (!code) {
        return jsonResponse({ error: 'Missing code to revoke.' }, 400, CORS_HEADERS);
      }

      const revokedRes = await neonSql(
        env.NEON_DATABASE_URL,
        `update public.promo_codes
         set revoked = true,
             revoked_at = now()
         where code = $1
         returning code, revoked, revoked_at`,
        [code]
      );
      if (!Array.isArray(revokedRes?.rows) || !revokedRes.rows.length) {
        return jsonResponse({ error: `Code "${code}" not found.` }, 404, CORS_HEADERS);
      }

      const downgraded = await neonSql(
        env.NEON_DATABASE_URL,
        `update public.profiles
         set plan = case when stripe_subscription_id is not null then 'pro' else 'free' end,
             promo_code = null,
             updated_at = now()
         where promo_code = $1
         returning id`,
        [code]
      );
      const affectedCount = Array.isArray(downgraded?.rows) ? downgraded.rows.length : 0;

      return jsonResponse(
        { ok: true, code, revoked: true, downgradedUsers: affectedCount },
        200,
        CORS_HEADERS
      );
    }

    if (action === 'restore') {
      const code = normalizePromoCode(body?.code);
      if (!code) {
        return jsonResponse({ error: 'Missing code to restore.' }, 400, CORS_HEADERS);
      }

      const restoredRes = await neonSql(
        env.NEON_DATABASE_URL,
        `update public.promo_codes
         set revoked = false,
             revoked_at = null
         where code = $1
         returning code, revoked`,
        [code]
      );
      if (!Array.isArray(restoredRes?.rows) || !restoredRes.rows.length) {
        return jsonResponse({ error: `Code "${code}" not found.` }, 404, CORS_HEADERS);
      }

      return jsonResponse({ ok: true, code, revoked: false }, 200, CORS_HEADERS);
    }

    return jsonResponse({ error: `Unknown admin action: ${action}` }, 400, CORS_HEADERS);
  } catch (err) {
    return jsonResponse({ error: `Admin code operation failed: ${err.message}` }, 500, CORS_HEADERS);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method === 'GET' && url.pathname === '/health') {
      return jsonResponse({
        ok: true,
        service: 'econify-stripe-webhook',
        tutorEnabled: Boolean(env.GEMINI_API_KEY),
        promoAdminEnabled: Boolean(env.ADMIN_SECRET)
      }, 200, CORS_HEADERS);
    }

    if (request.method === 'POST' && url.pathname === '/tutor') {
      return handleTutorRequest(request, env);
    }

    if (request.method === 'POST' && url.pathname === '/redeem-code') {
      return handleRedeemCode(request, env);
    }

    if (request.method === 'POST' && url.pathname === '/admin/codes') {
      return handleAdminCodes(request, env);
    }

    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    const rawBody = await request.text();
    const sigHeader = request.headers.get('stripe-signature') || '';
    const valid = await verifyStripeSignature(rawBody, sigHeader, env.STRIPE_WEBHOOK_SECRET);
    if (!valid) {
      return new Response('Invalid Stripe signature', { status: 400 });
    }

    let event;
    try {
      event = JSON.parse(rawBody);
    } catch {
      return new Response('Invalid JSON', { status: 400 });
    }

    const obj = event?.data?.object || {};

    try {
      if (event.type === 'checkout.session.completed') {
        const userId = typeof obj.client_reference_id === 'string' ? obj.client_reference_id.trim() : '';
        const email = String(obj.customer_details?.email || obj.customer_email || '').trim().toLowerCase();
        const customerId = typeof obj.customer === 'string' ? obj.customer : null;
        const subscriptionId = typeof obj.subscription === 'string' ? obj.subscription : null;

        if (userId) {
          await neonSql(
            env.NEON_DATABASE_URL,
            `insert into public.profiles (id, email, plan, stripe_customer_id, stripe_subscription_id)
             values ($1, $2, 'pro', $3, $4)
             on conflict (id) do update set
               plan = 'pro',
               stripe_customer_id = coalesce(excluded.stripe_customer_id, public.profiles.stripe_customer_id),
               stripe_subscription_id = coalesce(excluded.stripe_subscription_id, public.profiles.stripe_subscription_id),
               updated_at = now()`,
            [userId, email, customerId, subscriptionId]
          );
        } else if (email) {
          await neonSql(
            env.NEON_DATABASE_URL,
            `update public.profiles
             set plan = 'pro',
                 stripe_customer_id = coalesce($2, stripe_customer_id),
                 stripe_subscription_id = coalesce($3, stripe_subscription_id),
                 updated_at = now()
             where lower(email) = $1`,
            [email, customerId, subscriptionId]
          );
        }
      } else if (event.type === 'customer.subscription.updated') {
        const customerId = typeof obj.customer === 'string' ? obj.customer : '';
        const subscriptionId = typeof obj.id === 'string' ? obj.id : '';
        const status = String(obj.status || '').toLowerCase();
        const nextPlan = (status === 'active' || status === 'trialing') ? 'pro' : 'free';

        if (customerId || subscriptionId) {
          await neonSql(
            env.NEON_DATABASE_URL,
            `update public.profiles
             set plan = case when promo_code is not null then 'pro' else $1 end,
                 stripe_subscription_id = coalesce(nullif($2, ''), stripe_subscription_id),
                 updated_at = now()
             where ($3 <> '' and stripe_customer_id = $3)
                or ($2 <> '' and stripe_subscription_id = $2)`,
            [nextPlan, subscriptionId, customerId]
          );
        }
      } else if (event.type === 'customer.subscription.deleted') {
        const customerId = typeof obj.customer === 'string' ? obj.customer : '';
        const subscriptionId = typeof obj.id === 'string' ? obj.id : '';

        if (customerId || subscriptionId) {
          await neonSql(
            env.NEON_DATABASE_URL,
            `update public.profiles
             set plan = case when promo_code is not null then 'pro' else 'free' end,
                 stripe_subscription_id = null,
                 updated_at = now()
             where ($1 <> '' and stripe_customer_id = $1)
                or ($2 <> '' and stripe_subscription_id = $2)`,
            [customerId, subscriptionId]
          );
        }
      }
    } catch (err) {
      return new Response(`Webhook handler error: ${err.message}`, { status: 500 });
    }

    return jsonResponse({ received: true }, 200);
  }
};
