"use client";

/**
 * PaymentModal — initiates Razorpay checkout and verifies the payment.
 *
 * Flow:
 *  1. On open: call POST /offers/:id/payment/initiate → get razorpayOrderId + amount
 *  2. Open Razorpay checkout SDK (loaded via script tag)
 *  3. On payment success: call POST /offers/:id/payment/verify with the three IDs
 *  4. On success: close modal, offer status updates via RTK Query cache invalidation
 */

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  useInitiatePaymentMutation,
  useVerifyPaymentMutation,
} from "@/redux/features/offers/offerApi";
import type { OfferRecord } from "@/redux/features/offers/offerTypes";
import { formatCurrency } from "../data";

// Razorpay global type declaration
declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open(): void };
  }
}

type ModalState =
  | { phase: "idle" }
  | { phase: "initiating" }
  | { phase: "checkout" }
  | { phase: "verifying" }
  | { phase: "success" }
  | { phase: "error"; message: string };

interface PaymentModalProps {
  offer: OfferRecord;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function PaymentModal({ offer, open, onOpenChange, onSuccess }: PaymentModalProps) {
  const [state, setState] = useState<ModalState>({ phase: "idle" });
  const scriptLoadedRef = useRef(false);

  const [initiatePayment] = useInitiatePaymentMutation();
  const [verifyPayment] = useVerifyPaymentMutation();

  // Load Razorpay SDK once
  useEffect(() => {
    if (scriptLoadedRef.current || typeof window === "undefined") return;
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => { scriptLoadedRef.current = true; };
    document.head.appendChild(script);
  }, []);

  // Reset state when modal closes
  useEffect(() => {
    if (!open) {
      setTimeout(() => setState({ phase: "idle" }), 300);
    }
  }, [open]);

  const finalAmount = Number(offer.finalAmount ?? offer.initialAmount);
  const brandFeeWaived = Number(offer.brandFeeAmount) === 0;
  const brandFeeAmount = brandFeeWaived ? 0 : Number((finalAmount * 0.05).toFixed(2));
  const brandTotalCost = Number((finalAmount + brandFeeAmount).toFixed(2));

  async function handlePay() {
    setState({ phase: "initiating" });
    try {
      const idempotencyKey = crypto.randomUUID();
      const orderData = await initiatePayment({ offerId: offer.id, idempotencyKey }).unwrap();
      setState({ phase: "checkout" });

      if (typeof window.Razorpay === "undefined") {
        setState({ phase: "error", message: "Razorpay SDK failed to load. Refresh and try again." });
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        order_id: orderData.razorpayOrderId,
        amount: orderData.brandTotalCost,
        currency: orderData.currency,
        name: "Tierloom",
        description: `Offer payment — ${offer.id.slice(0, 8)}`,
        prefill: {},
        theme: { color: "#0f172a" },
        modal: {
          ondismiss: () => {
            setState({ phase: "idle" });
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setState({ phase: "verifying" });
          try {
            await verifyPayment({
              offerId: offer.id,
              body: {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              },
            }).unwrap();
            setState({ phase: "success" });
            onSuccess?.();
            setTimeout(() => onOpenChange(false), 2000);
          } catch (e: unknown) {
            const err = e as { data?: { message?: string } };
            setState({
              phase: "error",
              message: err?.data?.message ?? "Payment verification failed. Contact support.",
            });
          }
        },
      });

      rzp.open();
    } catch (e: unknown) {
      const err = e as { data?: { message?: string } };
      setState({
        phase: "error",
        message: err?.data?.message ?? "Could not initiate payment. Please try again.",
      });
    }
  }

  const isLoading = state.phase === "initiating" || state.phase === "verifying";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm gap-0 overflow-hidden rounded-2xl p-0">
        {/* Header */}
        <div className="border-b border-slate-100 p-6 dark:border-white/[0.06]">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Complete Payment
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Funds will be held in escrow until deliverable is approved.
          </p>
        </div>

        <div className="flex flex-col items-center gap-4 p-8">
          {/* Amount */}
          {(state.phase === "idle" || state.phase === "initiating") && (
            <>
              <div className="flex flex-col items-center gap-1">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Total charge
                </p>
                <p className="text-4xl font-extrabold text-slate-900 dark:text-white">
                  {formatCurrency(brandTotalCost, offer.currency)}
                </p>
                <p className="text-xs text-slate-400">
                  {brandFeeWaived ? "Brand platform fee waived by Premium" : "Includes 5% platform fee"}
                </p>
              </div>

              <div className="w-full rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-500 dark:border-white/[0.06] dark:bg-white/[0.03]">
                Funds are securely held in escrow. They&apos;re released to the creator only after
                you approve the deliverable — or auto-released after 14 days.
              </div>
            </>
          )}

          {/* Loading states */}
          {state.phase === "initiating" && (
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating secure payment order…
            </div>
          )}
          {state.phase === "checkout" && (
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Razorpay checkout is open…
            </div>
          )}
          {state.phase === "verifying" && (
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying payment…
            </div>
          )}

          {/* Success */}
          {state.phase === "success" && (
            <div className="flex flex-col items-center gap-2 text-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
              <p className="text-base font-bold text-slate-900 dark:text-white">Payment confirmed</p>
              <p className="text-sm text-slate-500">
                Funds are now held in escrow. The creator can begin their deliverable.
              </p>
            </div>
          )}

          {/* Error */}
          {state.phase === "error" && (
            <div className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 p-3 dark:border-red-900/30 dark:bg-red-900/10">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              <p className="text-sm text-red-700 dark:text-red-400">{state.message}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {(state.phase === "idle" || state.phase === "error") && (
          <div className="flex gap-3 border-t border-slate-100 p-6 dark:border-white/[0.06]">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              onClick={handlePay}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Please wait…
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  {state.phase === "error" ? "Retry Payment" : "Pay Securely"}
                </>
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
