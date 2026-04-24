import { DiscoverPage } from "@/features/discover/components/discover-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Discover | Tierloom",
  description:
    "Creator-first discovery feed for UGC, videos, image work, and text insight on Tierloom.",
};

export default function DiscoverRoute() {
  return <DiscoverPage />;
}
