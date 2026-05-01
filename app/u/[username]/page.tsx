import type { Metadata } from "next";

import { PublicCreatorProfilePage } from "@/features/profile/components/public-creator-profile-page";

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
  const normalizedUsername = username.toLowerCase();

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
  const normalizedUsername = username.toLowerCase();

  return <PublicCreatorProfilePage username={normalizedUsername} />;
}
