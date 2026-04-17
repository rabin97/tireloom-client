"use client";

import { useRouter } from "next/navigation";
import { type ReactNode } from "react";

import { AppNav } from "@/components/app-nav";
import { clearAuthSession, getAuthSession } from "@/features/auth/storage";
import { deleteSessionSafe } from "@/lib/session";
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
  const session = getAuthSession();

  async function handleSignOut() {
    clearAuthSession();
    dispatch(clearTokens());
    await deleteSessionSafe();
    router.push("/login");
  }

  return (
    <>
      {session && (
        <AppNav
          identity={`@${session.user.username}`}
          roleLabel={roleLabelMap[session.user.systemRole]}
          onSignOut={handleSignOut}
        />
      )}
      {children}
    </>
  );
}
