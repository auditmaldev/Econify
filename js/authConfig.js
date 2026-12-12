/**
 * Econify Account Backend Configuration (Neon Auth + Neon Data API)
 *
 * Fill in your public Neon Auth URL and Neon Data API URL below.
 * Both values are designed to be public in browser apps—all authorization
 * is enforced by Neon Auth JWTs and Postgres Row Level Security (see neon/schema.sql).
 *
 * NEVER place a Neon DATABASE_URL / Postgres password or Neon API key in this file.
 */
export const AUTH_CONFIG = {
  // Neon Console -> Auth (or Settings -> Better Auth -> Project Info) -> Auth URL
  // Example: 'https://ep-example.neonauth.us-east-1.aws.neon.tech/neondb/auth'
  NEON_AUTH_URL: '',

  // Neon Console -> Data API -> API URL
  // Example: 'https://ep-example.apirest.us-east-1.aws.neon.tech/neondb/rest/v1'
  NEON_DATA_API_URL: ''
};

function isValidNeonHttpsUrl(raw) {
  const val = String(raw || '').trim();
  if (!val) return false;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('.neon.tech');
  } catch {
    return false;
  }
}

export function isAuthConfigured() {
  return isValidNeonHttpsUrl(AUTH_CONFIG.NEON_AUTH_URL) && isValidNeonHttpsUrl(AUTH_CONFIG.NEON_DATA_API_URL);
}

export function getNeonAuthBaseUrl() {
  return String(AUTH_CONFIG.NEON_AUTH_URL || '').trim().replace(/\/+$/, '');
}

export function getNeonDataApiBaseUrl() {
  const clean = String(AUTH_CONFIG.NEON_DATA_API_URL || '').trim().replace(/\/+$/, '');
  return clean.endsWith('/rest/v1') ? clean : `${clean}/rest/v1`;
}
