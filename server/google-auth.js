'use strict';
/**
 * Zero-dependency Google OAuth 2.0 + OpenID Connect verifier.
 * Uses Node.js built-in crypto and fetch to validate PKCE state, exchange codes,
 * and verify RS256 ID token signatures against Google's JWKS keys.
 */
const crypto = require('crypto');

const BOOT_SECRET = crypto.randomBytes(32);
let jwksCache = { url: '', keys: [], expiresAt: 0 };

function getConfig() {
  const clientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
  const clientSecret = String(process.env.GOOGLE_CLIENT_SECRET || '').trim();
  return {
    clientId,
    clientSecret,
    redirectUri: String(process.env.GOOGLE_REDIRECT_URI || '').trim(),
    authUrl: String(process.env.GOOGLE_AUTH_URL || 'https://accounts.google.com/o/oauth2/v2/auth').trim(),
    tokenUrl: String(process.env.GOOGLE_TOKEN_URL || 'https://oauth2.googleapis.com/token').trim(),
    jwksUrl: String(process.env.GOOGLE_JWKS_URL || 'https://www.googleapis.com/oauth2/v3/certs').trim(),
    enabled: Boolean(clientId && clientSecret)
  };
}

function secretKey(cfg) {
  const raw = process.env.SESSION_SECRET || cfg.clientSecret;
  return raw ? crypto.createHash('sha256').update(String(raw)).digest() : BOOT_SECRET;
}

/** Sign an opaque token with HMAC-SHA256 for stateless cookie binding. */
function signToken(val, cfg = getConfig()) {
  const sig = crypto.createHmac('sha256', secretKey(cfg)).update(val).digest('base64url');
  return `${val}.${sig}`;
}

/** Verify a signed cookie value in constant time, returning the raw token or null. */
function verifySignedToken(signed, cfg = getConfig()) {
  const parts = String(signed || '').split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const expected = signToken(parts[0], cfg);
  const a = Buffer.from(String(signed)), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return parts[0];
}

function safeNextHash(raw) {
  const s = String(raw || '').trim().replace(/^#/, '');
  if (!s || /^(landing|login)/.test(s) || !/^[a-zA-Z0-9/_-]{1,80}$/.test(s)) return 'dashboard';
  return s;
}

function sanitizePicture(url) {
  const s = String(url || '').trim();
  return /^https:\/\/[^\s"'<>]{8,500}$/i.test(s) ? s : null;
}

function sanitizeName(name, email) {
  const s = String(name || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 60);
  if (s) return s;
  return String(email || 'Student').split('@')[0].slice(0, 60) || 'Student';
}

function randomUrlToken() {
  return crypto.randomBytes(32).toString('base64url');
}

function pkceChallenge(verifier) {
  return crypto.createHash('sha256').update(verifier).digest('base64url');
}

async function fetchJwks(jwksUrl, force = false) {
  const now = Date.now();
  if (!force && jwksCache.url === jwksUrl && jwksCache.expiresAt > now && jwksCache.keys.length) {
    return jwksCache.keys;
  }
  const r = await fetch(jwksUrl, { signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error('Could not fetch Google JWKS (' + r.status + ')');
  const cc = String(r.headers.get('cache-control') || '');
  const m = /max-age=(\d+)/i.exec(cc);
  const ttlMs = m ? Math.max(60, Math.min(86400, parseInt(m[1], 10))) * 1000 : 3600 * 1000;
  const body = await r.json();
  const keys = Array.isArray(body && body.keys) ? body.keys : [];
  if (!keys.length) throw new Error('Google JWKS response contained no keys');
  jwksCache = { url: jwksUrl, keys, expiresAt: now + ttlMs };
  return keys;
}

function decodeJwtPart(b64) {
  return JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
}

/**
 * Cryptographically verify a Google OpenID Connect ID token (RS256 + standard claims + nonce).
 * Throws descriptive errors on invalid signature, wrong issuer/audience, expired token, nonce mismatch, or unverified email.
 */
async function verifyIdToken(idToken, expectedNonce, cfg = getConfig()) {
  const parts = String(idToken || '').split('.');
  if (parts.length !== 3) throw new Error('Malformed Google ID token');
  const [hB64, pB64, sB64] = parts;
  let header, payload;
  try {
    header = decodeJwtPart(hB64);
    payload = decodeJwtPart(pB64);
  } catch (e) {
    throw new Error('Unreadable Google ID token');
  }
  if (!header || header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
    throw new Error('Unsupported Google ID token algorithm');
  }

  let keys = await fetchJwks(cfg.jwksUrl, false);
  let jwk = keys.find(k => k.kid === header.kid && k.kty === 'RSA');
  if (!jwk) {
    keys = await fetchJwks(cfg.jwksUrl, true);
    jwk = keys.find(k => k.kid === header.kid && k.kty === 'RSA');
  }
  if (!jwk) throw new Error('Google signing key not found');

  const pub = crypto.createPublicKey({ key: jwk, format: 'jwk' });
  const okSig = crypto.verify('RSA-SHA256', Buffer.from(`${hB64}.${pB64}`), pub, Buffer.from(sB64, 'base64url'));
  if (!okSig) throw new Error('Invalid Google ID token signature');

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.iss !== 'https://accounts.google.com' && payload.iss !== 'accounts.google.com') {
    throw new Error('Invalid Google token issuer');
  }
  const audOk = Array.isArray(payload.aud)
    ? payload.aud.includes(cfg.clientId) && payload.azp === cfg.clientId
    : payload.aud === cfg.clientId;
  if (!audOk) throw new Error('Google token audience mismatch');
  if (typeof payload.exp !== 'number' || payload.exp < nowSec - 60) {
    throw new Error('Google token has expired');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    throw new Error('Google token issued-at time is invalid');
  }

  const tokNonce = Buffer.from(String(payload.nonce || ''));
  const expNonce = Buffer.from(String(expectedNonce || ''));
  if (!tokNonce.length || tokNonce.length !== expNonce.length || !crypto.timingSafeEqual(tokNonce, expNonce)) {
    throw new Error('Google token nonce mismatch');
  }

  if (payload.email_verified !== true) {
    throw new Error('Your Google account email address is not verified');
  }
  const email = String(payload.email || '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 120) {
    throw new Error('Google account did not return a valid email address');
  }
  const sub = String(payload.sub || '').trim();
  if (!sub || sub.length > 128) throw new Error('Google account did not return a subject identifier');

  return {
    sub,
    email,
    emailVerified: true,
    name: sanitizeName(payload.name, email),
    picture: sanitizePicture(payload.picture)
  };
}

/** Exchange an OAuth 2.0 authorization code + PKCE verifier at Google's token endpoint. */
async function exchangeCode({ code, codeVerifier, redirectUri }, cfg = getConfig()) {
  const form = new URLSearchParams({
    code: String(code || ''),
    client_id: cfg.clientId,
    client_secret: cfg.clientSecret,
    redirect_uri: String(redirectUri || ''),
    grant_type: 'authorization_code',
    code_verifier: String(codeVerifier || '')
  });
  const r = await fetch(cfg.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
    signal: AbortSignal.timeout(10000)
  });
  let body = {};
  try { body = await r.json(); } catch (e) {}
  if (!r.ok || !body.id_token) {
    throw new Error(body.error_description || body.error || 'Could not complete Google token exchange');
  }
  return body;
}

module.exports = {
  getConfig,
  signToken,
  verifySignedToken,
  safeNextHash,
  randomUrlToken,
  pkceChallenge,
  verifyIdToken,
  exchangeCode
};
