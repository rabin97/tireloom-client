import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { WORKSPACE_SLUG_REGEX } from "@/features/auth/constants";
import { WorkspacePage } from "@/features/workspace/components/workspace-page";

type WorkspaceRouteProps = {
  params: Promise<{
    slug: string;
  }>;
};

function formatWorkspaceTitle(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export async function generateMetadata({
  params,
}: WorkspaceRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const normalizedSlug = slug.toLowerCase();

  return {
    title: `${formatWorkspaceTitle(normalizedSlug)} | Workspace | Tierloom`,
    description:
      "Role-aware creator, brand, and agency workspace overview for operations, ownership, approvals, and trust signals on Tierloom.",
  };
}

export default async function WorkspaceRoute({
  params,
}: WorkspaceRouteProps) {
  const { slug } = await params;
  const normalizedSlug = slug.toLowerCase();

  if (!WORKSPACE_SLUG_REGEX.test(normalizedSlug)) {
    notFound();
  }

  return <WorkspacePage slug={normalizedSlug} />;
}
