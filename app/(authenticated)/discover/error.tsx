"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { getProductHomeHref } from "@/features/auth/utils";
import { DiscoverStatePage } from "@/features/discover/components/discover-page";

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
    <DiscoverStatePage
      eyebrow="Discovery network"
      title="We could not open Discover."
      description="The feed did not finish loading. Please try again, or head back to Pulse."
      actions={
        <>
          <Button
            className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
            onClick={() => unstable_retry()}
          >
            Try again
          </Button>
          <Button
            asChild
            variant="ghost"
            className="rounded-full border border-slate-200/70 bg-white/80 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
          >
            <Link href={getProductHomeHref()}>Go to Pulse</Link>
          </Button>
        </>
      }
    />
  );
}
