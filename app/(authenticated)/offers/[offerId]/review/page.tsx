import type { Metadata } from "next";
import { ReviewPage } from "@/features/offers/components/review-page";

export const metadata: Metadata = {
  title: "Review Deliverable | Tierloom",
  description: "Review the creator's deliverable and approve, request revision, or raise a dispute.",
};

export default function ReviewRoute({
  params,
}: {
  params: { offerId: string };
}) {
  return <ReviewPage offerId={params.offerId} />;
}
