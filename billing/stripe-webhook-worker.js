/**
 * Econify Stripe Webhook Worker (Zero-Dependency, $0/month on Cloudflare Workers)
 *
 * Deploy in 2 minutes via Cloudflare Dashboard -> Workers & Pages -> Create Worker:
 *   1. Paste this entire file into the Worker editor and click Deploy.
 *   2. Under Worker Settings -> Variables and Secrets, add two Encrypted Secrets:
 *        - STRIPE_WEBHOOK_SECRET : whsec_... (from Stripe Developers -> Webhooks)
 *        - NEON_DATABASE_URL     : postgresql://... (from Neon Console -> Connect)
 *   3. In Stripe Developers -> Webhooks -> Add endpoint:
 *        - Endpoint URL: https://<your-worker>.<your-subdomain>.workers.dev/stripe-webhook
 *        - Events: checkout.session.completed, customer.subscription.updated, customer.subscription.deleted
 */

const SIGNATURE_TOLERANCE_SEC = 300;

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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'GET' && url.pathname === '/health') {
      return new Response(JSON.stringify({ ok: true, service: 'econify-stripe-webhook' }), {
        headers: { 'Content-Type': 'application/json' }
      });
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
             set plan = $1,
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
             set plan = 'free',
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

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
