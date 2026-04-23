import type { Metadata } from "next";

import { SocialConnectionsPage } from "@/features/social/components/social-connections-page";

export const metadata: Metadata = {
  title: "Profile Connections | Tierloom",
  description:
    "Review social OAuth callback results, sync analytics, and manage connected creator accounts on Tierloom.",
};

type ProfileConnectionsPageProps = {
  searchParams: Promise<{
    status?: string | string[];
    platform?: string | string[];
    handle?: string | string[];
    reason?: string | string[];
  }>;
};

function readSearchParam(
  value: string | string[] | undefined,
): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export default async function ProfileConnectionsRoute({
  searchParams,
}: ProfileConnectionsPageProps) {
  const params = await searchParams;
  const status = readSearchParam(params.status);

  return (
    <SocialConnectionsPage
      callback={{
        status: status === "success" || status === "error" ? status : null,
        platform: readSearchParam(params.platform),
        handle: readSearchParam(params.handle),
        reason: readSearchParam(params.reason),
      }}
    />
  );
}
