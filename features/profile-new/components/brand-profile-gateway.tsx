"use client";

import type { SessionPayload } from "@/lib/session-verify";
import type { ProfileApiResponse } from "@/features/profile-unified/types";

import { BrandProfileShowcase } from "./brand-profile-showcase";

type BrandProfileGatewayProps = {
  session: SessionPayload;
  /** When true the viewer is not the owner — edit controls are hidden */
  viewOnly?: boolean;
  /** Brand profile ID used to fetch public data when viewOnly is true */
  brandId?: string;
  username?: string;
  viewedProfile?: ProfileApiResponse;
};

export function BrandProfileGateway({
  session,
  viewOnly = false,
  brandId,
  username,
  viewedProfile,
}: BrandProfileGatewayProps) {
  void session;

  return (
    <BrandProfileShowcase
      isOwner={!viewOnly}
      brandId={brandId}
      username={username}
      viewedProfile={viewedProfile}
    />
  );
}
