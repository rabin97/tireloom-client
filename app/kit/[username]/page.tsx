import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { USERNAME_REGEX } from "@/features/auth/constants";
import { PublicCreatorMediaKitPage } from "@/features/profile/components/public-creator-media-kit-page";
import { GetSession } from "@/lib/session";

type CreatorMediaKitRouteProps = {
  params: Promise<{
    username: string;
  }>;
};

function formatDisplayName(username: string) {
  return username
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export async function generateMetadata({
  params,
}: CreatorMediaKitRouteProps): Promise<Metadata> {
  const { username } = await params;

  return {
    title: `${formatDisplayName(username)} Media Kit | Tierloom`,
    description:
      "Public-facing creator media kit with audience context, proof of work, rate card framing, and collaboration signals on Tierloom.",
  };
}

export default async function CreatorMediaKitRoute({
  params,
}: CreatorMediaKitRouteProps) {
  const { username } = await params;
  const normalizedUsername = username.toLowerCase();

  if (!USERNAME_REGEX.test(normalizedUsername)) {
    notFound();
  }

  const session = await GetSession();
  const clientSession = session
    ? {
        user: session.user,
        onboardingCompleted: session.onboardingCompleted,
      }
    : null;

  return (
    <PublicCreatorMediaKitPage
      username={normalizedUsername}
      initialSession={clientSession}
    />
  );
}
