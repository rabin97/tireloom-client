import type { Metadata } from "next";
import { OfferDetailPage } from "@/features/offers/components/offer-detail-page";

export const metadata: Metadata = {
  title: "Offer | Tierloom",
  description: "View and manage your offer — negotiate terms, consent, and track status.",
};

export default function OfferDetailRoute({
  params,
}: {
  params: { offerId: string };
}) {
  return <OfferDetailPage offerId={params.offerId} />;
}
