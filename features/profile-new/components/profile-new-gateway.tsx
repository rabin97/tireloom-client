"use client";

import { useEffect, useState } from "react";

import { getAuthSession } from "@/features/auth/storage";
import type { SystemRole } from "@/features/auth/types";

import { AgencyProfileGateway } from "./agency-profile-gateway";
import { BrandProfileGateway } from "./brand-profile-gateway";
import { CreatorProfileGateway } from "./creator-profile-gateway";

type BootState = { status: "loading" } | { status: "ready"; role: SystemRole | null };

export function ProfileNewGateway() {
  const [boot, setBoot] = useState<BootState>({ status: "loading" });

  useEffect(() => {
    const session = getAuthSession();
    setBoot({ status: "ready", role: session?.user?.systemRole ?? null });
  }, []);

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

  // CREATOR or unauthenticated (guest view defaults to creator layout)
  return <CreatorProfileGateway />;
}
