import type { Metadata } from "next";

import { SearchPage } from "@/features/search/components/search-page";

export const metadata: Metadata = {
  title: "Search | Tierloom",
  description: "Search posts, creators, campaigns, and brands on Tierloom.",
};

export default function SearchRoute() {
  return <SearchPage />;
}
