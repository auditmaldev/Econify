/**
 * Econify Zero-Dependency Supabase Auth & Cloud Storage Client
 *
 * Uses native fetch() directly against Supabase GoTrue (/auth/v1) and
 * PostgREST (/rest/v1) so Econify keeps a strict `script-src 'self'` CSP
 * with zero third-party script dependencies.
 */
import { AUTH_CONFIG, isAuthConfigured, getSupabaseBaseUrl } from './authConfig.js';

const SESSION_STORAGE_KEY = 'econify_auth_session_v1';
const REFRESH_BUFFER_SEC = 60;

let currentSession = null;
let currentProfile = null;
const listeners = new Set();

function readStoredSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.access_token) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredSession(session) {
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors in private browsing
  }
}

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

function buildHeaders(accessToken = null, extra = {}) {
  const headers = {
    apikey: AUTH_CONFIG.SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    ...extra
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  return headers;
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
    data.error_description ||
    data.msg ||
    data.message ||
    data.error ||
    fallback
  );
}

function normalizeSession(raw) {
  if (!raw || !raw.access_token) return null;
  const expiresIn = Number(raw.expires_in) || 3600;
  const expiresAt = Number(raw.expires_at) || Math.floor(Date.now() / 1000) + expiresIn;
  return {
    access_token: raw.access_token,
    refresh_token: raw.refresh_token || '',
    token_type: raw.token_type || 'bearer',
    expires_at: expiresAt,
    user: raw.user || null
  };
}

function setSession(session) {
  currentSession = session ? normalizeSession(session) : null;
  writeStoredSession(currentSession);
  if (!currentSession) {
    currentProfile = null;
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
    signedIn: Boolean(currentSession && currentSession.user),
    user: currentSession?.user || null,
    profile: currentProfile
  };
}

async function authRequest(path, { method = 'GET', body = null, accessToken = null } = {}) {
  if (!isAuthConfigured()) {
    throw new Error('Accounts are not configured yet. Add your Supabase URL and Anon Key in js/authConfig.js.');
  }
  const url = `${getSupabaseBaseUrl()}${path}`;
  const res = await fetch(url, {
    method,
    headers: buildHeaders(accessToken),
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, `Request failed (${res.status})`));
  }
  return data;
}

async function restRequest(path, { method = 'GET', body = null, prefer = null } = {}) {
  const token = await getValidAccessToken();
  if (!token) {
    throw new Error('Please sign in to continue.');
  }
  const extra = prefer ? { Prefer: prefer } : {};
  const url = `${getSupabaseBaseUrl()}${path}`;
  const res = await fetch(url, {
    method,
    headers: buildHeaders(token, extra),
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, `Database request failed (${res.status})`));
  }
  return data;
}

async function refreshSession() {
  if (!currentSession?.refresh_token || !isAuthConfigured()) {
    setSession(null);
    return null;
  }
  try {
    const data = await authRequest('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      body: { refresh_token: currentSession.refresh_token }
    });
    if (data?.access_token) {
      setSession(data);
      return currentSession.access_token;
    }
  } catch {
    setSession(null);
  }
  return null;
}

async function getValidAccessToken() {
  if (!currentSession?.access_token) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  if (currentSession.expires_at && nowSec >= currentSession.expires_at - REFRESH_BUFFER_SEC) {
    return refreshSession();
  }
  return currentSession.access_token;
}

export async function fetchProfile() {
  if (!currentSession?.user?.id) {
    currentProfile = null;
    return null;
  }
  try {
    const uid = encodeURIComponent(currentSession.user.id);
    const rows = await restRequest(`/rest/v1/profiles?id=eq.${uid}&select=id,email,display_name,plan,onboarding_done`);
    if (Array.isArray(rows) && rows.length > 0) {
      currentProfile = rows[0];
      notifyListeners();
      return currentProfile;
    }
  } catch {
    // Keep signed-in user state even if profile table isn't migrated yet
  }
  return currentProfile;
}

/**
 * Inspect URL hash for Supabase email confirmation or password-recovery redirect tokens.
 * Clears tokens from the URL bar immediately after consuming them.
 */
async function consumeRedirectHash() {
  const hash = window.location.hash || '';
  if (!hash.includes('access_token=')) return { recovery: false };

  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token') || '';
  const expiresIn = Number(params.get('expires_in')) || 3600;
  const type = params.get('type') || '';

  // Scrub tokens from browser URL/history immediately
  history.replaceState(null, '', `${window.location.pathname}#home`);

  if (!accessToken || !isAuthConfigured()) return { recovery: false };

  try {
    const user = await authRequest('/auth/v1/user', {
      method: 'GET',
      accessToken
    });
    setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: expiresIn,
      user
    });
    await fetchProfile();
    return { recovery: type === 'recovery' };
  } catch {
    return { recovery: false };
  }
}

export async function initAuth() {
  if (!isAuthConfigured()) {
    notifyListeners();
    return { recovery: false };
  }

  const redirectResult = await consumeRedirectHash();
  if (currentSession) {
    return redirectResult;
  }

  const stored = readStoredSession();
  if (!stored) {
    notifyListeners();
    return { recovery: false };
  }

  currentSession = stored;
  const token = await getValidAccessToken();
  if (!token) {
    setSession(null);
    return { recovery: false };
  }

  try {
    const user = await authRequest('/auth/v1/user', {
      method: 'GET',
      accessToken: token
    });
    if (user?.id) {
      currentSession = { ...currentSession, user };
      writeStoredSession(currentSession);
      notifyListeners();
      await fetchProfile();
    } else {
      setSession(null);
    }
  } catch {
    const refreshed = await refreshSession();
    if (refreshed) {
      await fetchProfile();
    } else {
      setSession(null);
    }
  }

  return { recovery: false };
}

export async function signUp({ email, password, displayName = '' }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(displayName || '').trim().slice(0, 80);
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Enter a valid email address.');
  }
  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters.');
  }

  const data = await authRequest('/auth/v1/signup', {
    method: 'POST',
    body: {
      email: cleanEmail,
      password,
      data: { display_name: cleanName }
    }
  });

  if (data?.access_token && data?.user) {
    setSession(data);
    await fetchProfile();
    return { needsConfirmation: false, user: data.user };
  }
  return { needsConfirmation: true, user: data?.user || null };
}

export async function signIn({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    throw new Error('Enter both your email and password.');
  }

  const data = await authRequest('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: { email: cleanEmail, password }
  });

  if (!data?.access_token) {
    throw new Error('Sign in failed. Please check your credentials.');
  }
  setSession(data);
  await fetchProfile();
  return currentSession.user;
}

export async function signOut() {
  const token = currentSession?.access_token;
  setSession(null);
  if (token && isAuthConfigured()) {
    try {
      await authRequest('/auth/v1/logout', { method: 'POST', accessToken: token });
    } catch {
      // Local session is already cleared
    }
  }
}

export async function sendPasswordReset(email) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Enter the email address for your account.');
  }
  await authRequest('/auth/v1/recover', {
    method: 'POST',
    body: { email: cleanEmail }
  });
}

export async function updatePassword(newPassword) {
  if (!newPassword || newPassword.length < 8) {
    throw new Error('New password must be at least 8 characters.');
  }
  const token = await getValidAccessToken();
  if (!token) throw new Error('Your reset link expired. Request a new password reset.');
  await authRequest('/auth/v1/user', {
    method: 'PUT',
    accessToken: token,
    body: { password: newPassword }
  });
}

export async function markProfileOnboardingDone() {
  if (!currentSession?.user?.id || !isAuthConfigured()) return;
  try {
    const uid = encodeURIComponent(currentSession.user.id);
    await restRequest(`/rest/v1/profiles?id=eq.${uid}`, {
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
 * CLOUD-SAVED GRAPHS (PERSISTENT PER-USER IN SUPABASE POSTGRES)
 * ================================================================ */
export async function listSavedGraphs() {
  const rows = await restRequest(
    '/rest/v1/saved_graphs?select=id,title,sim_id,is_compare,payload,created_at,updated_at&order=updated_at.desc&limit=50'
  );
  return Array.isArray(rows) ? rows : [];
}

export async function saveGraph({ title, simId, isCompare = false, payload = {} }) {
  if (!currentSession?.user?.id) {
    throw new Error('Sign in to save graphs to your account.');
  }
  const cleanTitle = String(title || '').trim().slice(0, 120);
  if (!cleanTitle) {
    throw new Error('Enter a title for this saved graph.');
  }
  const rows = await restRequest('/rest/v1/saved_graphs', {
    method: 'POST',
    prefer: 'return=representation',
    body: {
      user_id: currentSession.user.id,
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
  await restRequest(`/rest/v1/saved_graphs?id=eq.${id}`, {
    method: 'DELETE'
  });
}
