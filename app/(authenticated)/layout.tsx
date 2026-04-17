"use client";

import { useRouter } from "next/navigation";
import { startTransition, type ReactNode } from "react";

import { AppNav } from "@/components/app-nav";
import { clearAuthSession, getAuthSession } from "@/features/auth/storage";

const roleLabelMap: Record<string, string> = {
  CREATOR: "Creator",
  BRAND: "Brand",
  AGENCY: "Agency",
};

export default function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const session = getAuthSession();

  function handleSignOut() {
    clearAuthSession();
    startTransition(() => {
      router.push("/login");
    });
  }

  return (
    <>
      <AppNav
        identity={session ? `@${session.user.username}` : undefined}
        roleLabel={session ? roleLabelMap[session.user.systemRole] : undefined}
        onSignOut={handleSignOut}
      />
      {children}
    </>
  );
}
