"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { AppNav } from "@/components/app-nav";
import {
  resolveAuthSession,
  signOutEverywhere,
} from "@/features/auth/client-session";
import type { AuthSession } from "@/features/auth/types";
import { clearTokens } from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";

const roleLabelMap: Record<string, string> = {
  CREATOR: "Creator",
  BRAND: "Brand",
  AGENCY: "Agency",
};

export default function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    let active = true;

    async function syncSession() {
      const nextSession = await resolveAuthSession();

      if (active) {
        setSession(nextSession);
      }
    }

    void syncSession();

    return () => {
      active = false;
    };
  }, []);

  async function handleSignOut() {
    dispatch(clearTokens());
    await signOutEverywhere();
    setSession(null);
    router.replace("/login");
  }

  return (
    <>
      {session && (
        <AppNav
          identity={`@${session.user.username}`}
          roleLabel={roleLabelMap[session.user.systemRole]}
          systemRole={session.user.systemRole}
          accessToken={session.accessToken}
          onSignOut={handleSignOut}
        />
      )}
      {children}
    </>
  );
}
