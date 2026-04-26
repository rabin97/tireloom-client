import type { Metadata } from "next";

import { CampaignsPage } from "@/features/campaigns/components/campaigns-page";

export const metadata: Metadata = {
  title: "Campaigns | Tierloom",
  description:
    "Authenticated campaign command center for creators, brands, and agencies on Tierloom.",
};

export default function CampaignsRoute() {
  return <CampaignsPage />;
}
