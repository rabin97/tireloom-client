import { DiscoverPage } from "@/features/discover/components/discover-page";
import { ApiError, fetchCurrentUser } from "@/features/auth/api";
import { getSessionSafe, refreshSessionSafe } from "@/lib/session";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

const expiredSessionLoginHref = "/login?session=expired";

export const metadata: Metadata = {
  title: "Discover | Tierloom",
  description:
    "Creator-first discovery feed for UGC, videos, image work, and text insight on Tierloom.",
};

async function loadDiscoverRouteUser(accessToken: string) {
  return fetchCurrentUser(accessToken);
}

export default async function DiscoverRoute() {
  let session = await getSessionSafe();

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

  return (
    <DiscoverPage user={user} />
  );
}
