import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { ApiError } from "@/features/auth/api";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import { ProfileNewGateway } from "@/features/profile-new/components/profile-new-gateway";
import {
  getUnifiedProfile,
  type ProfileViewQuery,
} from "@/features/profile-unified/api";
import { ProfileStatePage } from "@/features/profile-unified/components";
import { normalizeProfileHandle } from "@/features/profile/profile-routing";

export const metadata: Metadata = {
  title: "Profile | Tierloom",
  description: "Identity, proof, and readiness for Tierloom creators, brands, and agencies.",
};

type ProfileNewUsernameRouteProps = {
  params: Promise<{
    username: string;
  }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function firstSearchParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

async function readRouteQuery(
  searchParams?: ProfileNewUsernameRouteProps["searchParams"],
): Promise<ProfileViewQuery> {
  const resolved = searchParams ? await searchParams : {};

  return {
    utm_source: firstSearchParam(resolved.utm_source),
    utm_medium: firstSearchParam(resolved.utm_medium),
    utm_campaign: firstSearchParam(resolved.utm_campaign),
    utm_content: firstSearchParam(resolved.utm_content),
    postId: firstSearchParam(resolved.postId),
  };
}

export default async function ProfileNewUsernameRoute({
  params,
  searchParams,
}: ProfileNewUsernameRouteProps) {
  const [{ username }, current] = await Promise.all([
    params,
    resolveCurrentUserSession(),
  ]);
  const profileUsername = normalizeProfileHandle(username);

  if (!profileUsername) {
    notFound();
  }

  if (!current) {
    redirect(`/login?next=${encodeURIComponent(`/profile-new/${profileUsername}`)}`);
  }

  const viewOnly =
    normalizeProfileHandle(current.user.username) !== profileUsername;
  let viewedProfile: Awaited<ReturnType<typeof getUnifiedProfile>> | undefined;

  if (viewOnly) {
    try {
      viewedProfile = await getUnifiedProfile(
        current.session.accessToken,
        profileUsername,
        await readRouteQuery(searchParams),
      );
    } catch (error) {
      if (error instanceof ApiError && error.statusCode === 404) {
        notFound();
      }

      if (error instanceof ApiError && error.statusCode === 403) {
        return (
          <ProfileStatePage
            title="This profile is not available."
            description="The account may be private, blocked, suspended, or unavailable from your current session."
          />
        );
      }

      throw error;
    }
  }

  if (viewOnly && viewedProfile?.profileType !== "CREATOR") {
    return (
      <ProfileStatePage
        title="This profile is not available here yet."
        description="This page currently supports public creator profiles."
      />
    );
  }

  return (
    <ProfileNewGateway
      session={current.session}
      user={current.user}
      username={profileUsername}
      viewOnly={viewOnly}
      viewedProfile={viewedProfile}
    />
  );
}
