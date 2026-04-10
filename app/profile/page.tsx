import type { Metadata } from "next";

import { ProfileStudioGateway } from "@/features/profile/components/profile-studio-gateway";

export const metadata: Metadata = {
  title: "Profile Studio | Tierloom",
  description:
    "Authenticated creator, brand, and agency profile workspace for shaping identity, targeting, services, and operating context on Tierloom.",
};

export default function ProfileStudioRoute() {
  return <ProfileStudioGateway />;
}
