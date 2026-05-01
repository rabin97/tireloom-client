import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ApiError } from "@/features/auth/api";
import { PublicDiscoverPostPage } from "@/features/discover/components/public-discover-post-page";
import type { DiscoverPost } from "@/features/discover/data";
import { fetchPublicDiscoverPost } from "@/features/discover/feed";
import { buildDiscoverPostPath } from "@/features/discover/share";
import { getSessionSafe } from "@/lib/session";

type PublicPostRouteProps = {
  params: Promise<{
    slug: string;
  }>;
};

const APP_ORIGIN = (
  process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

function decodePostSlug(slug: string) {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

function buildCanonicalPostUrl(postId: string) {
  return new URL(buildDiscoverPostPath(postId), APP_ORIGIN).toString();
}

function buildDescription(post: DiscoverPost) {
  const body = post.body.trim();

  if (!body) {
    return `${post.actorName} shared a Discover post on Tierloom.`;
  }

  return body.length > 155 ? `${body.slice(0, 152).trimEnd()}...` : body;
}

function resolveShareImage(post: DiscoverPost) {
  const image =
    post.previewImageUrl ||
    (post.mediaKind === "photo" ? post.mediaUrl || post.mediaImages?.[0] : undefined);

  if (!image) {
    return undefined;
  }

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  try {
    return new URL(image, APP_ORIGIN).toString();
  } catch {
    return undefined;
  }
}

export async function generateMetadata({
  params,
}: PublicPostRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const postId = decodePostSlug(slug);

  try {
    const post = await fetchPublicDiscoverPost(postId);
    const title = `${post.title} | Tierloom`;
    const description = buildDescription(post);
    const canonicalUrl = buildCanonicalPostUrl(post.id);
    const image = resolveShareImage(post);

    return {
      title,
      description,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title,
        description,
        type: "article",
        url: canonicalUrl,
        siteName: "Tierloom",
        images: image ? [{ url: image }] : undefined,
      },
      twitter: {
        card: image ? "summary_large_image" : "summary",
        title,
        description,
        images: image ? [image] : undefined,
      },
    };
  } catch {
    return {
      title: "Discover post | Tierloom",
      description: "A shared Discover post on Tierloom.",
    };
  }
}

export default async function PublicPostRoute({ params }: PublicPostRouteProps) {
  const { slug } = await params;
  const postId = decodePostSlug(slug);
  let post: DiscoverPost;
  const session = await getSessionSafe();

  if (!postId.trim()) {
    notFound();
  }

  try {
    post = await fetchPublicDiscoverPost(postId);
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 404) {
      notFound();
    }

    throw error;
  }

  return (
    <PublicDiscoverPostPage
      post={post}
      canonicalUrl={buildCanonicalPostUrl(post.id)}
      shareAccessToken={session?.accessToken}
    />
  );
}
