import { type ReactNode } from "react";

import { AppNav } from "@/components/app-nav";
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

  return (
    <>
      <AppNav
        identity={`@${session.user.username}`}
        roleLabel={roleLabelMap[session.user.systemRole] ?? session.user.systemRole}
        systemRole={session.user.systemRole}
        profileHref={`/profile-new/${encodeURIComponent(session.user.username)}`}
        accessToken={session.accessToken}
        avatarUrl={session.user.avatarUrl}
        fullName={`${session.user.firstName} ${session.user.lastName}`}
        headline={session.user.headline ?? undefined}
      />
      {children}
    </>
  );
}
