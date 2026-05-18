"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { toast } from "sonner";

import type { SystemRole } from "@/features/auth/types";
import {
  useConfirmSubscriptionCheckoutMutation,
  useInitiateSubscriptionCheckoutMutation,
  useListPlansQuery,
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

type CheckoutTheme = {
  color: string;
  backdropColor: string;
  description: string;
  notes: Record<string, string>;
};

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function planAudienceForRole(role: SystemRole) {
  return role === "CREATOR" ? "creator" : "business";
}

export function PremiumUpgradeCheckout({
  role,
  billingProfile,
  buttonClassName,
}: PremiumUpgradeCheckoutProps) {
  const router = useRouter();
  const scriptLoadedRef = useRef(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const { data: planData, isError: plansError, isLoading: plansLoading } = useListPlansQuery();
  const [initiateCheckout, checkoutState] = useInitiateSubscriptionCheckoutMutation();
  const [confirmCheckout] = useConfirmSubscriptionCheckoutMutation();
  const premiumPlan = planData?.plans.find(
    (plan) => plan.tier === "PREMIUM" && plan.audience === planAudienceForRole(role),
  );
  const plansUnavailable = !plansLoading && !premiumPlan;
  const priceText = plansUnavailable ? "Price unavailable" : premiumPlan ? formatPrice(premiumPlan.priceInr) : "Loading price";
  const planStatusText = plansError
    ? "Could not load Premium pricing. Try again later."
    : plansUnavailable
      ? "Premium pricing is unavailable right now."
      : "Cancel anytime, for any reason.";
  const checkoutTheme: CheckoutTheme =
    role === "BRAND"
      ? {
          color: "#d97706",
          backdropColor: "rgba(15, 23, 42, 0.72)",
          description: "Brand Premium Early Bird - monthly creator discovery and outreach",
          notes: {
            surface: "premium_upgrade",
            audience: "brand",
            accent: "amber",
          },
        }
      : role === "AGENCY"
        ? {
            color: "#7c3aed",
            backdropColor: "rgba(15, 23, 42, 0.72)",
            description: "Agency Premium Early Bird - monthly creator and brand workflow access",
            notes: {
              surface: "premium_upgrade",
              audience: "agency",
              accent: "violet",
            },
          }
        : {
            color: "#0891b2",
            backdropColor: "rgba(15, 23, 42, 0.72)",
            description: "Creator Premium Early Bird - monthly profile visibility and insights",
            notes: {
              surface: "premium_upgrade",
              audience: "creator",
              accent: "cyan",
            },
          };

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
        image: `${window.location.origin}/brand/tierloom-mark.svg`,
        name: "Tierloom Premium",
        description: checkoutTheme.description,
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
              premium_card: {
                name: "Premium checkout",
                instruments: [
                  {
                    method: "card",
                  },
                ],
              },
            },
            sequence: ["block.premium_card"],
            preferences: {
              show_default_blocks: false,
            },
          },
        },
        notes: {
          ...checkoutTheme.notes,
          planCode: checkout.planCode,
          planLabel: checkout.planLabel ?? premiumPlan?.label ?? "Tierloom Premium",
          billingCadence: "monthly",
          entrypoint: "premium_upgrade_page",
        },
        theme: {
          color: checkoutTheme.color,
          backdrop_color: checkoutTheme.backdropColor,
        },
        modal: {
          animation: true,
          backdropclose: false,
          escape: true,
          confirm_close: true,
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
        disabled={checkoutState.isLoading || checkoutOpen || plansLoading || !premiumPlan}
        onClick={handleUpgrade}
        type="button"
      >
        {checkoutState.isLoading || checkoutOpen ? (
          <span className="inline-flex items-center justify-center gap-2">
            <Loader2 className="size-4 animate-spin" />
            Opening checkout
          </span>
        ) : plansUnavailable ? (
          "Pricing unavailable"
        ) : (
          "Upgrade to Premium"
        )}
      </button>

      <div className="text-center">
        <div className="text-base font-bold text-slate-900 dark:text-white mb-1">
          {priceText} <span className="text-sm font-normal text-slate-500">/ month</span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
          {plansLoading ? "Plan price is loading." : planStatusText}
        </p>

        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Lock className="size-3.5" />
          Secure checkout
        </div>
      </div>
    </>
  );
}
