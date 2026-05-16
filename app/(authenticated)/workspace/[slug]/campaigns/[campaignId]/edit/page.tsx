import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { fetchCurrentUser } from "@/features/auth/api";
import { getWorkspaceContext } from "@/features/auth/utils";
import { WorkspaceCampaignEditorPage } from "@/features/workspace/components/workspace-campaign-editor-page";
import { GetSession } from "@/lib/session";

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
  const normalizedSlug = slug.toLowerCase();
  const session = await GetSession();
  const currentUser = session?.accessToken
    ? await fetchCurrentUser(session.accessToken).catch(() => session.user)
    : session?.user;

  if (currentUser) {
    const workspace = getWorkspaceContext(currentUser);

    if (workspace.slug !== normalizedSlug) {
      redirect(`/workspace/${workspace.slug}/campaigns/${campaignId}/edit`);
    }
  }

  const clientSession = session
    ? {
        ...session,
        user: currentUser ?? session.user,
        onboardingCompleted: session.onboardingCompleted,
      }
    : null;

  return (
    <WorkspaceCampaignEditorPage
      slug={normalizedSlug}
      campaignId={campaignId}
      initialSession={clientSession}
    />
  );
}
