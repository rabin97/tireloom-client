import type { Metadata } from "next";
import { ReviewPage } from "@/features/offers/components/review-page";

export const metadata: Metadata = {
  title: "Review Deliverable | Tierloom",
  description: "Review the creator's deliverable and approve, request revision, or raise a dispute.",
};

type ReviewRouteProps = {
  params: Promise<{ offerId: string }>;
};

export default async function ReviewRoute({ params }: ReviewRouteProps) {
  const { offerId } = await params;

  return <ReviewPage offerId={offerId} />;
}
