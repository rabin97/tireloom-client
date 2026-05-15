"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { toast } from "sonner";

import type { SystemRole } from "@/features/auth/types";
import {
  useConfirmSubscriptionCheckoutMutation,
  useInitiateSubscriptionCheckoutMutation,
} from "@/redux/features/subscription/subscriptionApi";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open(): void };
  }
}

type BillingProfile = {
  name?: string | null;
  email?: string | null;
  contact?: string | null;
};

type PremiumUpgradeCheckoutProps = {
  role: SystemRole;
  billingProfile?: BillingProfile;
  buttonClassName: string;
};

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function PremiumUpgradeCheckout({
  role,
  billingProfile,
  buttonClassName,
}: PremiumUpgradeCheckoutProps) {
  const router = useRouter();
  const scriptLoadedRef = useRef(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [initiateCheckout, checkoutState] = useInitiateSubscriptionCheckoutMutation();
  const [confirmCheckout] = useConfirmSubscriptionCheckoutMutation();
  const isCreator = role === "CREATOR";
  const priceText = formatPrice(isCreator ? 299 : 999);
  const fallbackPlanLabel = isCreator
    ? "Creator Premium Early Bird"
    : "Brand & Agency Premium Early Bird";

  useEffect(() => {
    if (scriptLoadedRef.current || typeof window === "undefined") return;
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      scriptLoadedRef.current = true;
    };
    document.head.appendChild(script);
  }, []);

  async function handleUpgrade() {
    setCheckoutOpen(true);
    try {
      const checkout = await initiateCheckout({ tier: "PREMIUM" }).unwrap();

      if (!window.Razorpay) {
        setCheckoutOpen(false);
        toast.error("Razorpay Checkout did not load. Refresh and try again.");
        return;
      }

      const rzp = new window.Razorpay({
        key: checkout.keyId,
        subscription_id: checkout.subscriptionId,
        name: checkout.planLabel ?? fallbackPlanLabel,
        description: `Monthly ${checkout.planLabel ?? fallbackPlanLabel} subscription`,
        currency: checkout.currency,
        method: "card",
        prefill: {
          name: billingProfile?.name ?? undefined,
          email: billingProfile?.email ?? undefined,
          contact: billingProfile?.contact ?? undefined,
        },
        config: {
          display: {
            blocks: {
              cards_only: {
                name: "Pay via card",
                instruments: [{ method: "card" }],
              },
            },
            sequence: ["block.cards_only"],
            preferences: {
              show_default_blocks: false,
            },
          },
        },
        theme: { color: "#0f172a" },
        modal: {
          ondismiss: () => {
            setCheckoutOpen(false);
          },
        },
        handler: async (response: {
          razorpay_payment_id?: string;
          razorpay_subscription_id?: string;
          razorpay_signature?: string;
        }) => {
          const subscriptionId = response.razorpay_subscription_id ?? checkout.subscriptionId;
          if (
            response.razorpay_payment_id &&
            response.razorpay_subscription_id &&
            response.razorpay_signature
          ) {
            try {
              await confirmCheckout({
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySubscriptionId: response.razorpay_subscription_id,
                razorpaySignature: response.razorpay_signature,
              }).unwrap();
            } catch {
              toast.error("Checkout was authorised, but signature confirmation failed.");
            }
          }

          setCheckoutOpen(false);
          router.push(`/subscription/success?subscription_id=${encodeURIComponent(subscriptionId)}`);
        },
      });

      rzp.open();
    } catch (error: unknown) {
      setCheckoutOpen(false);
      const err = error as { data?: { message?: string } };
      toast.error(err?.data?.message ?? "Could not start Premium checkout.");
    }
  }

  return (
    <>
      <button
        className={buttonClassName}
        disabled={checkoutState.isLoading || checkoutOpen}
        onClick={handleUpgrade}
        type="button"
      >
        {checkoutState.isLoading || checkoutOpen ? (
          <span className="inline-flex items-center justify-center gap-2">
            <Loader2 className="size-4 animate-spin" />
            Opening checkout
          </span>
        ) : (
          "Upgrade to Premium"
        )}
      </button>

      <div className="text-center">
        <div className="text-base font-bold text-slate-900 dark:text-white mb-1">
          {priceText} <span className="text-sm font-normal text-slate-500">/ month</span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
          Cancel anytime, for any reason.
        </p>

        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Lock className="size-3.5" />
          Secure checkout
        </div>
      </div>
    </>
  );
}
