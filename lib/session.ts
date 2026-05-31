'use server';

import { addWeeks } from 'date-fns';
import { SignJWT } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { AuthUser, CurrentUser } from '@/features/auth/types';
import { verifySessionToken, type SessionPayload } from './session-verify';
import { recentRefreshes } from './session-cache';

export type { SessionPayload } from './session-verify';

const ecPrivateKey = process.env.SESSION_PRIVATE_KEY;

if (!ecPrivateKey || !process.env.SESSION_PUBLIC_KEY) {
  throw new Error('SESSION_PRIVATE_KEY and SESSION_PUBLIC_KEY must be set in environment variables');
}

const privateKey = await crypto.subtle.importKey(
  'pkcs8',
  Buffer.from(ecPrivateKey, 'base64'),
  { name: 'ECDSA', namedCurve: 'P-256' },
  true,
  ['sign']
);

function getApiBaseUrl() {
  const upstream =
    process.env.NODE_ENV === 'production'
      ? process.env.API_URL
      : process.env.DEV_API_URL || process.env.API_URL;

  return upstream ? `${upstream}/api/v1` : null;
}

function toSessionUser(user: Pick<AuthUser, 'id' | 'email' | 'username' | 'firstName' | 'lastName' | 'avatarUrl' | 'coverImageUrl' | 'systemRole' | 'isActive' | 'isVerified' | 'isOnboarded' | 'isSuspended' | 'creatorProfile' | 'brandProfile' | 'agencyProfile'>): AuthUser {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    avatarUrl: user.avatarUrl,
    coverImageUrl: user.coverImageUrl ?? null,
    systemRole: user.systemRole,
    isActive: user.isActive,
    isVerified: user.isVerified,
    isOnboarded: user.isOnboarded,
    isSuspended: user.isSuspended,
    creatorProfile: user.creatorProfile ?? null,
    brandProfile: user.brandProfile ?? null,
    agencyProfile: user.agencyProfile ?? null,
  };
}

export async function CreateSession(payload: SessionPayload) {
  const expiredAt = addWeeks(new Date(), 2);
  const sessionId = crypto.randomUUID();
  const normalizedPayload: SessionPayload = {
    ...payload,
    user: toSessionUser(payload.user),
  };

  const session = await new SignJWT(normalizedPayload)
    .setProtectedHeader({ alg: 'ES256', typ: 'JWT' })
    .setSubject(normalizedPayload.user.id)
    .setJti(sessionId)
    .setIssuedAt()
    .setExpirationTime(expiredAt)
    .sign(privateKey);

  const cookieSize = Buffer.byteLength(`session=${session}`, 'utf8');
  if (cookieSize > 4096) {
    throw new Error(`Session cookie exceeds the 4096-byte browser limit (${cookieSize} bytes).`);
  }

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

  const result = await verifySessionToken(sessionCookie);
  if (result.status === 'valid') return result.payload;

  if (result.status === 'expired') {
    const refreshed = await tryRefreshSession();
    if (refreshed) return refreshed;
  } else {
    console.error('Failed to verify session');
  }
  redirect('/login');
}



let _activeRefreshPromise: Promise<SessionPayload | null> | null = null;

async function tryRefreshSession(): Promise<SessionPayload | null> {
  if (_activeRefreshPromise) return _activeRefreshPromise;

  _activeRefreshPromise = _doRefreshSession().finally(() => {
    _activeRefreshPromise = null;
  });

  return _activeRefreshPromise;
}

async function _doRefreshSession(): Promise<SessionPayload | null> {
  const sessionCookie = (await cookies()).get('session')?.value;
  if (!sessionCookie) return null;

  try {
    const apiBaseUrl = getApiBaseUrl();
    if (!apiBaseUrl) return null;

    const decoded = JSON.parse(
      Buffer.from(sessionCookie.split('.')[1], 'base64url').toString()
    ) as SessionPayload;

    const refreshToken = decoded.refreshToken;
    if (!refreshToken) return null;

    // Check if recently refreshed in this process (10-second grace period)
    const recent = recentRefreshes.get(refreshToken);
    if (recent && Date.now() - recent.timestamp < 10000) {
      const newPayload: SessionPayload = {
        user: recent.user,
        accessToken: recent.accessToken,
        refreshToken: recent.refreshToken,
        onboardingCompleted: decoded.onboardingCompleted ?? false,
      };
      await CreateSession(newPayload);
      return newPayload;
    }

    const res = await fetch(`${apiBaseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    });

    if (!res.ok) return null;

    const refreshPayload = await res.json() as
      | { data?: { accessToken?: string; refreshToken?: string } }
      | { accessToken?: string; refreshToken?: string };
    const result =
      (refreshPayload as { data?: { accessToken?: string; refreshToken?: string } }).data ??
      (refreshPayload as { accessToken?: string; refreshToken?: string });

    if (!result.accessToken || !result.refreshToken) return null;

    const meRes = await fetch(`${apiBaseUrl}/user/me`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${result.accessToken}` },
      cache: 'no-store',
    });

    if (!meRes.ok) return null;

    const meEnvelope = await meRes.json() as { data?: CurrentUser };
    if (!meEnvelope.data) return null;

    const sessionUser = toSessionUser(meEnvelope.data);

    // Cache the refresh result for 10 seconds to handle concurrent/in-flight requests
    recentRefreshes.set(refreshToken, {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: sessionUser,
      timestamp: Date.now(),
    });
    setTimeout(() => {
      recentRefreshes.delete(refreshToken);
    }, 10000);

    const newPayload: SessionPayload = {
      user: sessionUser,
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

export async function DeleteSession() {
  (await cookies()).delete('session');
  redirect('/login');
}

export async function DeleteSessionCookie() {
  (await cookies()).delete('session');
}


export async function updateSessionOnboarding(completed: boolean) {
  const sessionCookie = (await cookies()).get('session')?.value;
  if (!sessionCookie) return;

  const result = await verifySessionToken(sessionCookie);
  if (result.status !== 'valid') return;
  await CreateSession({ ...result.payload, onboardingCompleted: completed });
}

export async function refreshSessionWithTokens(data: {
  user: CurrentUser;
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

  await CreateSession({
    ...data,
    user: toSessionUser(data.user),
    onboardingCompleted,
  });
}
