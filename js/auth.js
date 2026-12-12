/**
 * Econify Zero-Dependency Neon Auth & Data API Client
 *
 * Uses native fetch() directly against Neon Auth (Managed Better Auth) and
 * the Neon Data API (PostgREST-compatible REST API) so Econify stays 100%
 * static with a strict `script-src 'self'` CSP and zero third-party scripts.
 */
import {
  isAuthConfigured,
  getNeonAuthBaseUrl,
  getNeonDataApiBaseUrl
} from './authConfig.js';

const JWT_REFRESH_BUFFER_SEC = 45;

let currentUser = null;
let currentProfile = null;
let currentJwt = null;
let currentJwtExp = 0;
let pendingResetToken = null;
const listeners = new Set();

function notifyListeners() {
  const snapshot = getAuthState();
  listeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch {
      // Keep other listeners running
    }
  });
}

async function parseJsonSafe(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function extractErrorMessage(data, fallback) {
  if (!data || typeof data !== 'object') return fallback;
  return (
    data.message ||
    data.error_description ||
    data.error ||
    data.code ||
    fallback
  );
}

function decodeJwtExp(jwt) {
  if (typeof jwt !== 'string') return 0;
  const parts = jwt.split('.');
  if (parts.length !== 3) return 0;
  try {
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '==='.slice((b64.length + 3) % 4);
    const payload = JSON.parse(atob(padded));
    return Number(payload?.exp) || 0;
  } catch {
    return 0;
  }
}

function storeJwt(jwt) {
  if (typeof jwt === 'string' && jwt.split('.').length === 3) {
    currentJwt = jwt;
    currentJwtExp = decodeJwtExp(jwt) || Math.floor(Date.now() / 1000) + 840;
  }
}

function normalizeUser(rawUser) {
  if (!rawUser || !rawUser.id) return null;
  const displayName = String(rawUser.name || rawUser.user_metadata?.display_name || '').trim();
  return {
    id: String(rawUser.id),
    email: String(rawUser.email || ''),
    name: displayName,
    emailVerified: Boolean(rawUser.emailVerified),
    user_metadata: { display_name: displayName }
  };
}

function setAuthSession(user, jwt = null) {
  currentUser = normalizeUser(user);
  if (jwt) storeJwt(jwt);
  if (!currentUser) {
    currentProfile = null;
    currentJwt = null;
    currentJwtExp = 0;
  }
  notifyListeners();
}

export function onAuthChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAuthState() {
  return {
    configured: isAuthConfigured(),
    signedIn: Boolean(currentUser),
    user: currentUser,
    profile: currentProfile
  };
}

async function authFetch(path, { method = 'GET', body = null } = {}) {
  if (!isAuthConfigured()) {
    throw new Error('Accounts are not configured yet. Add your Neon Auth URL and Data API URL in js/authConfig.js.');
  }
  const url = `${getNeonAuthBaseUrl()}${path}`;
  const headers = {};
  if (body !== null) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(url, {
    method,
    credentials: 'include',
    headers,
    body: body !== null ? JSON.stringify(body) : undefined
  });

  const headerJwt = res.headers.get('set-auth-jwt');
  if (headerJwt) storeJwt(headerJwt);

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, `Request failed (${res.status})`));
  }
  return { data, headerJwt };
}

async function refreshSessionAndJwt() {
  if (!isAuthConfigured()) return null;
  try {
    const { data, headerJwt } = await authFetch('/get-session', { method: 'GET' });
    const user = data?.user || null;
    if (!user) {
      setAuthSession(null);
      return null;
    }
    const jwtFromBody = typeof data?.session?.token === 'string' && data.session.token.split('.').length === 3
      ? data.session.token
      : null;
    setAuthSession(user, headerJwt || jwtFromBody);

    // Fallback to Better Auth JWT plugin /token endpoint if set-auth-jwt header wasn't present
    if (!currentJwt) {
      try {
        const tokRes = await authFetch('/token', { method: 'GET' });
        if (tokRes.data?.token) storeJwt(tokRes.data.token);
      } catch {
        // Ignore if /token is unavailable
      }
    }
    return currentJwt;
  } catch {
    return null;
  }
}

async function getValidJwt(forceRefresh = false) {
  const nowSec = Math.floor(Date.now() / 1000);
  if (!forceRefresh && currentJwt && nowSec < currentJwtExp - JWT_REFRESH_BUFFER_SEC) {
    return currentJwt;
  }
  return refreshSessionAndJwt();
}

export async function getAccessToken() {
  return getValidJwt(false);
}

async function restRequest(path, { method = 'GET', body = null, prefer = null } = {}, retried = false) {
  if (!isAuthConfigured()) {
    throw new Error('Accounts are not configured yet. Add your Neon Auth URL and Data API URL in js/authConfig.js.');
  }
  const jwt = await getValidJwt(retried);
  if (!jwt) {
    throw new Error('Please sign in to continue.');
  }
  const headers = {
    Authorization: `Bearer ${jwt}`,
    'Content-Type': 'application/json'
  };
  if (prefer) headers.Prefer = prefer;

  const url = `${getNeonDataApiBaseUrl()}${path}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined
  });

  if (res.status === 401 && !retried) {
    return restRequest(path, { method, body, prefer }, true);
  }

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, `Database request failed (${res.status})`));
  }
  return data;
}

export async function fetchProfile() {
  if (!currentUser?.id) {
    currentProfile = null;
    return null;
  }
  try {
    const uid = encodeURIComponent(currentUser.id);
    const rows = await restRequest(`/profiles?id=eq.${uid}&select=id,email,display_name,plan,onboarding_done`);
    if (Array.isArray(rows) && rows.length > 0) {
      currentProfile = rows[0];
      notifyListeners();
      return currentProfile;
    }

    // First-time user: auto-create their free profile row under RLS
    const created = await restRequest('/profiles', {
      method: 'POST',
      prefer: 'resolution=ignore-duplicates,return=representation',
      body: {
        id: currentUser.id,
        email: currentUser.email,
        display_name: currentUser.name.slice(0, 80),
        plan: 'free'
      }
    });
    if (Array.isArray(created) && created.length > 0) {
      currentProfile = created[0];
      notifyListeners();
      return currentProfile;
    }
  } catch {
    // Keep signed-in user state even if neon/schema.sql hasn't been run yet
  }
  return currentProfile;
}

/**
 * Check URL query params for a Better Auth password-reset token (?token=...)
 * and immediately scrub it from browser history.
 */
function consumeResetTokenFromUrl() {
  const params = new URLSearchParams(window.location.search || '');
  const token = params.get('token');
  if (!token) return false;
  pendingResetToken = token;
  const cleanHash = window.location.hash || '#home';
  history.replaceState(null, '', `${window.location.pathname}${cleanHash}`);
  return true;
}

export async function initAuth() {
  const hasResetToken = consumeResetTokenFromUrl();
  if (!isAuthConfigured()) {
    notifyListeners();
    return { recovery: hasResetToken };
  }

  const jwt = await refreshSessionAndJwt();
  if (currentUser && jwt) {
    await fetchProfile();
  } else if (!currentUser) {
    notifyListeners();
  }
  return { recovery: hasResetToken };
}

export async function signUp({ email, password, displayName = '' }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(displayName || '').trim().slice(0, 80) || cleanEmail.split('@')[0];
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Enter a valid email address.');
  }
  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters.');
  }
  if (password.length > 128) {
    throw new Error('Password must be 128 characters or fewer.');
  }

  const { data, headerJwt } = await authFetch('/sign-up/email', {
    method: 'POST',
    body: {
      email: cleanEmail,
      password,
      name: cleanName
    }
  });

  if (data?.user) {
    setAuthSession(data.user, headerJwt);
    const jwt = await getValidJwt(true);
    if (jwt && currentUser) {
      await fetchProfile();
      return { needsConfirmation: false, user: currentUser };
    }
    return { needsConfirmation: true, user: normalizeUser(data.user) };
  }
  return { needsConfirmation: true, user: null };
}

export async function signIn({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    throw new Error('Enter both your email and password.');
  }

  const { data, headerJwt } = await authFetch('/sign-in/email', {
    method: 'POST',
    body: {
      email: cleanEmail,
      password,
      rememberMe: true
    }
  });

  if (!data?.user) {
    throw new Error('Sign in failed. Please check your email and password.');
  }
  setAuthSession(data.user, headerJwt);
  await getValidJwt(true);
  await fetchProfile();
  return currentUser;
}

export async function signOut() {
  setAuthSession(null);
  if (isAuthConfigured()) {
    try {
      await authFetch('/sign-out', { method: 'POST', body: {} });
    } catch {
      // Local session is already cleared
    }
  }
}

export async function verifyEmailCode({ email, otp }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanOtp = String(otp || '').trim().replace(/\s+/g, '');
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Enter the email address you signed up with.');
  }
  if (!cleanOtp || cleanOtp.length < 4) {
    throw new Error('Enter the verification code sent to your email.');
  }

  const { data, headerJwt } = await authFetch('/email-otp/verify-email', {
    method: 'POST',
    body: {
      email: cleanEmail,
      otp: cleanOtp
    }
  });

  if (data?.user) {
    setAuthSession(data.user, headerJwt);
  }
  const jwt = await getValidJwt(true);
  if (currentUser && jwt) {
    await fetchProfile();
    return { verified: true, signedIn: true, user: currentUser };
  }
  return { verified: true, signedIn: false, user: data?.user || null };
}

export async function resendVerificationCode(email) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Enter your email address first.');
  }
  await authFetch('/email-otp/send-verification-otp', {
    method: 'POST',
    body: {
      email: cleanEmail,
      type: 'email-verification'
    }
  });
}

export async function sendPasswordReset(email) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Enter the email address for your account.');
  }
  const redirectTo = `${window.location.origin}${window.location.pathname}`;
  await authFetch('/request-password-reset', {
    method: 'POST',
    body: { email: cleanEmail, redirectTo }
  });
}

export async function updatePassword(newPassword) {
  if (!newPassword || newPassword.length < 8) {
    throw new Error('New password must be at least 8 characters.');
  }
  if (newPassword.length > 128) {
    throw new Error('New password must be 128 characters or fewer.');
  }
  if (!pendingResetToken) {
    throw new Error('Your password reset link expired. Request a new reset email.');
  }
  await authFetch('/reset-password', {
    method: 'POST',
    body: {
      newPassword,
      token: pendingResetToken
    }
  });
  pendingResetToken = null;
}

export async function markProfileOnboardingDone() {
  if (!currentUser?.id || !isAuthConfigured()) return;
  try {
    const uid = encodeURIComponent(currentUser.id);
    await restRequest(`/profiles?id=eq.${uid}`, {
      method: 'PATCH',
      body: { onboarding_done: true }
    });
    if (currentProfile) {
      currentProfile = { ...currentProfile, onboarding_done: true };
      notifyListeners();
    }
  } catch {
    // Non-blocking sync
  }
}

/* ================================================================
 * CLOUD-SAVED GRAPHS (PERSISTENT PER-USER IN NEON POSTGRES)
 * ================================================================ */
export async function listSavedGraphs() {
  const rows = await restRequest(
    '/saved_graphs?select=id,title,sim_id,is_compare,payload,created_at,updated_at&order=updated_at.desc&limit=50'
  );
  return Array.isArray(rows) ? rows : [];
}

export async function saveGraph({ title, simId, isCompare = false, payload = {} }) {
  if (!currentUser?.id) {
    throw new Error('Sign in to save graphs to your account.');
  }
  const cleanTitle = String(title || '').trim().slice(0, 120);
  if (!cleanTitle) {
    throw new Error('Enter a title for this saved graph.');
  }
  const rows = await restRequest('/saved_graphs', {
    method: 'POST',
    prefer: 'return=representation',
    body: {
      user_id: currentUser.id,
      title: cleanTitle,
      sim_id: String(simId || 'supply_demand').slice(0, 40),
      is_compare: Boolean(isCompare),
      payload
    }
  });
  return Array.isArray(rows) ? rows[0] : rows;
}

export async function deleteSavedGraph(graphId) {
  const id = encodeURIComponent(String(graphId || ''));
  if (!id) throw new Error('Invalid graph ID.');
  await restRequest(`/saved_graphs?id=eq.${id}`, {
    method: 'DELETE'
  });
}

/* ================================================================
 * AP PRACTICE MODE PROGRESS SYNC (PER-USER IN NEON POSTGRES)
 * ================================================================ */
export async function listPracticeProgress() {
  if (!currentUser?.id || !isAuthConfigured()) return [];
  const rows = await restRequest('/practice_progress?select=problem_id&limit=200');
  if (!Array.isArray(rows)) return [];
  return rows
    .map((r) => (typeof r?.problem_id === 'string' ? r.problem_id.trim() : ''))
    .filter(Boolean);
}

export async function savePracticeProgress(problemIds) {
  if (!currentUser?.id || !isAuthConfigured()) return false;
  const list = Array.isArray(problemIds) ? problemIds : [problemIds];
  const uniqueIds = [...new Set(
    list
      .map((id) => String(id || '').trim().slice(0, 60))
      .filter(Boolean)
  )];
  if (!uniqueIds.length) return false;

  await restRequest('/practice_progress', {
    method: 'POST',
    prefer: 'resolution=ignore-duplicates,return=minimal',
    body: uniqueIds.map((problem_id) => ({
      user_id: currentUser.id,
      problem_id
    }))
  });
  return true;
}
