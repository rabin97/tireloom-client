import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { USERNAME_REGEX } from "@/features/auth/constants";
import { PublicCreatorProfilePage } from "@/features/profile/components/public-creator-profile-page";

type CreatorPublicProfilePageProps = {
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
}: CreatorPublicProfilePageProps): Promise<Metadata> {
  const { username } = await params;

  return {
    title: `${formatDisplayName(username)} | Creator Identity | Tierloom`,
    description:
      "Public creator identity page for trust signals, proof blocks, niches, formats, and collaboration readiness on Tierloom.",
  };
}

export default async function CreatorPublicProfilePage({
  params,
}: CreatorPublicProfilePageProps) {
  const { username } = await params;
  const normalizedUsername = username.toLowerCase();

  if (!USERNAME_REGEX.test(normalizedUsername)) {
    notFound();
  }

  return <PublicCreatorProfilePage username={normalizedUsername} />;
}
