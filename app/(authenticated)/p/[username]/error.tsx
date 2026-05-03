"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { ProfileStatePage } from "@/features/profile-unified/components";

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ProfileStatePage
      title="We could not open this profile."
      description="The profile request did not finish cleanly. Please try again."
      actionHref="/discover"
      actionLabel="Back to Discover"
    >
      <Button onClick={() => unstable_retry()}>Try again</Button>
    </ProfileStatePage>
  );
}
