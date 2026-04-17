import { DiscoverPage } from "@/features/discover/components/discover-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Discover | Tierloom",
  description:
    "Mixed-role discovery feed for creators, brands, and agencies to post proof, momentum, research, and collaboration signals on Tierloom.",
};

export default function DiscoverRoute() {
  return <DiscoverPage />;
}
