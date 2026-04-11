import type { Metadata } from "next";
import { CreatorProfileGateway } from "@/features/profile-new/components/creator-profile-gateway";

export const metadata: Metadata = {
  title: "Creator Profile | Tierloom",
  description: "Identity, proof, and readiness for a Tierloom Creator.",
};

export default function ProfileNewRoute() {
  return <CreatorProfileGateway />;
}
