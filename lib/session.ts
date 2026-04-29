'use server';

import { addWeeks } from 'date-fns';
import { jwtVerify, SignJWT } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { AuthUser } from '@/features/auth/types';

const ecPrivateKey = process.env.SESSION_PRIVATE_KEY;
const ecPublicKey = process.env.SESSION_PUBLIC_KEY;

if (!ecPrivateKey || !ecPublicKey) {
  throw new Error('SESSION_PRIVATE_KEY and SESSION_PUBLIC_KEY must be set in environment variables');
}

const privateKey = await crypto.subtle.importKey(
  'pkcs8',
  Buffer.from(ecPrivateKey, 'base64'),
  { name: 'ECDSA', namedCurve: 'P-256' },
  true,
  ['sign']
);

const publicKey = await crypto.subtle.importKey(
  'spki',
  Buffer.from(ecPublicKey, 'base64'),
  { name: 'ECDSA', namedCurve: 'P-256' },
  true,
  ['verify']
);

export type SessionPayload = {
  user: AuthUser;
  accessToken?: string;
  refreshToken?: string;
  onboardingCompleted: boolean;
};

export async function CreateSession(payload: SessionPayload) {
  const expiredAt = addWeeks(new Date(), 2);
  const sessionId = crypto.randomUUID();

  const session = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'ES256', typ: 'JWT' })
    .setSubject(payload.user.id)
    .setJti(sessionId)
    .setIssuedAt()
    .setExpirationTime(expiredAt)
    .sign(privateKey);

  (await cookies()).set('session', session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    expires: expiredAt,
    path: '/',
  });
}

export async function GetSession(): Promise<SessionPayload | null> {
  const sessionCookie = (await cookies()).get('session')?.value;
  if (!sessionCookie) return null;

  try {
    const { payload } = await jwtVerify(sessionCookie, publicKey, {
      algorithms: ['ES256'],
    });
    return payload as SessionPayload;
  } catch (error: unknown) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: string }).code === 'ERR_JWT_EXPIRED'
    ) {
      const refreshed = await tryRefreshSession();
      if (refreshed) return refreshed;
      redirect('/login');
    } else {
      console.error('Failed to verify session:', error);
    }
    redirect('/login');
  }
}

async function tryRefreshSession(): Promise<SessionPayload | null> {
  const sessionCookie = (await cookies()).get('session')?.value;
  if (!sessionCookie) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(sessionCookie.split('.')[1], 'base64url').toString()
    ) as SessionPayload;

    const refreshToken = decoded.refreshToken;
    if (!refreshToken) return null;

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    });

    if (!res.ok) return null;

    const result = await res.json() as { accessToken: string; refreshToken: string; user: AuthUser };
    const newPayload: SessionPayload = {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      onboardingCompleted: decoded.onboardingCompleted ?? false,
    };

    await CreateSession(newPayload);
    return newPayload;
  } catch (err) {
    console.error('Refresh session failed:', err);
    return null;
  }
}

export async function refreshSessionSafe(): Promise<SessionPayload | null> {
  return tryRefreshSession();
}

export async function DeleteSession() {
  (await cookies()).delete('session');
  redirect('/login');
}

export async function getSessionSafe(): Promise<SessionPayload | null> {
  const sessionCookie = (await cookies()).get('session')?.value;
  if (!sessionCookie) return null;

  try {
    const { payload } = await jwtVerify(sessionCookie, publicKey, {
      algorithms: ['ES256'],
    });
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

export async function deleteSessionSafe() {
  (await cookies()).delete('session');
}

export async function updateSessionOnboarding(completed: boolean) {
  const sessionCookie = (await cookies()).get('session')?.value;
  if (!sessionCookie) return;

  try {
    const { payload } = await jwtVerify(sessionCookie, publicKey, { algorithms: ['ES256'] });
    const existing = payload as SessionPayload;
    await CreateSession({ ...existing, onboardingCompleted: completed });
  } catch {
    // session invalid — middleware will redirect on next navigation
  }
}

export async function refreshSessionWithTokens(data: {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}) {
  const sessionCookie = (await cookies()).get('session')?.value;
  let onboardingCompleted = false;

  if (sessionCookie) {
    try {
      const decoded = JSON.parse(
        Buffer.from(sessionCookie.split('.')[1], 'base64url').toString()
      ) as Partial<SessionPayload>;
      onboardingCompleted = decoded.onboardingCompleted ?? false;
    } catch {
      // fall through with default false
    }
  }

  await CreateSession({ ...data, onboardingCompleted });
}
