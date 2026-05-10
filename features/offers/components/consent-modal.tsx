"use client";

import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useConsentToOfferMutation } from "@/redux/features/offers/offerApi";
import type { OfferRecord } from "@/redux/features/offers/offerTypes";
import { formatCurrency } from "../data";

interface ConsentModalProps {
  offer: OfferRecord;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConsented?: () => void;
}

export function ConsentModal({ offer, open, onOpenChange, onConsented }: ConsentModalProps) {
  const [consentToOffer, { isLoading }] = useConsentToOfferMutation();
  const [error, setError] = useState<string | null>(null);

  // If fee amounts aren't on the offer yet, compute estimates
  const finalAmount = offer.finalAmount ?? offer.initialAmount;
  const brandFeeAmount = offer.brandFeeAmount ?? finalAmount * 0.05;
  const creatorFeeAmount = offer.creatorFeeAmount ?? finalAmount * 0.1;
  const brandTotalCost = offer.brandTotalCost ?? finalAmount + brandFeeAmount;
  const netPayout = offer.netPayout ?? finalAmount - creatorFeeAmount;
  const currency = offer.currency;
  const brandFeeWaived = brandFeeAmount === 0;
  const creatorFeeWaived = creatorFeeAmount === 0;

  async function handleConsent() {
    setError(null);
    try {
      await consentToOffer(offer.id).unwrap();
      onConsented?.();
    } catch (e: unknown) {
      const err = e as { data?: { message?: string } };
      setError(err?.data?.message ?? "Failed to record consent. Please try again.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-2xl p-0">
        {/* Header */}
        <div className="border-b border-slate-100 p-6 dark:border-white/[0.06]">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Review Fee Breakdown
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            By confirming, you agree to the total charge including platform fees.
          </p>
        </div>

        {/* Fee breakdown */}
        <div className="flex flex-col gap-0 p-6">
          {/* Deal value */}
          <div className="flex items-center justify-between py-3 text-sm">
            <span className="text-slate-600 dark:text-slate-400">Deal value</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {formatCurrency(finalAmount, currency)}
            </span>
          </div>

          {/* Platform fee (brand) */}
          <div className="flex items-start justify-between border-t border-slate-100 py-3 text-sm dark:border-white/[0.06]">
            <div className="flex flex-col">
              <span className="text-slate-600 dark:text-slate-400">
                Brand platform fee {brandFeeWaived ? "(Premium waived)" : "(5%)"}
              </span>
              <span className="text-xs text-slate-400">
                {brandFeeWaived ? "waived because Premium is active" : "charged to you as brand"}
              </span>
            </div>
            <span className="font-semibold text-slate-900 dark:text-white">
              {brandFeeWaived ? "Waived" : `+ ${formatCurrency(brandFeeAmount, currency)}`}
            </span>
          </div>

          {/* Total brand pays */}
          <div className="flex items-center justify-between rounded-xl bg-slate-900 px-4 py-3 dark:bg-white/[0.08]">
            <span className="text-sm font-bold text-white dark:text-white">
              You pay total
            </span>
            <span className="text-lg font-extrabold text-white dark:text-white">
              {formatCurrency(brandTotalCost, currency)}
            </span>
          </div>

          {/* Separator */}
          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-100 dark:bg-white/[0.06]" />
            <span className="text-xs text-slate-400">Creator&apos;s side</span>
            <div className="h-px flex-1 bg-slate-100 dark:bg-white/[0.06]" />
          </div>

          {/* Creator fee deduction */}
          <div className="flex items-start justify-between py-3 text-sm">
            <div className="flex flex-col">
              <span className="text-slate-600 dark:text-slate-400">
                Creator platform fee {creatorFeeWaived ? "(Premium waived)" : "(10%)"}
              </span>
              <span className="text-xs text-slate-400">
                {creatorFeeWaived ? "creator receives full deal value" : "deducted from creator's payout"}
              </span>
            </div>
            <span className="font-semibold text-slate-900 dark:text-white">
              {creatorFeeWaived ? "Waived" : `− ${formatCurrency(creatorFeeAmount, currency)}`}
            </span>
          </div>

          {/* Creator earns */}
          <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 dark:bg-emerald-900/20">
            <span className="text-sm font-bold text-emerald-800 dark:text-emerald-400">
              Creator receives
            </span>
            <span className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
              {formatCurrency(netPayout, currency)}
            </span>
          </div>

          {/* Gateway fee notice */}
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3 dark:border-blue-900/30 dark:bg-blue-900/10">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-500" />
            <p className="text-xs text-blue-700 dark:text-blue-400">
              Razorpay gateway fee (~2% + GST) is non-refundable and will be disclosed at
              payment. This is absorbed by the brand if the creator misses the deadline.
            </p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-6 mb-2 flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-900/30 dark:bg-red-900/10">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {error}
          </div>
        )}

        {/* Footer */}
        <div className="flex gap-3 border-t border-slate-100 p-6 dark:border-white/[0.06]">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Go Back
          </Button>
          <Button
            className="flex-1 bg-violet-600 hover:bg-violet-700"
            onClick={handleConsent}
            disabled={isLoading}
          >
            <CheckCircle2 className="mr-2 h-4 w-4" />
            {isLoading ? "Confirming…" : "Confirm & Continue"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
