import type { Metadata } from "next";

import { CampaignDetailsPage } from "@/features/campaigns/components/campaign-details-page";

type CampaignDetailsRouteProps = {
  params: Promise<{
    campaignId: string;
  }>;
};

export async function generateMetadata({
  params,
}: CampaignDetailsRouteProps): Promise<Metadata> {
  void params;
  return {
    title: "Campaign Details | Tierloom",
    description: "View the full creator campaign brief, deliverables, and brand expectations on Tierloom.",
  };
}

export default async function CampaignDetailsRoute({
  params,
}: CampaignDetailsRouteProps) {
  const { campaignId } = await params;

  return <CampaignDetailsPage campaignId={campaignId} />;
}
