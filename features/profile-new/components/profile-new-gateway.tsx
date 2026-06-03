"use client";

import type { CurrentUser } from "@/features/auth/types";
import type { ProfileApiResponse } from "@/features/profile-unified/types";

import { AgencyProfileGateway } from "./agency-profile-gateway";
import { BrandProfileGateway } from "./brand-profile-gateway";
import { CreatorProfileGateway } from "./creator-profile-gateway";
import { SessionPayload } from "@/lib/session-verify";

type ProfileNewGatewayProps = {
  session: SessionPayload;
  user: CurrentUser;
  username?: string;
  viewOnly?: boolean;
  viewedProfile?: ProfileApiResponse;
};

export function ProfileNewGateway({ session, user, username, viewOnly = false, viewedProfile }: ProfileNewGatewayProps) {
  if (viewOnly) {
    // Route to the correct profile type based on the viewed profile
    if (viewedProfile?.profileType === "BRAND") {
      const brandId = viewedProfile.profile?.id as string | undefined;
      return (
        <BrandProfileGateway
          session={session}
          viewOnly
          brandId={brandId}
          username={username}
          viewedProfile={viewedProfile}
        />
      );
    }

    return <CreatorProfileGateway session={session} user={user} username={username} viewOnly viewedProfile={viewedProfile} />;
  }

  if (user.systemRole === "BRAND") {
    return <BrandProfileGateway session={session} />;
  }

  if (user.systemRole === "AGENCY") {
    return <AgencyProfileGateway session={session} />;
  }

  return <CreatorProfileGateway session={session} user={user} username={username} viewOnly={viewOnly} />;
}
