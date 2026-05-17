"use client";

import { Clock, ExternalLink, AlertCircle, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  useAcceptOfferMutation,
  useConsentToOfferMutation,
  useRequestMutualCancelMutation,
  useAcceptMutualCancelMutation,
  useRejectMutualCancelMutation,
} from "@/redux/features/offers/offerApi";
import type { OfferRecord } from "@/redux/features/offers/offerTypes";
import {
  OFFER_STATUS_LABELS,
  OFFER_STATUS_COLORS,
  formatCurrency,
  formatDate,
  deadlineCountdown,
  daysRemaining,
  getMyRole,
  canAccept,
  canCounter,
  canConsent,
  canPay,
  canSubmitDeliverable,
  canReview,
  canRequestMutualCancel,
  canRespondToMutualCancel,
} from "../data";
import { ConsentModal } from "./consent-modal";
import { PaymentModal } from "./payment-modal";

interface OfferCardProps {
  offer: OfferRecord;
  myId: string;
  onNegotiateClick?: () => void;
}

export function OfferCard({ offer, myId, onNegotiateClick }: OfferCardProps) {
  const myRole = getMyRole(offer, myId);
  const [consentOpen, setConsentOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const [acceptOffer, { isLoading: accepting }] = useAcceptOfferMutation();
  const [consentToOffer] = useConsentToOfferMutation();
  const [requestMutualCancel, { isLoading: requestingCancel }] = useRequestMutualCancelMutation();
  const [acceptMutualCancel, { isLoading: acceptingCancel }] = useAcceptMutualCancelMutation();
  const [rejectMutualCancel, { isLoading: rejectingCancel }] = useRejectMutualCancelMutation();

  const displayAmount = offer.finalAmount ?? offer.initialAmount;
  const deadlineDays = daysRemaining(offer.deliveryDeadline);
  const reviewDays = daysRemaining(offer.reviewDeadline);
  const isUrgent = (deadlineDays !== null && deadlineDays <= 3) || (reviewDays !== null && reviewDays <= 2);

  const isTerminal = ["COMPLETED", "REFUNDED", "CANCELLED", "ARCHIVED_STALEMATE", "EXPIRED"].includes(offer.status);

  async function handleAccept() {
    try {
      await acceptOffer(offer.id).unwrap();
    } catch {
      // toast shown by parent or global handler
    }
  }

  async function handleRequestCancel() {
    try {
      await requestMutualCancel({ offerId: offer.id }).unwrap();
    } catch {
      // ignore
    }
  }

  async function handleAcceptCancel() {
    try {
      await acceptMutualCancel(offer.id).unwrap();
    } catch {
      // ignore
    }
  }

  async function handleRejectCancel() {
    try {
      await rejectMutualCancel(offer.id).unwrap();
    } catch {
      // ignore
    }
  }

  return (
    <>
      <Card className="overflow-hidden border border-slate-200/70 bg-white/90 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        {/* ── Header ────────────────────────────────────────────────────── */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5 dark:border-white/[0.06]">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="truncate text-sm font-medium text-slate-500 dark:text-slate-400">
              Offer #{offer.id.slice(0, 8)}
            </p>
            <p className="line-clamp-2 text-base font-semibold text-slate-900 dark:text-white">
              {offer.description}
            </p>
            {offer.deliverableScope && (
              <p className="line-clamp-1 text-sm text-slate-500 dark:text-slate-400">
                {offer.deliverableScope}
              </p>
            )}
          </div>
          <Badge className={`shrink-0 text-xs font-medium ${OFFER_STATUS_COLORS[offer.status]}`}>
            {OFFER_STATUS_LABELS[offer.status]}
          </Badge>
        </div>

        {/* ── Amounts ───────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-0 divide-x divide-slate-100 dark:divide-white/[0.06]">
          <div className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {myRole === "BRAND" ? "You pay" : "Deal value"}
            </p>
            <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
              {myRole === "BRAND" && offer.brandTotalCost
                ? formatCurrency(offer.brandTotalCost, offer.currency)
                : formatCurrency(displayAmount, offer.currency)}
            </p>
            {myRole === "BRAND" && offer.brandTotalCost && (
              <p className="text-xs text-slate-400">
                {offer.brandFeeAmount === 0 ? "brand fee waived" : "incl. 5% platform fee"}
              </p>
            )}
          </div>
          <div className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {myRole === "CREATOR" ? "You receive" : "Creator earns"}
            </p>
            <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
              {offer.netPayout
                ? formatCurrency(offer.netPayout, offer.currency)
                : formatCurrency(displayAmount, offer.currency)}
            </p>
            {offer.netPayout && (
              <p className="text-xs text-slate-400">
                {offer.creatorFeeAmount === 0 ? "creator fee waived" : "after 10% platform fee"}
              </p>
            )}
          </div>
        </div>

        {/* ── Deadlines ─────────────────────────────────────────────────── */}
        {(offer.deliveryDeadline || offer.reviewDeadline) && (
          <div className="flex flex-wrap gap-3 border-t border-slate-100 px-5 py-3 dark:border-white/[0.06]">
            {offer.deliveryDeadline && (
              <div className={`flex items-center gap-1.5 text-xs ${isUrgent && deadlineDays !== null && deadlineDays <= 3 ? "text-red-600 font-medium" : "text-slate-500 dark:text-slate-400"}`}>
                <Clock className="h-3.5 w-3.5" />
                <span>Delivery: {deadlineCountdown(offer.deliveryDeadline)}</span>
                <span className="text-slate-400">({formatDate(offer.deliveryDeadline)})</span>
              </div>
            )}
            {offer.reviewDeadline && offer.status === "UNDER_REVIEW" && (
              <div className={`flex items-center gap-1.5 text-xs ${reviewDays !== null && reviewDays <= 2 ? "text-amber-600 font-medium" : "text-slate-500 dark:text-slate-400"}`}>
                <Clock className="h-3.5 w-3.5" />
                <span>Review: {deadlineCountdown(offer.reviewDeadline)}</span>
                <span className="text-slate-400">(auto-released after 14 days)</span>
              </div>
            )}
          </div>
        )}

        {/* ── Negotiation round info ─────────────────────────────────────── */}
        {["SENT", "NEGOTIATING"].includes(offer.status) && offer.negotiationRound > 0 && (
          <div className="flex items-center gap-2 border-t border-slate-100 px-5 py-3 dark:border-white/[0.06]">
            <RefreshCw className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Round {offer.negotiationRound} of 5
              {5 - offer.negotiationRound === 1 && (
                <span className="ml-1 text-amber-600 font-medium">— last round before stalemate</span>
              )}
            </span>
          </div>
        )}

        {/* ── Stalemate banner ──────────────────────────────────────────── */}
        {offer.status === "ARCHIVED_STALEMATE" && (
          <div className="flex items-start gap-3 border-t border-slate-100 bg-slate-50 p-4 dark:border-white/[0.06] dark:bg-white/[0.02]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Negotiation reached 5 rounds without agreement. This offer is archived.
              {myRole === "BRAND" && " Create a new offer to restart."}
            </p>
          </div>
        )}

        {/* ── Mutual cancel banner ──────────────────────────────────────── */}
        {offer.status === "MUTUAL_CANCEL_REQUESTED" && (
          <div className="flex items-start gap-3 border-t border-amber-100 bg-amber-50 p-4 dark:border-amber-900/30 dark:bg-amber-900/10">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="text-sm text-amber-700 dark:text-amber-400">
              {myRole === "BRAND"
                ? "You've requested mutual cancellation. Waiting for the creator's response."
                : "The brand has requested to cancel this deal. You'll receive a refund of deal value (minus gateway fees) if you accept."}
            </p>
          </div>
        )}

        {/* ── Participants ──────────────────────────────────────────────── */}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
          <div className="flex items-center gap-1">
            <span>Brand:</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {offer.brand?.name ?? offer.brandId.slice(0, 8)}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span>Creator:</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {offer.creator?.name ?? offer.creatorId.slice(0, 8)}
            </span>
          </div>
          <span>{formatDate(offer.createdAt)}</span>
        </div>

        {/* ── Actions ───────────────────────────────────────────────────── */}
        {!isTerminal && myRole && (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-5 py-4 dark:border-white/[0.06]">
            {/* View offer detail */}
            <Button asChild variant="outline" size="sm" className="h-8 text-xs">
              <Link href={`/offers/${offer.id}`}>
                <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                View
              </Link>
            </Button>

            {/* Accept (creator on SENT/NEGOTIATING, brand on NEGOTIATING) */}
            {canAccept(offer.status, myRole) && (
              <Button
                size="sm"
                className="h-8 bg-emerald-600 text-xs hover:bg-emerald-700"
                onClick={handleAccept}
                disabled={accepting}
              >
                <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                {accepting ? "Accepting…" : "Accept Terms"}
              </Button>
            )}

            {/* Counter offer */}
            {canCounter(offer.status) && (
              <Button
                size="sm"
                variant="outline"
                className="h-8 text-xs"
                onClick={onNegotiateClick}
              >
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                Counter
              </Button>
            )}

            {/* Consent (brand on ACCEPTED) */}
            {canConsent(offer.status, myRole) && (
              <Button
                size="sm"
                className="h-8 bg-violet-600 text-xs hover:bg-violet-700"
                onClick={() => setConsentOpen(true)}
              >
                Review & Consent
              </Button>
            )}

            {/* Initiate payment (brand on CONSENT_PENDING) */}
            {canPay(offer.status, myRole) && (
              <Button
                size="sm"
                className="h-8 bg-blue-600 text-xs hover:bg-blue-700"
                onClick={() => setPaymentOpen(true)}
              >
                Pay Now
              </Button>
            )}

            {/* Submit deliverable */}
            {canSubmitDeliverable(offer.status, myRole) && (
              <Button asChild size="sm" className="h-8 bg-cyan-600 text-xs hover:bg-cyan-700">
                <Link href={`/offers/${offer.id}/deliver`}>
                  Submit Deliverable
                </Link>
              </Button>
            )}

            {/* Review deliverable */}
            {canReview(offer.status, myRole) && (
              <Button asChild size="sm" className="h-8 bg-blue-600 text-xs hover:bg-blue-700">
                <Link href={`/offers/${offer.id}/review`}>
                  Review Deliverable
                </Link>
              </Button>
            )}

            {/* Mutual cancel request (brand) */}
            {canRequestMutualCancel(offer.status, myRole) && (
              <Button
                size="sm"
                variant="ghost"
                className="h-8 text-xs text-slate-500 hover:text-red-600"
                onClick={handleRequestCancel}
                disabled={requestingCancel}
              >
                <XCircle className="mr-1.5 h-3.5 w-3.5" />
                {requestingCancel ? "Requesting…" : "Request Cancel"}
              </Button>
            )}

            {/* Mutual cancel response (creator) */}
            {canRespondToMutualCancel(offer.status, myRole) && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 border-red-200 text-xs text-red-600 hover:bg-red-50"
                  onClick={handleAcceptCancel}
                  disabled={acceptingCancel}
                >
                  {acceptingCancel ? "Accepting…" : "Accept Cancellation"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 text-xs text-slate-500"
                  onClick={handleRejectCancel}
                  disabled={rejectingCancel}
                >
                  {rejectingCancel ? "Declining…" : "Decline"}
                </Button>
              </>
            )}
          </div>
        )}
      </Card>

      {/* ── Consent modal ────────────────────────────────────────────────── */}
      <ConsentModal
        offer={offer}
        open={consentOpen}
        onOpenChange={setConsentOpen}
        onConsented={() => {
          setConsentOpen(false);
          setPaymentOpen(true);
        }}
      />

      {/* ── Payment modal ────────────────────────────────────────────────── */}
      <PaymentModal
        offer={offer}
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
      />
    </>
  );
}
