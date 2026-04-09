import { DiscoverPage } from "@/features/discover/components/discover-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Discover | Fosstar",
  description:
    "Authenticated campaign command center for creators, brands, and agencies on Fosstar.",
};

export default function DiscoverRoute() {
  return <DiscoverPage />;
}
