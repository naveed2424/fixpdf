import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { NextFunction, Request, Response } from 'express';
import { DATA_DIR, ensureDataDir, appendActivityLog, mutateState } from './store.ts';

const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;

interface StoredAuthRecord {
  salt: string;
  hash: string;
  claimedAt: string;
  email: string;
}

interface SessionPayload {
  sub: string;
  exp: number;
  nonce: string;
}

// Signing secret comes from env when provided; otherwise a strong ephemeral secret lives strictly in RAM.
const SESSION_SECRET =
  (process.env.GROWTH_SESSION_SECRET && process.env.GROWTH_SESSION_SECRET.trim().length >= 16
    ? process.env.GROWTH_SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex'));

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (bucket.count >= MAX_ATTEMPTS) {
    return false;
  }
  bucket.count += 1;
  return true;
}

function getEnvPasscode(): string | null {
  const val = process.env.GROWTH_ADMIN_PASSCODE?.trim();
  return val && val.length > 0 ? val : null;
}

function readStoredAuth(): StoredAuthRecord | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAuthRecord>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
        email: typeof parsed.email === 'string' ? parsed.email : 'Afzal460@gmail.com',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function getAuthSource(): 'env' | 'claimed' | 'unclaimed' {
  if (getEnvPasscode()) return 'env';
  if (readStoredAuth()) return 'claimed';
  return 'unclaimed';
}

function hashPasscode(passcode: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function safeEqualText(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signToken(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body, 'utf8').digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body, 'utf8').digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed || typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export interface AuthedRequest extends Request {
  growthAdmin?: string;
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

export function requireGrowthAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const session = verifyToken(token);
  if (!session) {
    res.status(401).json({ error: 'Invalid or expired admin session' });
    return;
  }
  req.growthAdmin = session.sub;
  next();
}

export function handleClaimInitialPasscode(req: Request, res: Response): void {
  const ip = req.ip || 'local';
  if (!checkRateLimit(`setup:${ip}`)) {
    res.status(429).json({ error: 'Too many attempts. Please wait 15 minutes.' });
    return;
  }
  if (getEnvPasscode()) {
    res.status(403).json({ error: 'Admin passcode is managed via environment configuration.' });
    return;
  }
  if (readStoredAuth()) {
    res.status(409).json({ error: 'Admin passcode has already been claimed. Please sign in.' });
    return;
  }
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (passcode.length < 10) {
    res.status(400).json({ error: 'Choose a passcode with at least 10 characters.' });
    return;
  }

  ensureDataDir();
  const { salt, hash } = hashPasscode(passcode);
  const record: StoredAuthRecord = {
    salt,
    hash,
    claimedAt: new Date().toISOString(),
    email: 'Afzal460@gmail.com',
  };

  try {
    // Atomic exclusive creation prevents race-condition re-claim
    const fd = fs.openSync(AUTH_FILE, 'wx', 0o600);
    fs.writeFileSync(fd, JSON.stringify(record, null, 2), 'utf8');
    fs.closeSync(fd);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'EEXIST') {
      res.status(409).json({ error: 'Admin passcode has already been claimed.' });
      return;
    }
    res.status(500).json({ error: 'Unable to save admin credentials.' });
    return;
  }

  mutateState((state) => {
    appendActivityLog(state, {
      actor: record.email,
      action: 'admin_claimed',
      entityType: 'auth',
      details: 'First-run admin passcode claimed and hashed with scrypt.',
    });
  });

  const token = signToken({
    sub: record.email,
    exp: Date.now() + SESSION_TTL_MS,
    nonce: crypto.randomBytes(12).toString('hex'),
  });

  res.status(201).json({
    token,
    adminEmail: record.email,
    authSource: 'claimed',
    expiresInMs: SESSION_TTL_MS,
  });
}

export function handleAdminLogin(req: Request, res: Response): void {
  const ip = req.ip || 'local';
  if (!checkRateLimit(`login:${ip}`)) {
    res.status(429).json({ error: 'Too many sign-in attempts. Please wait 15 minutes.' });
    return;
  }
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (!passcode) {
    res.status(400).json({ error: 'Passcode is required.' });
    return;
  }

  const envPass = getEnvPasscode();
  const stored = readStoredAuth();
  let ok = false;
  let adminEmail = 'Afzal460@gmail.com';
  let authSource: 'env' | 'claimed' = 'env';

  if (envPass) {
    // Configured env passcode always overrides claimed hash
    ok = safeEqualText(passcode, envPass);
    authSource = 'env';
  } else if (stored) {
    const { hash } = hashPasscode(passcode, stored.salt);
    ok = safeEqualHex(hash, stored.hash);
    adminEmail = stored.email;
    authSource = 'claimed';
  } else {
    res.status(409).json({ error: 'Admin passcode not yet configured. Complete first-run setup.' });
    return;
  }

  if (!ok) {
    mutateState((state) => {
      appendActivityLog(state, {
        actor: 'anonymous',
        action: 'login_failed',
        entityType: 'auth',
        details: 'Failed admin sign-in attempt.',
      });
    });
    res.status(401).json({ error: 'Incorrect admin passcode.' });
    return;
  }

  const token = signToken({
    sub: adminEmail,
    exp: Date.now() + SESSION_TTL_MS,
    nonce: crypto.randomBytes(12).toString('hex'),
  });

  mutateState((state) => {
    appendActivityLog(state, {
      actor: adminEmail,
      action: 'login_succeeded',
      entityType: 'auth',
      details: `Signed in via ${authSource} passcode.`,
    });
  });

  res.json({
    token,
    adminEmail,
    authSource,
    expiresInMs: SESSION_TTL_MS,
  });
}
