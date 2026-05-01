import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { WORKSPACE_SLUG_REGEX } from "@/features/auth/constants";
import { WorkspaceBrandDetailPage } from "@/features/workspace/components/workspace-brand-detail-page";

type WorkspaceBrandRouteProps = {
  params: Promise<{
    slug: string;
    brandId: string;
  }>;
};

function formatTitle(value: string) {
  return value
    .split(/[-_]/)
    .filter(Boolean)
    .slice(0, 4)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export async function generateMetadata({
  params,
}: WorkspaceBrandRouteProps): Promise<Metadata> {
  const { slug, brandId } = await params;
  const normalizedSlug = slug.toLowerCase();

  return {
    title: `${formatTitle(brandId)} | ${formatTitle(normalizedSlug)} | Tierloom`,
    description:
      "Agency-managed brand detail surface for campaign context, targeting, access, and workspace operations on Tierloom.",
  };
}

export default async function WorkspaceBrandRoute({
  params,
}: WorkspaceBrandRouteProps) {
  const { slug, brandId } = await params;
  const normalizedSlug = slug.toLowerCase();
  const normalizedBrandId = decodeURIComponent(brandId);

  if (
    !WORKSPACE_SLUG_REGEX.test(normalizedSlug) ||
    normalizedBrandId.trim().length === 0 ||
    normalizedBrandId.length > 180
  ) {
    notFound();
  }

  return (
    <WorkspaceBrandDetailPage
      slug={normalizedSlug}
      brandId={normalizedBrandId}
    />
  );
}
