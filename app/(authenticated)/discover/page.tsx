import { DiscoverPage } from "@/features/discover/components/discover-page";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Discover | Tierloom",
  description:
    "Creator-first discovery feed for UGC, videos, image work, and text insight on Tierloom.",
};

export default async function DiscoverRoute() {
  const current = await resolveCurrentUserSession();

  if (!current) redirect("/login");

  return <DiscoverPage user={current.user} />;
}
