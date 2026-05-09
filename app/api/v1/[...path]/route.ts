import { NextRequest, NextResponse } from "next/server";

import type { AuthUser, CurrentUser } from "@/features/auth/types";
import { hasCompletedOnboarding } from "@/features/auth/utils";
import { CreateSession, GetSession } from "@/lib/session";
import type { SessionPayload } from "@/lib/session-verify";

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "content-encoding",
  "content-length",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

type RouteContext = {
  params: Promise<{ path?: string[] }>;
};

type RefreshResponse = {
  accessToken?: string;
  refreshToken?: string;
  user?: AuthUser;
};

const refreshPromises = new Map<string, Promise<RefreshResponse | null>>();

function getApiBaseUrl() {
  return process.env.NODE_ENV === "production"
    ? process.env.API_URL
    : process.env.DEV_API_URL || process.env.API_URL;
}

function unwrapRefreshResponse(payload: unknown): RefreshResponse | null {
  if (!payload || typeof payload !== "object") return null;
  const record = payload as Record<string, unknown>;
  const data = record.data;

  if (data && typeof data === "object") {
    return data as RefreshResponse;
  }

  return record as RefreshResponse;
}

function unwrapCurrentUser(payload: unknown): CurrentUser | null {
  if (!payload || typeof payload !== "object") return null;
  const record = payload as Record<string, unknown>;
  const data = record.data;

  if (data && typeof data === "object") {
    return data as CurrentUser;
  }

  return record as CurrentUser;
}

function buildUpstreamUrl(pathSegments: string[] | undefined, request: NextRequest) {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return null;

  const path = (pathSegments ?? []).map(encodeURIComponent).join("/");
  const url = new URL(`/api/v1/${path}`, apiBaseUrl);
  url.search = request.nextUrl.search;
  return url;
}

function buildRequestHeaders(request: NextRequest, accessToken?: string) {
  const headers = new Headers();

  for (const [key, value] of request.headers.entries()) {
    const normalized = key.toLowerCase();
    if (
      HOP_BY_HOP_HEADERS.has(normalized) ||
      normalized === "host" ||
      normalized === "authorization" ||
      normalized === "cookie"
    ) {
      continue;
    }
    headers.set(key, value);
  }

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  return headers;
}

async function fetchRefreshedSession(
  session: SessionPayload,
): Promise<RefreshResponse | null> {
  if (!session?.refreshToken) return null;

  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return null;

  const refreshResponse = await fetch(`${apiBaseUrl}/api/v1/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: session.refreshToken }),
    cache: "no-store",
  });

  if (!refreshResponse.ok) return null;

  const refreshed = unwrapRefreshResponse(
    await refreshResponse.json().catch(() => null),
  );

  if (!refreshed?.accessToken || !refreshed.refreshToken) {
    return null;
  }

  if (refreshed.user) {
    return refreshed;
  }

  const meResponse = await fetch(`${apiBaseUrl}/api/v1/user/me`, {
    method: "GET",
    headers: { Authorization: `Bearer ${refreshed.accessToken}` },
    cache: "no-store",
  });

  if (!meResponse.ok) return null;

  const user = unwrapCurrentUser(await meResponse.json().catch(() => null));
  if (!user) return null;

  return { ...refreshed, user };
}

async function refreshSession(session: SessionPayload) {
  if (!session.refreshToken) return null;

  const refreshToken = session.refreshToken;
  let refreshPromise = refreshPromises.get(refreshToken);

  if (!refreshPromise) {
    refreshPromise = fetchRefreshedSession(session).finally(() => {
      refreshPromises.delete(refreshToken);
    });
    refreshPromises.set(refreshToken, refreshPromise);
  }

  const refreshed = await refreshPromise;

  if (!refreshed?.accessToken || !refreshed.refreshToken || !refreshed.user) {
    return null;
  }

  await CreateSession({
    user: refreshed.user,
    accessToken: refreshed.accessToken,
    refreshToken: refreshed.refreshToken,
    onboardingCompleted: hasCompletedOnboarding(
      refreshed.user,
      refreshed.user.systemRole,
    ),
  });

  return refreshed;
}

async function proxyRequest(request: NextRequest, context: RouteContext) {
  const params = await context.params;
  const upstreamUrl = buildUpstreamUrl(params.path, request);

  if (!upstreamUrl) {
    return NextResponse.json(
      { message: "API upstream is not configured." },
      { status: 500 },
    );
  }

  const body =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : await request.arrayBuffer();
  const session = await GetSession().catch(() => null);

  let response = await fetch(upstreamUrl, {
    method: request.method,
    headers: buildRequestHeaders(request, session?.accessToken),
    body,
    cache: "no-store",
  });

  if (response.status === 401 && session?.refreshToken) {
    const refreshed = await refreshSession(session);
    if (refreshed?.accessToken) {
      response = await fetch(upstreamUrl, {
        method: request.method,
        headers: buildRequestHeaders(request, refreshed.accessToken),
        body,
        cache: "no-store",
      });
    }
  }

  const responseHeaders = new Headers();
  response.headers.forEach((value, key) => {
    if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase())) {
      responseHeaders.set(key, value);
    }
  });

  return new NextResponse(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
  });
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
