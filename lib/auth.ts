// Admin Authentication and Token Management Utility
import crypto from 'crypto';
import { cookies } from 'next/headers';

export interface AdminSession {
  id: string;
  email: string;
  name: string;
  role: string;
  expiresAt: number;
}

const ADMIN_COOKIE_NAME = 'nutri_ghar_admin_token';
const DEFAULT_EMAIL = process.env.ADMIN_DEFAULT_EMAIL || 'admin@nutrighar.com';
const DEFAULT_PASSWORD = process.env.ADMIN_DEFAULT_PASSWORD || 'NutriGhar@2026';
const SECRET = process.env.ADMIN_SECRET || 'nutri-ghar-super-secret-jwt-key-2026-wellness';

function signPayload(base64Payload: string): string {
  return crypto.createHmac('sha256', SECRET).update(base64Payload).digest('base64url');
}

/**
 * Validate admin credentials
 */
export async function authenticateAdmin(email: string, password: string): Promise<AdminSession | null> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanPassword = password.trim();

  // Validate against configured admin credentials
  if (
    (cleanEmail === DEFAULT_EMAIL.toLowerCase() || cleanEmail === 'admin') &&
    cleanPassword === DEFAULT_PASSWORD
  ) {
    return {
      id: 'admin-1',
      email: DEFAULT_EMAIL,
      name: 'Store Administrator',
      role: 'admin',
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    };
  }

  return null;
}

/**
 * Encode session to HMAC-SHA256 signed token
 */
export function encodeSession(session: AdminSession): string {
  const payload = JSON.stringify(session);
  const base64 = Buffer.from(payload).toString('base64url');
  const sig = signPayload(base64);
  return `${base64}.${sig}`;
}

/**
 * Decode and verify HMAC-SHA256 signed session string
 */
export function decodeSession(token: string): AdminSession | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [base64, sig] = parts;
    if (!base64 || !sig) return null;

    const expectedSig = signPayload(base64);
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const json = Buffer.from(base64, 'base64url').toString('utf-8');
    const session: AdminSession = JSON.parse(json);
    if (session.expiresAt && session.expiresAt > Date.now()) {
      return session;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Check if the current request has a valid admin session
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies();
    const tokenCookie = cookieStore.get(ADMIN_COOKIE_NAME);
    if (!tokenCookie?.value) return null;
    return decodeSession(tokenCookie.value);
  } catch {
    return null;
  }
}

export { ADMIN_COOKIE_NAME };
