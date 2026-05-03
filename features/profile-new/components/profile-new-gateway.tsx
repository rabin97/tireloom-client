"use client";

import type { AuthSession, CurrentUser } from "@/features/auth/types";

import { AgencyProfileGateway } from "./agency-profile-gateway";
import { BrandProfileGateway } from "./brand-profile-gateway";
import { CreatorProfileGateway } from "./creator-profile-gateway";

type ProfileNewGatewayProps = {
  session: AuthSession;
  user: CurrentUser;
  username?: string;
  viewOnly?: boolean;
};

export function ProfileNewGateway({ session, user, username, viewOnly = false }: ProfileNewGatewayProps) {
  if (viewOnly) {
    return <CreatorProfileGateway session={session} user={user} username={username} viewOnly />;
  }

  if (user.systemRole === "BRAND") {
    return <BrandProfileGateway session={session} />;
  }

  if (user.systemRole === "AGENCY") {
    return <AgencyProfileGateway session={session} />;
  }

  return <CreatorProfileGateway session={session} user={user} username={username} viewOnly={viewOnly} />;
}
