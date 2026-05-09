import type { Metadata } from "next";

import { WorkspaceCampaignEditorPage } from "@/features/workspace/components/workspace-campaign-editor-page";
import { GetSession } from "@/lib/session";

type WorkspaceCampaignCreateRouteProps = {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    brandId?: string;
  }>;
};

export const metadata: Metadata = {
  title: "Create Campaign | Workspace | Tierloom",
  description:
    "Create a campaign draft or launch a campaign from the Tierloom brand and agency workspace.",
};

export default async function WorkspaceCampaignCreateRoute({
  params,
  searchParams,
}: WorkspaceCampaignCreateRouteProps) {
  const { slug } = await params;
  const { brandId } = await searchParams;
  const session = await GetSession();
  const clientSession = session
    ? {
        user: session.user,
        onboardingCompleted: session.onboardingCompleted,
      }
    : null;

  return (
    <WorkspaceCampaignEditorPage
      slug={slug.toLowerCase()}
      initialBrandId={brandId}
      initialSession={clientSession}
    />
  );
}
