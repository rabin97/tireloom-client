import { DiscoverPage } from "@/features/discover/components/discover-page";
import { getSessionSafe } from "@/lib/session";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Discover | Tierloom",
  description:
    "Creator-first discovery feed for UGC, videos, image work, and text insight on Tierloom.",
};

export default async function DiscoverRoute() {
  const session = await getSessionSafe();

  return <DiscoverPage user={session!.user} />;
}
