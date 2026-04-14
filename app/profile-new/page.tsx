import type { Metadata } from "next";
import { ProfileNewGateway } from "@/features/profile-new/components/profile-new-gateway";

export const metadata: Metadata = {
  title: "Profile | Tierloom",
  description: "Identity, proof, and readiness for Tierloom creators, brands, and agencies.",
};

export default function ProfileNewRoute() {
  return <ProfileNewGateway />;
}
