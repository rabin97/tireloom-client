import type { Metadata } from "next";

import { PremiumSuccessPage } from "@/features/subscription/components/premium-success-page";

export const metadata: Metadata = {
  title: "Premium Status | Tierloom",
  description: "Confirm your Tierloom Premium subscription activation.",
};

export default function SubscriptionSuccessRoute() {
  return <PremiumSuccessPage />;
}
