import type { Metadata } from "next";
import { redirect } from "next/navigation";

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
  const normalizedSlug = slug.toLowerCase();

  redirect(
    `/workspace/${encodeURIComponent(normalizedSlug)}?section=applications&campaignId=${encodeURIComponent(campaignId)}`,
  );
}
