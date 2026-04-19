import type { Metadata } from "next";

import { InboxPage } from "@/features/inbox/components/inbox-page";

export const metadata: Metadata = {
  title: "Inbox | Tierloom",
  description:
    "Tierloom's direct one-to-one messaging room for creators, brands, and agencies, tied to trust, relationship context, and active deal motion.",
};

export default function InboxRoute() {
  return <InboxPage />;
}
