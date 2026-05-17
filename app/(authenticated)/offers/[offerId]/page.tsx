import type { Metadata } from "next";
import { OfferDetailPage } from "@/features/offers/components/offer-detail-page";
import { GetSession } from "@/lib/session";

type OfferDetailRouteProps = {
  params: Promise<{
    offerId: string;
  }>;
};

export const metadata: Metadata = {
  title: "Offer | Tierloom",
  description: "View and manage your offer — negotiate terms, consent, and track status.",
};

export default async function OfferDetailRoute({
  params,
}: OfferDetailRouteProps) {
  const [{ offerId }, session] = await Promise.all([params, GetSession()]);

  return <OfferDetailPage offerId={offerId} myId={session?.user.id ?? ""} />;
}
