import { DiscoverPage } from "@/features/discover/components/discover-page";
import { ApiError, fetchCurrentUser } from "@/features/auth/api";
import { getSessionSafe, refreshSessionSafe } from "@/lib/session";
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

async function loadDiscoverRouteUser(accessToken: string) {
  return fetchCurrentUser(accessToken);
}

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
  let session = await getSessionSafe();

  if (!postId.trim()) {
    notFound();
  }

  if (!session?.accessToken) {
    redirect(expiredSessionLoginHref);
  }

  let user;

  try {
    user = await loadDiscoverRouteUser(session.accessToken);
  } catch (error) {
    if (!(error instanceof ApiError) || error.statusCode !== 401) {
      throw error;
    }

    session = await refreshSessionSafe();

    if (!session?.accessToken) {
      redirect(expiredSessionLoginHref);
    }

    try {
      user = await loadDiscoverRouteUser(session.accessToken);
    } catch (retryError) {
      if (retryError instanceof ApiError && retryError.statusCode === 401) {
        redirect(expiredSessionLoginHref);
      }

      throw retryError;
    }
  }

  return <DiscoverPage user={user} singlePostId={postId} />;
}
