import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { GetSession } from "@/lib/session";

export const dynamic = "force-dynamic";

type SocketTicketScope = "messaging" | "notifications";

type SocketTicketResponse = {
  ticket: string;
  scope: SocketTicketScope;
  expiresAt: number;
  expiresIn: number;
};

function getApiBaseUrl() {
  return process.env.NODE_ENV === "production"
    ? process.env.API_URL
    : process.env.DEV_API_URL || process.env.API_URL;
}

function isSocketTicketScope(scope: string | null): scope is SocketTicketScope {
  return scope === "messaging" || scope === "notifications";
}

function unwrapTicketResponse(payload: unknown): SocketTicketResponse | null {
  if (!payload || typeof payload !== "object") return null;

  const record = payload as Record<string, unknown>;
  const data = record.data;
  const candidate = data && typeof data === "object"
    ? (data as Record<string, unknown>)
    : record;
  const candidateScope = typeof candidate.scope === "string" ? candidate.scope : null;

  if (
    typeof candidate.ticket !== "string" ||
    !isSocketTicketScope(candidateScope) ||
    typeof candidate.expiresAt !== "number" ||
    typeof candidate.expiresIn !== "number"
  ) {
    return null;
  }

  return {
    ticket: candidate.ticket,
    scope: candidateScope,
    expiresAt: candidate.expiresAt,
    expiresIn: candidate.expiresIn,
  };
}

export async function POST(request: NextRequest) {
  const scope = request.nextUrl.searchParams.get("scope");

  if (!isSocketTicketScope(scope)) {
    return NextResponse.json(
      { message: "Unsupported socket ticket scope." },
      { status: 400 },
    );
  }

  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    return NextResponse.json(
      { message: "API upstream is not configured." },
      { status: 500 },
    );
  }

  const session = await GetSession().catch(() => null);
  if (!session?.accessToken) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const upstreamResponse = await fetch(
    `${apiBaseUrl}/api/v1/auth/socket-ticket?scope=${encodeURIComponent(scope)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  const body = await upstreamResponse.json().catch(() => null);
  if (!upstreamResponse.ok) {
    return NextResponse.json(
      { message: (body as { message?: string } | null)?.message ?? "Socket ticket request failed." },
      { status: upstreamResponse.status },
    );
  }

  const ticket = unwrapTicketResponse(body);
  if (!ticket) {
    return NextResponse.json(
      { message: "Socket ticket response was malformed." },
      { status: 502 },
    );
  }

  const response = NextResponse.json(ticket, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });

  // Propagate session cookie updates back to the browser
  const incomingSession = request.cookies.get("session")?.value;
  const currentSession = (await cookies()).get("session")?.value;

  if (currentSession !== incomingSession) {
    if (currentSession) {
      let expires: Date | undefined = undefined;
      try {
        const parts = currentSession.split(".");
        if (parts.length === 3) {
          const payload = JSON.parse(
            Buffer.from(parts[1], "base64url").toString("utf8")
          );
          if (typeof payload.exp === "number") {
            expires = new Date(payload.exp * 1000);
          }
        }
      } catch (err) {
        console.error("Failed to parse session cookie expiration:", err);
      }
      response.cookies.set("session", currentSession, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        expires,
      });
    } else {
      response.cookies.delete("session");
    }
  }

  return response;
}
