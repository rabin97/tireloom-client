import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { GetSession } from "@/lib/session";
import { HashtagFeedPage } from "@/features/hashtags/components/hashtag-feed-page";
import { normalizeHashtag, isValidHashtag } from "@/features/hashtags/utils";

type HashtagRouteProps = {
  params: Promise<{ tag: string }>;
};

export async function generateMetadata({ params }: HashtagRouteProps): Promise<Metadata> {
  const { tag } = await params;
  const normalized = normalizeHashtag(decodeURIComponent(tag));

  if (!isValidHashtag(normalized)) {
    return { title: "Hashtag | Tierloom" };
  }

  return {
    title: `#${normalized} | Tierloom`,
    description: `Browse creator posts, reels, and insights tagged with #${normalized} on Tierloom.`,
    openGraph: {
      title: `#${normalized} on Tierloom`,
      description: `Explore everything creators are posting under #${normalized}.`,
      type: "website",
    },
    twitter: {
      card: "summary",
      title: `#${normalized} on Tierloom`,
      description: `Explore creator posts tagged #${normalized}.`,
    },
  };
}

export default async function HashtagRoute({ params }: HashtagRouteProps) {
  const session = await GetSession();
  if (!session) redirect("/login");

  const { tag } = await params;
  const normalized = normalizeHashtag(decodeURIComponent(tag));

  if (!isValidHashtag(normalized)) notFound();

  return <HashtagFeedPage tag={normalized} />;
}
