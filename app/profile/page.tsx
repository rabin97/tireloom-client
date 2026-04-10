import type { Metadata } from "next";

import { ProfileStudioGateway } from "@/features/profile/components/profile-studio-gateway";

export const metadata: Metadata = {
  title: "Profile Studio | Fosstar",
  description:
    "Authenticated creator, brand, and agency profile workspace for shaping identity, targeting, services, and operating context on Fosstar.",
};

export default function ProfileStudioRoute() {
  return <ProfileStudioGateway />;
}
