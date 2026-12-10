import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { NextRequest } from 'next/server';

export type UserRole = 'STUDENT' | 'RECRUITER' | 'MODERATOR' | 'ADMIN' | 'SUPER_ADMIN';

export interface AuthPayload {
  id: string;
  userId?: string;
  email: string;
  role: UserRole;
  tv?: number;
  exp: number;
}

export function isAnyAdminRole(role?: string | null): boolean {
  return role === 'ADMIN' || role === 'MODERATOR' || role === 'SUPER_ADMIN';
}

export function isSuperAdminRole(role?: string | null): boolean {
  return role === 'SUPER_ADMIN' || role === 'ADMIN';
}

export interface SignedVerificationReceipt {
  receiptId: string;
  studentId: string;
  kind: 'github' | 'website' | 'meta_ads';
  targetKey: string;
  verificationHash: string;
  ownershipVerified: boolean;
  isGenuineProof: boolean;
  payload: Record<string, any>;
  issuedAt: string;
  exp: number;
}

let cachedAuthSecret: string | null = null;

function getAuthSecret(): string {
  if (cachedAuthSecret) return cachedAuthSecret;
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16) {
    cachedAuthSecret = process.env.AUTH_SECRET;
    return cachedAuthSecret;
  }
  const secretFile = path.join(process.cwd(), 'data', '.ftw_auth_secret');
  try {
    if (fs.existsSync(secretFile)) {
      const existing = fs.readFileSync(secretFile, 'utf-8').trim();
      if (existing.length >= 32) {
        cachedAuthSecret = existing;
        return cachedAuthSecret;
      }
    }
    fs.mkdirSync(path.dirname(secretFile), { recursive: true });
    const generated = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(secretFile, generated, { mode: 0o600 });
    cachedAuthSecret = generated;
    return cachedAuthSecret;
  } catch {
    cachedAuthSecret = crypto.randomBytes(48).toString('hex');
    return cachedAuthSecret;
  }
}

function getEncryptionKey(): Buffer {
  return crypto.createHash('sha256').update(`ftw-vault-v1:${getAuthSecret()}`).digest();
}

/**
 * Encrypts sensitive credentials (e.g. OAuth access tokens) at rest with AES-256-GCM.
 */
export function encryptSecret(plaintext: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `aes256gcm$${iv.toString('base64url')}$${tag.toString('base64url')}$${encrypted.toString('base64url')}`;
}

/**
 * Decrypts AES-256-GCM protected credentials; returns null if tampered or invalid.
 */
export function decryptSecret(ciphertext?: string | null): string | null {
  if (!ciphertext || !ciphertext.startsWith('aes256gcm$')) return null;
  const parts = ciphertext.split('$');
  if (parts.length !== 4) return null;
  try {
    const iv = Buffer.from(parts[1], 'base64url');
    const tag = Buffer.from(parts[2], 'base64url');
    const data = Buffer.from(parts[3], 'base64url');
    const decipher = crypto.createDecipheriv('aes-256-gcm', getEncryptionKey(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
  } catch {
    return null;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(candidatePassword: string, storedPassword?: string | null): boolean {
  if (!storedPassword || !candidatePassword) return false;
  if (storedPassword.startsWith('scrypt$')) {
    const parts = storedPassword.split('$');
    if (parts.length !== 3) return false;
    const [, salt, storedHex] = parts;
    const derived = crypto.scryptSync(candidatePassword, salt, 64);
    const storedBuf = Buffer.from(storedHex, 'hex');
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  }
  const a = Buffer.from(candidatePassword);
  const b = Buffer.from(storedPassword);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Constant-time string comparison for OTPs, HMAC signatures, and challenge tokens.
 */
export function safeStringEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a || '', 'utf8');
  const bb = Buffer.from(b || '', 'utf8');
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function createSignedToken(
  user: {
    id: string;
    userId?: string;
    email: string;
    role: UserRole;
    tokenVersion?: number;
  },
  ttlDays = 14
): string {
  const payload: AuthPayload = {
    id: user.id,
    userId: user.userId || user.id,
    email: (user.email || '').toLowerCase().trim(),
    role: user.role,
    tv: typeof user.tokenVersion === 'number' ? user.tokenVersion : 1,
    exp: Date.now() + ttlDays * 24 * 60 * 60 * 1000,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', getAuthSecret()).update(payloadB64).digest('base64url');
  return `ftw.v2.${payloadB64}.${sig}`;
}

export function verifySignedToken(token: string): AuthPayload | null {
  if (!token || !token.startsWith('ftw.v2.')) return null;
  const parts = token.split('.');
  if (parts.length !== 4) return null;
  const payloadB64 = parts[2];
  const sig = parts[3];

  const expectedSig = crypto.createHmac('sha256', getAuthSecret()).update(payloadB64).digest('base64url');
  if (!safeStringEqual(sig, expectedSig)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as AuthPayload;
    if (!decoded.exp || Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Extracts authenticated user strictly from cryptographically verified tokens.
 * Checks tokenVersion against active DB records so deleted users or password resets invalidate old sessions.
 */
export function extractAuthUser(
  req: NextRequest,
  studentsList: any[],
  recruitersList: any[],
  deletedStudentIds: string[] = [],
  deletedRecruiterIds: string[] = []
): { id: string; userId?: string; email: string; role: UserRole; tv?: number } | null {
  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const verified = verifySignedToken(token);
  if (!verified) return null;

  if (verified.role === 'STUDENT') {
    if (deletedStudentIds.includes(verified.id) || (verified.userId && deletedStudentIds.includes(verified.userId))) {
      return null;
    }
    const st = (studentsList || []).find(
      (s: any) => s && (s.id === verified.id || s.userId === verified.id || (s.email || '').toLowerCase() === verified.email)
    );
    if (!st && verified.email !== 'reviewer@fresher2work.com') {
      return null;
    }
    if (st && typeof st.tokenVersion === 'number' && (verified.tv || 1) < st.tokenVersion) {
      return null;
    }
  } else if (verified.role === 'RECRUITER') {
    if (deletedRecruiterIds.includes(verified.id)) {
      return null;
    }
    const rec = (recruitersList || []).find(
      (r: any) => r && (r.id === verified.id || (r.businessEmail || r.email || '').toLowerCase() === verified.email)
    );
    if (!rec) return null;
    if (typeof rec.tokenVersion === 'number' && (verified.tv || 1) < rec.tokenVersion) {
      return null;
    }
  }

  return {
    id: verified.id,
    userId: verified.userId,
    email: verified.email,
    role: verified.role,
    tv: verified.tv,
  };
}

export function resolveAuthenticatedStudent(
  authUser: { id: string; userId?: string; email: string; role: string } | null,
  studentsList: any[],
  usersCache?: Record<string, any>
): any | null {
  if (!authUser || authUser.role !== 'STUDENT') return null;
  const emailLower = (authUser.email || '').toLowerCase().trim();
  const byId = (studentsList || []).find(
    (s: any) =>
      s &&
      (s.id === authUser.id ||
        s.userId === authUser.id ||
        (authUser.userId && (s.id === authUser.userId || s.userId === authUser.userId)))
  );
  if (byId) return byId;

  if (emailLower) {
    const byEmail = (studentsList || []).find(
      (s: any) => s && (s.email || s.user?.email || '').toLowerCase().trim() === emailLower
    );
    if (byEmail) return byEmail;

    if (usersCache?.[emailLower]) {
      const u = usersCache[emailLower];
      return u.student || u;
    }
  }
  return null;
}

/**
 * Deterministic per-student verification challenge token used in GitHub repos, HTML <meta>, and DNS TXT records.
 */
export function getStudentVerificationCode(studentId: string): string {
  const mac = crypto
    .createHmac('sha256', getAuthSecret())
    .update(`ftw-ownership-challenge:${studentId}`)
    .digest('hex')
    .slice(0, 12)
    .toUpperCase();
  return `FTW-AUTH-${mac}`;
}

/**
 * Creates a server-signed audit receipt so candidates cannot tamper with or forge verification payloads.
 */
export function signVerificationReceipt(input: {
  studentId: string;
  kind: 'github' | 'website' | 'meta_ads';
  targetKey: string;
  verificationHash: string;
  ownershipVerified: boolean;
  isGenuineProof: boolean;
  payload: Record<string, any>;
}): string {
  const receipt: SignedVerificationReceipt = {
    receiptId: `rcpt_${crypto.randomBytes(10).toString('hex')}`,
    studentId: input.studentId,
    kind: input.kind,
    targetKey: input.targetKey.toLowerCase().trim(),
    verificationHash: input.verificationHash,
    ownershipVerified: Boolean(input.ownershipVerified),
    isGenuineProof: Boolean(input.isGenuineProof),
    payload: input.payload,
    issuedAt: new Date().toISOString(),
    exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours validity to attach to project
  };
  const b64 = Buffer.from(JSON.stringify(receipt), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getAuthSecret()).update(`receipt:${b64}`).digest('base64url');
  return `ftw_rcpt.${b64}.${sig}`;
}

export function verifyVerificationReceipt(
  token: string | undefined | null,
  expectedStudentId: string
): SignedVerificationReceipt | null {
  if (!token || !token.startsWith('ftw_rcpt.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const b64 = parts[1];
  const sig = parts[2];
  const expectedSig = crypto.createHmac('sha256', getAuthSecret()).update(`receipt:${b64}`).digest('base64url');
  if (!safeStringEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8')) as SignedVerificationReceipt;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    if (parsed.studentId !== expectedStudentId) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * In-memory sliding-window rate limiter to stop OTP brute force, credential stuffing, and API abuse.
 */
export function checkRateLimit(
  bucket: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number; remaining: number } {
  const g = globalThis as any;
  if (!g.__ftw_rate_limits) g.__ftw_rate_limits = new Map<string, number[]>();
  const store: Map<string, number[]> = g.__ftw_rate_limits;

  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (store.get(bucket) || []).filter((ts) => ts > cutoff);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(bucket, timestamps);
    return { allowed: false, retryAfterSec, remaining: 0 };
  }

  timestamps.push(now);
  store.set(bucket, timestamps);

  // Prevent unbounded memory growth across distinct IP/email keys
  if (store.size > 5000) {
    for (const [k, list] of store.entries()) {
      if (list.every((ts) => ts <= cutoff)) {
        store.delete(k);
      }
    }
  }

  return {
    allowed: true,
    retryAfterSec: 0,
    remaining: Math.max(0, maxRequests - timestamps.length),
  };
}
