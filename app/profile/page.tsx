import type { Metadata } from "next";

import { CreatorProfileStudioPage } from "@/features/profile/components/creator-profile-studio-page";

export const metadata: Metadata = {
  title: "Creator Profile Studio | Fosstar",
  description:
    "Authenticated creator profile workspace for updating identity, commercial context, and curated proof on Fosstar.",
};

export default function CreatorProfileStudioRoute() {
  return <CreatorProfileStudioPage />;
}
