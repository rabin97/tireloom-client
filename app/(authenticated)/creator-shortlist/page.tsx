import type { Metadata } from "next";

import { CreatorShortlistPage } from "@/features/creator-shortlist/components/creator-shortlist-page";

export const metadata: Metadata = {
  title: "Creator Shortlist | Tierloom",
  description:
    "Review shortlisted creators, fit signals, notes, rates, and campaign readiness on Tierloom.",
};

export default function CreatorShortlistRoute() {
  return <CreatorShortlistPage />;
}
