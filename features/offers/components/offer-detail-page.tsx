"use client";

import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

import { useGetOfferQuery } from "@/redux/features/offers/offerApi";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import { useEffect, useState } from "react";
import type { CurrentUser } from "@/features/auth/types";
import { OfferCard } from "./offer-card";
import { NegotiationThread } from "./negotiation-thread";
import { StatusTimeline } from "./status-timeline";

interface OfferDetailPageProps {
  offerId: string;
}

export function OfferDetailPage({ offerId }: OfferDetailPageProps) {
  const { data: offer, isLoading, isError } = useGetOfferQuery(offerId);
  const [user, setUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    resolveCurrentUserSession().then((session) => {
      if (session) setUser(session.user);
    });
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (isError || !offer) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <p className="text-base font-semibold text-slate-700 dark:text-white">Offer not found</p>
        <p className="mt-1 text-sm text-slate-400">
          You may not have access to this offer, or it no longer exists.
        </p>
        <Link
          href="/workspace"
          className="mt-4 inline-flex items-center gap-1 text-sm text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to workspace
        </Link>
      </div>
    );
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto w-full max-w-5xl px-4 py-8 lg:px-6">
        {/* Back link */}
        <Link
          href="/workspace"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          All offers
        </Link>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_280px]">
          {/* Main column */}
          <div className="flex flex-col gap-6">
            {/* Offer card */}
            <OfferCard offer={offer} myId={user?.id ?? ""} />

            {/* Negotiation thread — show for all negotiation-phase statuses */}
            {(["SENT", "NEGOTIATING", "ARCHIVED_STALEMATE"].includes(offer.status) ||
              (offer.discussions && offer.discussions.length > 0)) && (
              <NegotiationThread offer={offer} myId={user?.id ?? ""} />
            )}
          </div>

          {/* Sidebar */}
          <aside className="flex flex-col gap-4">
            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <StatusTimeline offerId={offerId} />
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
