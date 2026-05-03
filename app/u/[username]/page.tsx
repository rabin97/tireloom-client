import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { normalizeProfileHandle } from "@/features/profile/profile-routing";

type PublicCreatorRouteProps = {
  params: Promise<{
    username: string;
  }>;
};

function formatDisplayName(username: string) {
  return username
    .split(/[-_.]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export async function generateMetadata({
  params,
}: PublicCreatorRouteProps): Promise<Metadata> {
  const { username } = await params;
  const normalizedUsername = normalizeProfileHandle(username);

  return {
    title: `${formatDisplayName(normalizedUsername)} | Creator Profile | Tierloom`,
    description:
      "Public creator profile with positioning, trust signals, audience context, and campaign-ready creator identity on Tierloom.",
  };
}

export default async function PublicCreatorRoute({
  params,
}: PublicCreatorRouteProps) {
  const { username } = await params;
  const normalizedUsername = normalizeProfileHandle(username);

  if (!normalizedUsername) {
    redirect("/discover");
  }

  redirect(`/p/${encodeURIComponent(normalizedUsername)}`);
}
