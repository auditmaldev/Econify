export const AUTH_CONFIG = {
  NEON_AUTH_URL: 'https://ep-sweet-silence-beamwrvd.neonauth.c-9.us-east-2.aws.neon.tech/neondb/auth',
  NEON_DATA_API_URL: 'https://ep-sweet-silence-beamwrvd.apirest.c-9.us-east-2.aws.neon.tech/neondb/rest/v1'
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
