import { DiscoverPage } from "@/features/discover/components/discover-page";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Discover | Tierloom",
  description:
    "Creator-first discovery feed for UGC, videos, image work, and text insight on Tierloom.",
};

type DiscoverRouteProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function firstSearchParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function DiscoverRoute({ searchParams }: DiscoverRouteProps) {
  const current = await resolveCurrentUserSession();
  console.log("🚀 ~ DiscoverRoute ~ current:", current)
  const params = searchParams ? await searchParams : {};
  const creatorHandle = firstSearchParam(params.creator ?? params.actor ?? params.handle);

  if (!current) redirect("/login");

  return <DiscoverPage user={current.user} creatorHandle={creatorHandle} />;
}
