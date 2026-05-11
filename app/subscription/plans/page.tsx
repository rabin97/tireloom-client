import type { Metadata } from "next";

import { PremiumPlansPage } from "@/features/subscription/components/premium-plans-page";

export const metadata: Metadata = {
  title: "Premium Plans | Tierloom",
  description:
    "Explore Tierloom Premium benefits for creators, brands, and agencies.",
};

export default function SubscriptionPlansRoute() {
  return <PremiumPlansPage />;
}
