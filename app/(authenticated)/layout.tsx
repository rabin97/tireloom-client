import { type ReactNode } from "react";

import { AppNav } from "@/components/app-nav";
import { fetchCurrentUser } from "@/features/auth/api";
import type { CurrentUser } from "@/features/auth/types";
import { isUserPremium } from "@/features/auth/utils";
import { InboxRealtimeProvider } from "@/features/inbox/components/inbox-realtime-provider";
import { GetSession } from "@/lib/session";
import { redirect } from "next/navigation";

const roleLabelMap: Record<string, string> = {
  CREATOR: "Creator",
  BRAND: "Brand",
  AGENCY: "Agency",
};

export default async function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const session = await GetSession();

  if (!session?.user) {
    redirect("/login?session=expired");
  }

  const currentUser = session.accessToken
    ? await fetchCurrentUser(session.accessToken).catch(() => session.user)
    : session.user;
  const displayName =
    currentUser.systemRole === "BRAND"
      ? currentUser.brandProfile?.companyName ||
        `${currentUser.firstName} ${currentUser.lastName}`
      : currentUser.systemRole === "AGENCY"
        ? currentUser.agencyProfile?.agencyName ||
          `${currentUser.firstName} ${currentUser.lastName}`
        : `${currentUser.firstName} ${currentUser.lastName}`;
  const avatarUrl =
    currentUser.systemRole === "BRAND"
      ? currentUser.brandProfile?.logoUrl || currentUser.avatarUrl
      : currentUser.systemRole === "AGENCY"
        ? currentUser.agencyProfile?.logoUrl || currentUser.avatarUrl
        : currentUser.avatarUrl;
  const headline =
    currentUser.creatorProfile?.headline ??
    currentUser.brandProfile?.tagline ??
    currentUser.agencyProfile?.tagline;

  return (
    <>
      <AppNav
        identity={`@${currentUser.username}`}
        roleLabel={roleLabelMap[currentUser.systemRole] ?? currentUser.systemRole}
        systemRole={currentUser.systemRole}
        profileHref={`/profile-new/${encodeURIComponent(currentUser.username)}`}
        avatarUrl={avatarUrl}
        isPremium={isUserPremium(currentUser as CurrentUser)}
        fullName={displayName}
        headline={headline}
      />
      <InboxRealtimeProvider />
      {children}
    </>
  );
}
