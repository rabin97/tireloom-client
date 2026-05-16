import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { WORKSPACE_SLUG_REGEX } from "@/features/auth/constants";
import { fetchCurrentUser } from "@/features/auth/api";
import { getProductHomeHref, getWorkspaceContext } from "@/features/auth/utils";
import type { CurrentUser } from "@/features/auth/types";
import { WorkspacePage } from "@/features/workspace/components/workspace-page";
import { GetSession } from "@/lib/session";
import type { WorkspaceOverviewResponse } from "@/redux/features/workspace/workspaceTypes";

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

/** Resolve the workspace ID from the session user — mirrors resolveWorkspaceId in workspace-page.tsx */
function resolveWorkspaceIdFromUser(user: CurrentUser): string | null {
  return (
    user.brandProfile?.workspaceId ??
    user.agencyProfile?.workspaceId ??
    null
  );
}

/**
 * Server-side prefetch for the workspace overview.
 * Returns null on any failure so the client-side RTK Query poll takes over seamlessly.
 */
async function prefetchWorkspaceOverview(
  workspaceId: string,
  accessToken: string,
): Promise<WorkspaceOverviewResponse | null> {
  const upstream =
    process.env.NODE_ENV === "production"
      ? process.env.API_URL
      : process.env.DEV_API_URL || process.env.API_URL;

  if (!upstream) return null;

  try {
    const res = await fetch(
      `${upstream}/api/v1/workspace/${workspaceId}/overview`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        // Revalidate every 60 s at the CDN/ISR layer; client polling keeps it fresh after that
        next: { revalidate: 60 },
      },
    );

    if (!res.ok) return null;

    const json = await res.json();
    // Handle both bare response and { data, success } envelope shapes
    return (json?.data as WorkspaceOverviewResponse | undefined) ?? (json as WorkspaceOverviewResponse);
  } catch {
    return null;
  }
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

  const session = await GetSession();

  if (!session?.accessToken) {
    redirect("/login");
  }

  if (session.user.systemRole === "CREATOR") {
    redirect(getProductHomeHref());
  }

  const currentUser = await fetchCurrentUser(session.accessToken).catch(
    () => session.user,
  );
  const workspace = getWorkspaceContext(currentUser);

  if (workspace.slug !== normalizedSlug) {
    redirect(workspace.href);
  }

  // Prefetch overview data on the server so the first paint is not a skeleton.
  // The client-side RTK Query hook will take over and poll every 5 min afterwards.
  const workspaceId = resolveWorkspaceIdFromUser(currentUser);
  const initialOverviewData = workspaceId
    ? await prefetchWorkspaceOverview(workspaceId, session.accessToken)
    : null;

  return (
    <WorkspacePage
      slug={normalizedSlug}
      initialUser={currentUser}
      initialOverviewData={initialOverviewData}
    />
  );
}
