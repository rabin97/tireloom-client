import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { GetSession } from "./lib/session";

const guestOnlyRoutes = ["/", "/login", "/register"] as const;
const publicRoutes = [
  "/",
  "/login",
  "/register",
  "/privacy-policy",
  "/terms-and-conditions",
  "/contact",
  "/insights",
  "/auth/verify-account",
  "/forgot-password",
  "/forgot-password/confirm",
  "/subscription/plans",
] as const;

function matchesRoute(pathname: string, route: string) {
  if (route === "/") return pathname === "/";
  return pathname === route || pathname.startsWith(`${route}/`);
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isGuestOnlyRoute = guestOnlyRoutes.some((route) =>
    matchesRoute(pathname, route),
  );
  const isPublicRoute = publicRoutes.some((route) =>
    matchesRoute(pathname, route),
  );

  const session = await GetSession();
  const isAuthenticated = !!session?.user;

  const role = session?.user.systemRole?.toLowerCase();
  const onboardingCompleted = session?.onboardingCompleted ?? false;

  // 1. Redirect authenticated users away from guest-only pages (login, register, landing)
  if (isAuthenticated && isGuestOnlyRoute) {
    const destination =
      !onboardingCompleted && role ? `/onboarding/${role}` : "/discover";
    return NextResponse.redirect(new URL(destination, req.url));
  }

  // 2. Redirect unauthenticated users away from protected pages
  if (!isAuthenticated && !isPublicRoute && !pathname.startsWith("/api/v1")) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  //3 Redirect authenticated users to onboarding if they haven't completed it
  if (isAuthenticated && !isPublicRoute && !onboardingCompleted && role) {
    const onboardingPath = `/onboarding/${role}`;

    if (!matchesRoute(pathname, onboardingPath)) {
      return NextResponse.redirect(new URL(onboardingPath, req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml|sitemap-\\d+\\.xml|icon\\.svg|icon\\.png|icon\\.ico|apple-icon\\.png|apple-icon\\.jpg|opengraph-image\\.png|opengraph-image\\.jpg|twitter-image\\.png|twitter-image\\.jpg|manifest\\.json|manifest\\.webmanifest).*)",
  ],
};

