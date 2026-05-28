import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { GetSession } from "@/lib/session";
import { HashtagExplorerPage } from "@/features/hashtags/components/hashtag-explorer-page";

export const metadata: Metadata = {
  title: "Trending Hashtags | Tierloom",
  description: "Explore trending topics and hashtags across the Tierloom creator community.",
};

export default async function HashtagIndexRoute() {
  const session = await GetSession();
  if (!session) redirect("/login");

  return <HashtagExplorerPage />;
}
