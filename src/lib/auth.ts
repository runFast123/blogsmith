import bcryptjs from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import db from './db';

const AUTH_SECRET = process.env.AUTH_SECRET;
if (!AUTH_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    // Never run production with a known, hardcoded secret — tokens would be forgeable.
    throw new Error('AUTH_SECRET environment variable must be set in production.');
  }
  console.error('CRITICAL: AUTH_SECRET is not set. Using an insecure development-only default — set AUTH_SECRET in .env.local.');
}
const secret = new TextEncoder().encode(AUTH_SECRET || 'blogsmith-default-secret-change-in-production');

export type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar_url: string | null;
  created_at: string;
};

export async function hashPassword(password: string): Promise<string> {
  return bcryptjs.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcryptjs.compare(password, hash);
}

export async function createToken(payload: {
  userId: number;
  email: string;
  role: string;
  status?: string;
}): Promise<string> {
  return new SignJWT({ ...payload, status: payload.status || 'active' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
}

export async function verifyToken(
  token: string
): Promise<{ userId: number; email: string; role: string; status: string } | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return {
      userId: payload.userId as number,
      email: payload.email as string,
      role: payload.role as string,
      status: (payload.status as string) || 'active',
    };
  } catch {
    return null;
  }
}

/**
 * Verify a token AND re-check the user's live role/status from the DB.
 * Returns null if the token is invalid, the user no longer exists, or is blocked.
 * Use this in API routes so block/demote take effect immediately rather than
 * only after the (7-day) token expires.
 */
export async function getVerifiedUser(
  token: string | undefined
): Promise<{ userId: number; email: string; role: string; status: string } | null> {
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload) return null;
  const row = db
    .prepare('SELECT role, status FROM users WHERE id = ?')
    .get(payload.userId) as { role: string; status: string } | undefined;
  if (!row || row.status === 'blocked') return null;
  return { userId: payload.userId, email: payload.email, role: row.role, status: row.status };
}

/** Like getVerifiedUser, but also requires the live role to be 'admin'. */
export async function requireAdmin(
  token: string | undefined
): Promise<{ userId: number; email: string; role: string; status: string } | null> {
  const user = await getVerifiedUser(token);
  if (!user || user.role !== 'admin') return null;
  return user;
}

export async function getSession(cookies: any): Promise<User | null> {
  const token = cookies.get('auth-token')?.value;
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload) return null;

  const user = db
    .prepare(
      'SELECT id, name, email, role, avatar_url, created_at FROM users WHERE id = ?'
    )
    .get(payload.userId) as User | undefined;

  return user || null;
}

export function logActivity(
  userId: number,
  action: string,
  details?: string,
  ip?: string
): void {
  db.prepare(
    'INSERT INTO activity_log (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)'
  ).run(userId, action, details || null, ip || null);
}
