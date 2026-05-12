"use client";

import type { CurrentUser } from "@/features/auth/types";
import type { ProfileApiResponse } from "@/features/profile-unified/types";
import { SessionPayload } from "@/lib/session-verify";

import { BrandProfileGateway } from "./brand-profile-gateway";
import { PCreatorProfilePage } from "./p-creator-profile-page";

type PProfileGatewayProps = {
  session: SessionPayload;
  user: CurrentUser;
  username?: string;
  viewOnly?: boolean;
  viewedProfile?: ProfileApiResponse;
};

/**
 * Gateway for the /p/[username] route.
 *
 * - Owners  → full editable creator/brand profile (isOwner = true)
 * - Visitors → read-only view with hire card and follow actions (isOwner = false)
 *
 * Mirrors the ProfileNewGateway contract but renders the enriched design
 * from the Profile.html handoff (hire card, collaborations wall, audience
 * intelligence, etc.).
 */
export function PProfileGateway({
  session,
  user,
  username,
  viewOnly = false,
  viewedProfile,
}: PProfileGatewayProps) {
  // Visited profile is a brand — fall back to the shared brand gateway
  if (viewOnly && viewedProfile?.profileType === "BRAND") {
    const brandId = viewedProfile.profile?.id as string | undefined;
    return (
      <BrandProfileGateway
        session={session}
        viewOnly
        brandId={brandId}
        username={username}
      />
    );
  }

  // Owner is a brand — fall back to brand gateway for own profile
  if (!viewOnly && user.systemRole === "BRAND") {
    return <BrandProfileGateway session={session} />;
  }

  // Creator (own or visitor view)
  return (
    <PCreatorProfilePage
      session={session}
      user={user}
      username={username}
      viewOnly={viewOnly}
      viewedProfile={viewedProfile}
    />
  );
}
