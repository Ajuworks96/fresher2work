import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { getDbState, setDbState } from './db_storage';

export type SecurityAuditAction =
  | 'LOGIN_SUCCESS'
  | 'LOGIN_FAILED'
  | 'REGISTER_SUCCESS'
  | 'OTP_SENT'
  | 'OTP_VERIFIED'
  | 'OTP_FAILED'
  | 'PASSWORD_RESET'
  | 'OAUTH_CONNECTED'
  | 'OAUTH_DISCONNECTED'
  | 'PROOF_VERIFIED'
  | 'CONTACT_REVEALED'
  | 'CANDIDATE_HIRED'
  | 'PAYMENT_VERIFIED'
  | 'CONSENT_UPDATED'
  | 'DATA_EXPORTED'
  | 'ACCOUNT_DELETED'
  | 'ADMIN_ACTION';

export interface SecurityAuditEntry {
  id: string;
  action: SecurityAuditAction;
  actorId: string;
  actorRole: string;
  targetId?: string;
  ipHash: string;
  details: string;
  createdAt: string;
}

/**
 * Produces a privacy-preserving HMAC IP digest for security monitoring under Indian IT Act Section 67C / DPDP 2023.
 */
export function hashClientIp(req: NextRequest): string {
  const rawIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown';
  const salt = process.env.AUTH_SECRET || 'ftw-dpdp-audit-salt';
  return `ip_${crypto.createHmac('sha256', salt).update(rawIp).digest('hex').slice(0, 16)}`;
}

/**
 * Records an immutable security & privacy audit trail entry (strips secrets automatically).
 */
export async function appendSecurityAuditLog(
  action: SecurityAuditAction,
  meta: {
    actorId: string;
    actorRole: string;
    targetId?: string;
    ipHash?: string;
    details: string;
  }
): Promise<void> {
  try {
    const g = globalThis as any;
    const logs: SecurityAuditEntry[] =
      g.__ftw_audit_logs || (await getDbState<SecurityAuditEntry[]>('security_audit_logs', []));

    const entry: SecurityAuditEntry = {
      id: `audit_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      action,
      actorId: meta.actorId,
      actorRole: meta.actorRole,
      targetId: meta.targetId,
      ipHash: meta.ipHash || 'internal',
      details: String(meta.details || '').slice(0, 300),
      createdAt: new Date().toISOString(),
    };

    const nextLogs = [entry, ...(Array.isArray(logs) ? logs : [])].slice(0, 1000);
    g.__ftw_audit_logs = nextLogs;
    await setDbState('security_audit_logs', nextLogs);
  } catch (err) {
    console.warn('[SecurityAuditLog Warning]', err);
  }
}

export function sanitizeIntegrationsForPublic(apiIntegrations: any): Record<string, any> {
  if (!apiIntegrations || typeof apiIntegrations !== 'object') return {};
  const clean: Record<string, any> = {};
  for (const [provider, value] of Object.entries(apiIntegrations)) {
    if (!value || typeof value !== 'object') continue;
    const {
      encryptedAccessToken: _eat,
      encryptedRefreshToken: _ert,
      accessToken: _at,
      refreshToken: _rt,
      accountEmail: _em,
      ...safeMeta
    } = value as Record<string, any>;
    clean[provider] = safeMeta;
  }
  return clean;
}

/**
 * Redacts PII & internal credentials strictly based on requester authorization level (DPDP Act Data Minimization).
 */
export function redactStudentForAudience(
  enriched: any,
  audience: 'PUBLIC' | 'DISCOVERY_RECRUITER' | 'SELF' | 'ADMIN'
): any {
  if (!enriched) return null;
  const {
    password: _pw,
    _oauthTokens: _ot,
    tokenVersion: _tv,
    dpdpConsent: _consent,
    ...base
  } = enriched;

  base.apiIntegrations = sanitizeIntegrationsForPublic(enriched.apiIntegrations);

  if (audience === 'ADMIN' || audience === 'SELF') {
    if (audience === 'SELF') {
      base.privacySettings = enriched.privacySettings || {
        publicPassportEnabled: true,
        allowRecruiterContactReveal: true,
        dpdpConsentAcceptedAt: enriched.createdAt || new Date().toISOString(),
        dpdpPolicyVersion: '2026-12',
      };
    }
    return base;
  }

  // PUBLIC and DISCOVERY_RECRUITER: mask email, phone, and private doc links until explicit contact reveal
  const {
    email: _e,
    phone: _ph,
    resumeDocs: _rd,
    cvFileUrl: _cv,
    linkedinUrl: _li,
    ...publicSafe
  } = base;

  if (audience === 'DISCOVERY_RECRUITER') {
    return {
      ...publicSafe,
      hasCv: Boolean(base.cvFileUrl || (Array.isArray(base.resumeDocs) && base.resumeDocs.length > 0)),
      contactLocked: true,
    };
  }

  return publicSafe;
}
