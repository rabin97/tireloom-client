import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CampaignsPage } from "@/features/campaigns/components/campaigns-page";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import { getProductHomeHref } from "@/features/auth/utils";

export const metadata: Metadata = {
  title: "Campaigns | Tierloom",
  description:
    "Authenticated campaign command center for creators, brands, and agencies on Tierloom.",
};

export default async function CampaignsRoute() {
  const current = await resolveCurrentUserSession();

  if (!current) redirect("/login");
  if (current.user.systemRole !== "CREATOR") redirect(getProductHomeHref());

  return <CampaignsPage />;
}
