import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { NotificationsPage } from "@/features/notifications/components/notifications-page";
import { GetSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Notifications | Tierloom",
  description:
    "Role-aware Tierloom notification center for campaign alerts, messages, profile signals, and workflow updates.",
};

export default async function NotificationsRoute() {
  const session = await GetSession();

  if (!session?.accessToken || !session.refreshToken) {
    redirect("/login?session=expired");
  }

  return (
    <NotificationsPage
      session={{
        accessToken: session.accessToken,
        user: session.user,
      }}
    />
  );
}
