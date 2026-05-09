import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CampaignDetailsPage } from "@/features/campaigns/components/campaign-details-page";
import { GetSession } from "@/lib/session";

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
  const session = await GetSession();

  if (!session) redirect("/login");

  const { campaignId } = await params;

  return (
    <CampaignDetailsPage
      campaignId={campaignId}
      canSendInterest={session.user?.systemRole === "CREATOR"}
    />
  );
}
