import type { Metadata } from "next";

import { getSessionSafe, refreshSessionSafe } from "@/lib/session";
import { ProfileNewGateway } from "@/features/profile-new/components/profile-new-gateway";
import { PublicCreatorProfilePage } from "@/features/profile-new/components/public-creator-profile-page";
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
  const session = (await getSessionSafe()) ?? (await refreshSessionSafe());
  const currentUsername = normalizeProfileHandle(session?.user.username);

  if (currentUsername && currentUsername === normalizedUsername) {
    return <ProfileNewGateway />;
  }

  return <PublicCreatorProfilePage username={normalizedUsername} />;
}
