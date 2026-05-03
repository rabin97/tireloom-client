import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { ApiError } from "@/features/auth/api";
import { resolveCurrentUserSessionSafe } from "@/features/auth/client-session";
import { getSessionSafe } from "@/lib/session";
import { getUnifiedProfile, getUnifiedProfileSummary, type ProfileViewQuery } from "@/features/profile-unified/api";
import { ProfileStatePage, UnifiedProfilePage } from "@/features/profile-unified/components";
import { resolveProfilePermissions } from "@/features/profile-unified/permissions";
import { buildSummaryMetadata, buildUnifiedProfileViewModel } from "@/features/profile-unified/view-model";
import { normalizeProfileHandle } from "@/features/profile/profile-routing";

type UnifiedProfileRouteProps = {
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

async function readRouteQuery(searchParams?: UnifiedProfileRouteProps["searchParams"]): Promise<ProfileViewQuery> {
  const resolved = searchParams ? await searchParams : {};

  return {
    utm_source: firstSearchParam(resolved.utm_source),
    utm_medium: firstSearchParam(resolved.utm_medium),
    utm_campaign: firstSearchParam(resolved.utm_campaign),
    utm_content: firstSearchParam(resolved.utm_content),
    postId: firstSearchParam(resolved.postId),
  };
}

function fallbackMetadata(username: string): Metadata {
  const displayName =
    username
      .split(/[-_.]/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ") || username;

  return {
    title: `${displayName} | Tierloom Profile`,
    description: "View this creator, brand, or agency profile on Tierloom.",
  };
}

export async function generateMetadata({ params }: UnifiedProfileRouteProps): Promise<Metadata> {
  const { username } = await params;
  const normalizedUsername = normalizeProfileHandle(username);

  if (!normalizedUsername) {
    return fallbackMetadata("Profile");
  }

  const session = await getSessionSafe();

  if (!session?.accessToken) {
    return fallbackMetadata(normalizedUsername);
  }

  try {
    const summary = await getUnifiedProfileSummary(session.accessToken, normalizedUsername);
    const metadata = buildSummaryMetadata(summary);

    return {
      title: metadata.title,
      description: metadata.description,
      openGraph: {
        title: metadata.title,
        description: metadata.description,
        images: metadata.imageUrl ? [{ url: metadata.imageUrl }] : undefined,
        type: "profile",
      },
      twitter: {
        card: metadata.imageUrl ? "summary_large_image" : "summary",
        title: metadata.title,
        description: metadata.description,
        images: metadata.imageUrl ? [metadata.imageUrl] : undefined,
      },
    };
  } catch {
    return fallbackMetadata(normalizedUsername);
  }
}

export default async function UnifiedProfileRedirectRoute({ params }: UnifiedProfileRouteProps) {
  const { username } = await params;
  const normalizedUsername = normalizeProfileHandle(username);

  if (!normalizedUsername) {
    notFound();
  }

  redirect(`/profile-new/${encodeURIComponent(normalizedUsername)}`);
}

export async function UnifiedProfileLegacyRoute({ params, searchParams }: UnifiedProfileRouteProps) {
  const { username } = await params;
  const normalizedUsername = normalizeProfileHandle(username);

  if (!normalizedUsername) {
    notFound();
  }

  const current = await resolveCurrentUserSessionSafe();

  if (!current) {
    redirect(`/login?next=${encodeURIComponent(`/profile-new/${normalizedUsername}`)}`);
  }

  let profile;

  try {
    profile = await getUnifiedProfile(
      current.session.accessToken,
      normalizedUsername,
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

  if (!profile.profile) {
    notFound();
  }

  const permissions = resolveProfilePermissions(current.user, profile);
  const viewModel = buildUnifiedProfileViewModel(profile, permissions);

  return <UnifiedProfilePage profile={viewModel} />;
}
