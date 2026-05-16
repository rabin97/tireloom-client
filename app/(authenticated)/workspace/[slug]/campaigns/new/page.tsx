import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { fetchCurrentUser } from "@/features/auth/api";
import { getWorkspaceContext } from "@/features/auth/utils";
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
  const normalizedSlug = slug.toLowerCase();
  const { brandId } = await searchParams;
  const session = await GetSession();
  const currentUser = session?.accessToken
    ? await fetchCurrentUser(session.accessToken).catch(() => session.user)
    : session?.user;

  if (currentUser) {
    const workspace = getWorkspaceContext(currentUser);

    if (workspace.slug !== normalizedSlug) {
      const params = new URLSearchParams();
      if (brandId) params.set("brandId", brandId);
      redirect(`/workspace/${workspace.slug}/campaigns/new${params.size ? `?${params}` : ""}`);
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
      initialBrandId={brandId}
      initialSession={clientSession}
    />
  );
}
