import type { Metadata } from "next";

import { WorkspaceCampaignApplicationsPage } from "@/features/workspace/components/workspace-campaign-applications-page";
import { GetSession } from "@/lib/session";

type WorkspaceCampaignApplicationsRouteProps = {
  params: Promise<{
    slug: string;
    campaignId: string;
  }>;
};

export const metadata: Metadata = {
  title: "Campaign Applications | Workspace | Tierloom",
  description:
    "Review creator applications for a single workspace campaign in Tierloom.",
};

export default async function WorkspaceCampaignApplicationsRoute({
  params,
}: WorkspaceCampaignApplicationsRouteProps) {
  const { slug, campaignId } = await params;
  const session = await GetSession();

  return (
    <WorkspaceCampaignApplicationsPage
      slug={slug.toLowerCase()}
      campaignId={campaignId}
      initialSession={session}
    />
  );
}
