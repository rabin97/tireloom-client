import { jwtVerify } from 'jose';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const sessionCookieName = 'session';
const guestOnlyRoutes = ['/login', '/register'] as const;
const protectedRoutes = [
  '/pulse',
  '/discover',
  '/campaigns',
  '/profile',
  '/profile-new',
  '/workspace',
  '/onboarding',
] as const;

type ProxySessionPayload = {
  user: {
    systemRole: string;
  };
  onboardingCompleted?: boolean;
};

let _publicKey: CryptoKey | null = null;

function matchesRoute(pathname: string, route: string) {
  return pathname === route || pathname.startsWith(`${route}/`);
}

function isProxySessionPayload(payload: unknown): payload is ProxySessionPayload {
  if (typeof payload !== 'object' || payload === null) return false;

  const user = (payload as { user?: { systemRole?: unknown } }).user;
  return typeof user?.systemRole === 'string';
}

function clearSessionCookie(response: NextResponse) {
  response.cookies.delete(sessionCookieName);
  return response;
}

async function getPublicKey(): Promise<CryptoKey | null> {
  if (_publicKey) return _publicKey;
  const ecPublicKey = process.env.SESSION_PUBLIC_KEY;
  if (!ecPublicKey) return null;
  try {
    _publicKey = await crypto.subtle.importKey(
      'spki',
      Buffer.from(ecPublicKey, 'base64'),
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['verify']
    );
    return _publicKey;
  } catch {
    return null;
  }
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const shouldClearSession =
    req.nextUrl.searchParams.get('session') === 'expired';

  if (
    shouldClearSession &&
    guestOnlyRoutes.some((route) => matchesRoute(pathname, route))
  ) {
    const cleanUrl = req.nextUrl.clone();
    cleanUrl.searchParams.delete('session');
    return clearSessionCookie(NextResponse.redirect(cleanUrl));
  }

  const isGuestOnlyRoute = guestOnlyRoutes.some((route) =>
    matchesRoute(pathname, route)
  );
  const isProtectedRoute = protectedRoutes.some((route) =>
    matchesRoute(pathname, route)
  );

  const sessionCookie = req.cookies.get(sessionCookieName)?.value;
  let session: ProxySessionPayload | null = null;
  let hasInvalidSessionCookie = false;

  if (sessionCookie) {
    const publicKey = await getPublicKey();
    if (publicKey) {
      try {
        const { payload } = await jwtVerify(sessionCookie, publicKey, {
          algorithms: ['ES256'],
        });
        if (isProxySessionPayload(payload)) {
          session = payload;
        } else {
          hasInvalidSessionCookie = true;
        }
      } catch {
        session = null;
        hasInvalidSessionCookie = true;
      }
    }
  }

  const isAuthenticated = session !== null;
  const role = session?.user.systemRole?.toLowerCase();
  const onboardingCompleted = session?.onboardingCompleted ?? false;

  if (isAuthenticated && isGuestOnlyRoute) {
    const destination =
      !onboardingCompleted && role ? `/onboarding/${role}` : '/pulse';
    return NextResponse.redirect(new URL(destination, req.url));
  }

  if (!isAuthenticated && isProtectedRoute) {
    const response = NextResponse.redirect(new URL('/login', req.url));
    return hasInvalidSessionCookie ? clearSessionCookie(response) : response;
  }

  if (isAuthenticated && isProtectedRoute && !onboardingCompleted && role) {
    const onboardingPath = `/onboarding/${role}`;

    if (!matchesRoute(pathname, onboardingPath)) {
      return NextResponse.redirect(new URL(onboardingPath, req.url));
    }
  }

  const response = NextResponse.next();
  return hasInvalidSessionCookie ? clearSessionCookie(response) : response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)',
  ],
};
