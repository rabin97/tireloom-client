import type { Metadata } from "next";
import { DisputeDetailPage } from "@/features/offers/components/dispute-detail-page";

export const metadata: Metadata = {
  title: "Dispute | Tierloom Admin",
  description: "Review and resolve a creator-brand dispute.",
};

export default function DisputeDetailRoute({
  params,
}: {
  params: { disputeId: string };
}) {
  return <DisputeDetailPage disputeId={params.disputeId} />;
}
