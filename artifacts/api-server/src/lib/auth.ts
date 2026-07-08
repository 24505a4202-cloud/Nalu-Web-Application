import crypto from 'crypto';
import { type RequestHandler } from 'express';
import { logger } from './logger.js';

const IS_PRODUCTION = process.env['NODE_ENV'] === 'production';

// Fail fast in production if secret is absent or weak
const rawSecret = process.env['SESSION_SECRET'];
if (IS_PRODUCTION && (!rawSecret || rawSecret.length < 32)) {
  logger.fatal('SESSION_SECRET must be set to at least 32 characters in production');
  process.exit(1);
}
const SECRET = rawSecret ?? 'nalu-dev-secret-key-for-local-only';

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function base64url(buf: Buffer): string {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function b64uEncode(obj: unknown): string {
  return base64url(Buffer.from(JSON.stringify(obj)));
}

export function createToken(payload: Record<string, unknown>): string {
  const now = Math.floor(Date.now() / 1000);
  const header = b64uEncode({ alg: 'HS256', typ: 'JWT' });
  const body = b64uEncode({ ...payload, iat: now, exp: now + TOKEN_TTL_SECONDS });
  const sig = base64url(crypto.createHmac('sha256', SECRET).update(`${header}.${body}`).digest());
  return `${header}.${body}.${sig}`;
}

export function verifyToken(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts as [string, string, string];
    const expected = base64url(
      crypto.createHmac('sha256', SECRET).update(`${header}.${body}`).digest(),
    );
    // Constant-time comparison to prevent timing attacks
    if (
      sig.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
    ) {
      return null;
    }
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as Record<string, unknown>;
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload['exp'] === 'number' && payload['exp'] < now) return null;
    if (typeof payload['iat'] === 'number' && payload['iat'] > now + 60) return null; // clock skew guard
    return payload;
  } catch {
    return null;
  }
}

// scrypt: a proper memory-hard KDF — far more resistant to brute force than SHA-256
const SCRYPT_N = 16384; // CPU/memory cost
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 64;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto
    .scryptSync(password, salt, SCRYPT_KEYLEN, { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P })
    .toString('hex');
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    if (stored.startsWith('scrypt:')) {
      const [, salt, hash] = stored.split(':');
      if (!salt || !hash) return false;
      const expected = crypto
        .scryptSync(password, salt, SCRYPT_KEYLEN, { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P })
        .toString('hex');
      return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(expected));
    }
    // Legacy SHA-256 fallback (for old records)
    const [salt, hash] = stored.split(':');
    if (!salt || !hash) return false;
    const expected = crypto.createHash('sha256').update(password + salt).digest('hex');
    return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(expected));
  } catch {
    return false;
  }
}

export const requireAuth: RequestHandler = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired token' });
    return;
  }
  (req as any).user = payload;
  next();
};
