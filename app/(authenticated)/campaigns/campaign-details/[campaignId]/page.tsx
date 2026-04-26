import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CampaignDetailsPage } from "@/features/campaigns/components/campaign-details-page";
import { getCreatorCampaignById } from "@/features/campaigns/data";

type CampaignDetailsRouteProps = {
  params: Promise<{
    campaignId: string;
  }>;
};

export async function generateMetadata({
  params,
}: CampaignDetailsRouteProps): Promise<Metadata> {
  const { campaignId } = await params;
  const campaign = getCreatorCampaignById(campaignId);

  if (!campaign) {
    return {
      title: "Campaign not found | Tierloom",
    };
  }

  return {
    title: `${campaign.campaignName} | Tierloom`,
    description: campaign.campaignNote,
  };
}

export default async function CampaignDetailsRoute({
  params,
}: CampaignDetailsRouteProps) {
  const { campaignId } = await params;

  if (!getCreatorCampaignById(campaignId)) {
    notFound();
  }

  return <CampaignDetailsPage campaignId={campaignId} />;
}
