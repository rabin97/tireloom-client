import type { Metadata } from "next";

import { CampaignsPage } from "@/features/campaigns/components/campaigns-page";

export const metadata: Metadata = {
  title: "Campaigns | Fosstar",
  description:
    "Authenticated campaign command center for creators, brands, and agencies on Fosstar.",
};

export default function CampaignsRoute() {
  return <CampaignsPage />;
}
