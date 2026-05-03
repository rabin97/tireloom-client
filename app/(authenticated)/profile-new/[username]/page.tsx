import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { resolveCurrentUserSession } from "@/features/auth/client-session";
import { ProfileNewGateway } from "@/features/profile-new/components/profile-new-gateway";
import { normalizeProfileHandle } from "@/features/profile/profile-routing";

export const metadata: Metadata = {
  title: "Profile | Tierloom",
  description: "Identity, proof, and readiness for Tierloom creators, brands, and agencies.",
};

type ProfileNewUsernameRouteProps = {
  params: Promise<{
    username: string;
  }>;
};

export default async function ProfileNewUsernameRoute({ params }: ProfileNewUsernameRouteProps) {
  const [{ username }, current] = await Promise.all([params, resolveCurrentUserSession()]);
  const profileUsername = normalizeProfileHandle(username);

  if (!profileUsername) {
    notFound();
  }

  if (!current) {
    redirect(`/login?next=${encodeURIComponent(`/profile-new/${profileUsername}`)}`);
  }

  const viewOnly = normalizeProfileHandle(current.user.username) !== profileUsername;

  return (
    <ProfileNewGateway session={current.session} user={current.user} username={profileUsername} viewOnly={viewOnly} />
  );
}
