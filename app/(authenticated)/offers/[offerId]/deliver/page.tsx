import type { Metadata } from "next";
import { DeliverPage } from "@/features/offers/components/deliver-page";

export const metadata: Metadata = {
  title: "Submit Deliverable | Tierloom",
  description: "Submit your deliverable for brand review.",
};

export default function DeliverRoute({
  params,
}: {
  params: { offerId: string };
}) {
  return <DeliverPage offerId={params.offerId} />;
}
