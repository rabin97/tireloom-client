import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { ApiError } from "@/features/auth/api";
import { PublicDiscoverPostPage } from "@/features/discover/components/public-discover-post-page";
import type { DiscoverPost } from "@/features/discover/data";
import { fetchPublicDiscoverPost } from "@/features/discover/feed";
import {
  buildDiscoverPostPath,
  getDiscoverPostRouteKey,
} from "@/features/discover/share";
import { GetSession } from "@/lib/session";

type PublicPostRouteProps = {
  params: Promise<{
    slug: string;
  }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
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

function buildCanonicalPostUrl(post: DiscoverPost) {
  return new URL(
    buildDiscoverPostPath(getDiscoverPostRouteKey(post)),
    APP_ORIGIN,
  ).toString();
}

function buildSearchQuery(searchParams: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(searchParams)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== undefined) {
          params.append(key, item);
        }
      }
      continue;
    }

    if (value !== undefined) {
      params.set(key, value);
    }
  }

  const query = params.toString();
  return query ? `?${query}` : "";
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
    const canonicalUrl = buildCanonicalPostUrl(post);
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

export default async function PublicPostRoute({
  params,
  searchParams,
}: PublicPostRouteProps) {
  const { slug } = await params;
  const query = searchParams ? buildSearchQuery(await searchParams) : "";
  const postId = decodePostSlug(slug);
  let post: DiscoverPost;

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

  const session = await GetSession();

  if (session?.accessToken) {
    redirect(
      `/discover/${encodeURIComponent(getDiscoverPostRouteKey(post))}${query}`,
    );
  }

  return (
    <PublicDiscoverPostPage
      post={post}
      canonicalUrl={buildCanonicalPostUrl(post)}
    />
  );
}
