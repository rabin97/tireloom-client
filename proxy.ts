import { jwtVerify } from 'jose';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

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
  const isGuestOnlyRoute = guestOnlyRoutes.some((route) =>
    matchesRoute(pathname, route)
  );
  const isProtectedRoute = protectedRoutes.some((route) =>
    matchesRoute(pathname, route)
  );

  const sessionCookie = req.cookies.get('session')?.value;
  let session: ProxySessionPayload | null = null;

  if (sessionCookie) {
    const publicKey = await getPublicKey();
    if (publicKey) {
      try {
        const { payload } = await jwtVerify(sessionCookie, publicKey, {
          algorithms: ['ES256'],
        });
        session = payload as ProxySessionPayload;
      } catch {
        session = null;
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
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (isAuthenticated && isProtectedRoute && !onboardingCompleted && role) {
    const onboardingPath = `/onboarding/${role}`;

    if (!pathname.startsWith(onboardingPath)) {
      return NextResponse.redirect(new URL(onboardingPath, req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)',
  ],
};
