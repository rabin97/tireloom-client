"use client";

import { useRouter } from "next/navigation";
import { startTransition, useEffect, useState } from "react";

import { ApiError } from "@/features/auth/api";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import type { AuthSession, CurrentUser, SystemRole } from "@/features/auth/types";

import { AgencyProfileGateway } from "./agency-profile-gateway";
import { BrandProfileGateway } from "./brand-profile-gateway";
import { CreatorProfileGateway } from "./creator-profile-gateway";

type ReadyBootState = {
  status: "ready";
  role: SystemRole;
  session: AuthSession;
  user: CurrentUser;
};

type BootState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | ReadyBootState;

export function ProfileNewGateway() {
  const router = useRouter();
  const [boot, setBoot] = useState<BootState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const resolved = await resolveCurrentUserSession();

        if (!resolved) {
          startTransition(() => {
            router.replace("/login");
          });
          return;
        }

        if (active) {
          setBoot({
            status: "ready",
            role: resolved.user.systemRole,
            session: resolved.session,
            user: resolved.user,
          });
        }
      } catch (error) {
        if (active) {
          setBoot({
            status: "error",
            message:
              error instanceof ApiError
                ? error.message
                : error instanceof Error
                  ? error.message
                  : "We could not load your profile right now.",
          });
        }
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [router]);

  if (boot.status === "loading") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center">
        <div className="app-shell-overlay" />
        <div className="size-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
      </div>
    );
  }

  if (boot.status === "error") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center px-4">
        <div className="app-shell-overlay" />
        <div className="relative max-w-md rounded-[2rem] border border-rose-200 bg-white/95 p-6 text-center shadow-xl">
          <h1 className="font-heading text-2xl font-semibold text-slate-900">
            Profile unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-600">{boot.message}</p>
        </div>
      </div>
    );
  }

  if (boot.role === "BRAND") {
    return <BrandProfileGateway session={boot.session} />;
  }
  if (boot.role === "AGENCY") {
    return <AgencyProfileGateway session={boot.session} />;
  }

  return <CreatorProfileGateway session={boot.session} user={boot.user} />;
}
