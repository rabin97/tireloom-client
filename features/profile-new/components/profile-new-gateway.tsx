"use client";

import { useRouter } from "next/navigation";
import { startTransition, useEffect, useState } from "react";

import { resolveAuthSession } from "@/features/auth/client-session";
import type { SystemRole } from "@/features/auth/types";

import { AgencyProfileGateway } from "./agency-profile-gateway";
import { BrandProfileGateway } from "./brand-profile-gateway";
import { CreatorProfileGateway } from "./creator-profile-gateway";

type BootState = { status: "loading" } | { status: "ready"; role: SystemRole | null };

export function ProfileNewGateway() {
  const router = useRouter();
  const [boot, setBoot] = useState<BootState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const session = await resolveAuthSession();

      if (!session) {
        startTransition(() => {
          router.replace("/login");
        });
        return;
      }

      if (active) {
        setBoot({ status: "ready", role: session.user.systemRole });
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

  if (boot.role === "BRAND") return <BrandProfileGateway />;
  if (boot.role === "AGENCY") return <AgencyProfileGateway />;

  return <CreatorProfileGateway />;
}
