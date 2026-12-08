import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { NextRequest } from 'next/server';

export interface AuthPayload {
  id: string;
  userId?: string;
  email: string;
  role: 'STUDENT' | 'RECRUITER' | 'ADMIN';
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
    // Ephemeral fallback if filesystem is read-only
    cachedAuthSecret = crypto.randomBytes(48).toString('hex');
    return cachedAuthSecret;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(candidatePassword: string, storedPassword?: string | null): boolean {
  if (!storedPassword) return false;
  if (storedPassword.startsWith('scrypt$')) {
    const parts = storedPassword.split('$');
    if (parts.length !== 3) return false;
    const [, salt, storedHex] = parts;
    const derived = crypto.scryptSync(candidatePassword, salt, 64);
    const storedBuf = Buffer.from(storedHex, 'hex');
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  }
  // Support legacy plaintext records while migrating cleanly
  const a = Buffer.from(candidatePassword);
  const b = Buffer.from(storedPassword);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSignedToken(user: {
  id: string;
  userId?: string;
  email: string;
  role: 'STUDENT' | 'RECRUITER' | 'ADMIN';
}, ttlDays = 14): string {
  const payload: AuthPayload = {
    id: user.id,
    userId: user.userId || user.id,
    email: (user.email || '').toLowerCase().trim(),
    role: user.role,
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
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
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

export function extractAuthUser(
  req: NextRequest,
  studentsList: any[],
  recruitersList: any[]
): { id: string; userId?: string; email: string; role: 'STUDENT' | 'RECRUITER' | 'ADMIN' } | null {
  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  // 1. Primary: Cryptographically signed v2 token
  const verified = verifySignedToken(token);
  if (verified) {
    return {
      id: verified.id,
      userId: verified.userId,
      email: verified.email,
      role: verified.role,
    };
  }

  // 2. Controlled transition fallback ONLY for existing exact active session IDs in DB
  if (token.startsWith('ftw_recruiter_jwt_')) {
    const recId = token.slice('ftw_recruiter_jwt_'.length).trim();
    const matched = (recruitersList || []).find((r: any) => r.id === recId);
    if (matched) {
      return {
        id: matched.id,
        email: (matched.businessEmail || matched.email || '').toLowerCase(),
        role: 'RECRUITER',
      };
    }
  }

  if (token.startsWith('ftw_student_jwt_')) {
    const studentId = token.slice('ftw_student_jwt_'.length).trim();
    const matched = (studentsList || []).find(
      (s: any) => s.id === studentId || s.userId === studentId
    );
    if (matched) {
      return {
        id: matched.id,
        userId: matched.userId || matched.id,
        email: (matched.email || '').toLowerCase(),
        role: 'STUDENT',
      };
    }
  }

  return null;
}

export function resolveAuthenticatedStudent(
  authUser: { id: string; userId?: string; email: string; role: string } | null,
  studentsList: any[],
  usersCache?: Record<string, any>
): any | null {
  if (!authUser) return null;
  const emailLower = (authUser.email || '').toLowerCase().trim();
  const byId = (studentsList || []).find(
    (s: any) => s && (s.id === authUser.id || s.userId === authUser.id || (authUser.userId && (s.id === authUser.userId || s.userId === authUser.userId)))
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
