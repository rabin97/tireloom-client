"use client";

import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useGetOfferQuery, useGetDeliverablesQuery } from "@/redux/features/offers/offerApi";
import { ReviewPanel } from "./review-panel";
import { StatusTimeline } from "./status-timeline";

interface ReviewPageProps {
  offerId: string;
}

export function ReviewPage({ offerId }: ReviewPageProps) {
  const { data: offer, isLoading: offerLoading } = useGetOfferQuery(offerId);
  const { data: deliverables, isLoading: deliLoading } = useGetDeliverablesQuery(offerId);
  const router = useRouter();

  const isLoading = offerLoading || deliLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!offer) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <p className="text-sm text-slate-500">Offer not found.</p>
        <Link href="/workspace" className="mt-3 inline-flex items-center gap-1 text-sm text-blue-600 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </Link>
      </div>
    );
  }

  const validReviewStatuses = ["UNDER_REVIEW", "REVISION_REQUESTED", "DISPUTED", "COMPLETED"];
  if (!validReviewStatuses.includes(offer.status)) {
    router.replace(`/offers/${offerId}`);
    return null;
  }

  // Latest deliverable
  const latestDeliverable = deliverables
    ?.slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

  if (!latestDeliverable) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <p className="text-sm text-slate-500">No deliverable to review yet.</p>
        <Link href={`/offers/${offerId}`} className="mt-3 inline-flex items-center gap-1 text-sm text-blue-600 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to offer
        </Link>
      </div>
    );
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto w-full max-w-4xl px-4 py-8 lg:px-6">
        <Link
          href={`/offers/${offerId}`}
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to offer
        </Link>

        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Review Deliverable</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{offer.description}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_260px]">
          <ReviewPanel offer={offer} deliverable={latestDeliverable} />
          <aside>
            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <StatusTimeline offerId={offerId} />
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
