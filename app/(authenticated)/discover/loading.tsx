import { DiscoverStatePage } from "@/features/discover/components/discover-page";

export default function Loading() {
  return (
    <DiscoverStatePage
      eyebrow="Discovery network"
      title="Opening Discover..."
      description="We are loading the creator-first discovery feed and getting the page ready."
      actions={null}
    />
  );
}
