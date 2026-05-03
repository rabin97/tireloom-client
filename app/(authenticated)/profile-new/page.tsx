import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { resolveCurrentUserSession } from "@/features/auth/client-session";
import { ProfileNewGateway } from "@/features/profile-new/components/profile-new-gateway";

export const metadata: Metadata = {
  title: "Profile | Tierloom",
  description: "Identity, proof, and readiness for Tierloom creators, brands, and agencies.",
};

export default async function ProfileNewRoute() {
  const current = await resolveCurrentUserSession();

  if (!current) {
    redirect("/login");
  }

  return <ProfileNewGateway session={current.session} user={current.user} />;
}
