import { DiscoverPage } from "@/features/discover/components/discover-page";
import { GetSession } from "@/lib/session";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

const expiredSessionLoginHref = "/login?session=expired";

type DiscoverPostRouteProps = {
  params: Promise<{
    slug: string;
  }>;
};

export const metadata: Metadata = {
  title: "Discover post | Tierloom",
  description: "A focused Discover post view for authenticated Tierloom members.",
};

function decodePostSlug(slug: string) {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export default async function DiscoverPostRoute({ params }: DiscoverPostRouteProps) {
  const { slug } = await params;
  const postId = decodePostSlug(slug);
  const session = await GetSession();

  if (!postId.trim()) {
    notFound();
  }

  if (!session?.accessToken) {
    redirect(expiredSessionLoginHref);
  }

  return <DiscoverPage singlePostId={postId} />;
}
