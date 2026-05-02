import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CampaignDetailsPage } from "@/features/campaigns/components/campaign-details-page";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import { getProductHomeHref } from "@/features/auth/utils";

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
  const current = await resolveCurrentUserSession();

  if (!current) redirect("/login");
  if (current.user.systemRole !== "CREATOR") redirect(getProductHomeHref());

  const { campaignId } = await params;

  return <CampaignDetailsPage campaignId={campaignId} />;
}
