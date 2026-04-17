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
  let isAuthenticated = false;

  if (sessionCookie) {
    const publicKey = await getPublicKey();
    if (publicKey) {
      try {
        await jwtVerify(sessionCookie, publicKey, { algorithms: ['ES256'] });
        isAuthenticated = true;
      } catch {
        isAuthenticated = false;
      }
    }
  }

  if (isAuthenticated && isGuestOnlyRoute) {
    return NextResponse.redirect(new URL('/pulse', req.url));
  }

  if (!isAuthenticated && isProtectedRoute) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)',
  ],
};
