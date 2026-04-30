import type { Metadata } from "next";

import { NotificationsPage } from "@/features/notifications/components/notifications-page";

export const metadata: Metadata = {
  title: "Notifications | Tierloom",
  description:
    "Role-aware Tierloom notification center for campaign alerts, messages, profile signals, and workflow updates.",
};

export default function NotificationsRoute() {
  return <NotificationsPage />;
}
