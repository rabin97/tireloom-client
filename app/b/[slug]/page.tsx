import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { WORKSPACE_SLUG_REGEX } from "@/features/auth/constants";
import { PublicBrandProfilePage } from "@/features/profile/components/public-brand-profile-page";

type BrandPublicProfilePageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function formatDisplayName(slug: string) {
  return slug
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export async function generateMetadata({
  params,
}: BrandPublicProfilePageProps): Promise<Metadata> {
  const { slug } = await params;

  return {
    title: `${formatDisplayName(slug)} | Brand Identity | Tierloom`,
    description:
      "Public brand identity page — campaign history, creator targeting signals, social presence, and commercial context on Tierloom.",
  };
}

export default async function BrandPublicProfilePage({
  params,
}: BrandPublicProfilePageProps) {
  const { slug } = await params;
  const normalizedSlug = slug.toLowerCase();

  if (!WORKSPACE_SLUG_REGEX.test(normalizedSlug)) {
    notFound();
  }

  return <PublicBrandProfilePage slug={normalizedSlug} />;
}
