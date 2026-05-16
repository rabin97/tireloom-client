import type { Metadata } from "next";

import { PremiumUpgradePage } from "@/features/subscription/components/premium-upgrade-page";
import { GetSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Upgrade to Premium | Tierloom",
  description: "Start or manage your auto-renewing Tierloom Premium subscription.",
};

export default async function SubscriptionUpgradeRoute() {
  const session = await GetSession();

  return (
    <PremiumUpgradePage
      role={session?.user.systemRole}
      billingProfile={{
        name: [session?.user.firstName, session?.user.lastName].filter(Boolean).join(" "),
        email: session?.user.email ?? "",
      }}
    />
  );
}
