import type { Metadata } from "next";

import { WorkspaceCampaignEditorPage } from "@/features/workspace/components/workspace-campaign-editor-page";

type WorkspaceCampaignEditRouteProps = {
  params: Promise<{
    slug: string;
    campaignId: string;
  }>;
};

export const metadata: Metadata = {
  title: "Edit Campaign | Workspace | Tierloom",
  description:
    "Edit a campaign draft or update a live campaign from the Tierloom workspace.",
};

export default async function WorkspaceCampaignEditRoute({
  params,
}: WorkspaceCampaignEditRouteProps) {
  const { slug, campaignId } = await params;

  return (
    <WorkspaceCampaignEditorPage
      slug={slug.toLowerCase()}
      campaignId={campaignId}
    />
  );
}
