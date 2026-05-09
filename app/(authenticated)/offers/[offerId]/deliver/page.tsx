import type { Metadata } from "next";
import { DeliverPage } from "@/features/offers/components/deliver-page";

export const metadata: Metadata = {
  title: "Submit Deliverable | Tierloom",
  description: "Submit your deliverable for brand review.",
};

type DeliverRouteProps = {
  params: Promise<{ offerId: string }>;
};

export default async function DeliverRoute({ params }: DeliverRouteProps) {
  const { offerId } = await params;

  return <DeliverPage offerId={offerId} />;
}
