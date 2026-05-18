"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Crown, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  brandPremiumBenefits,
  creatorPremiumBenefits,
} from "@/features/subscription/premium-benefits";
import {
  useCancelSubscriptionMutation,
  useConfirmSubscriptionCheckoutMutation,
  useGetMySubscriptionQuery,
  useInitiateSubscriptionCheckoutMutation,
  useListPlansQuery,
} from "@/redux/features/subscription/subscriptionApi";
import type { SystemRole } from "@/features/auth/types";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open(): void };
  }
}

function formatDate(value?: string | null) {
  if (!value) return "after the current billing cycle";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

type BillingProfile = {
  name?: string | null;
  email?: string | null;
  contact?: string | null;
};

type PremiumUpgradePageProps = {
  billingProfile?: BillingProfile;
  role?: SystemRole;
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

export function PremiumUpgradePage({ billingProfile, role = "CREATOR" }: PremiumUpgradePageProps) {
  const router = useRouter();
  const scriptLoadedRef = useRef(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const { data: planData, isError: plansError, isLoading: plansLoading } = useListPlansQuery();
  const { data: subscription, isLoading, refetch } = useGetMySubscriptionQuery();
  const [initiateCheckout, checkoutState] = useInitiateSubscriptionCheckoutMutation();
  const [confirmCheckout] = useConfirmSubscriptionCheckoutMutation();
  const [cancelSubscription, cancelState] = useCancelSubscriptionMutation();

  const isPremium = subscription?.tier === "PREMIUM" && subscription.status === "active";
  const isCreator = role === "CREATOR";
  const premiumPlan = planData?.plans.find(
    (candidate) =>
      candidate.tier === "PREMIUM" && candidate.audience === planAudienceForRole(role),
  );
  const plan = isCreator
    ? {
        headline: "Upgrade to Creator Premium and unlock the early-bird rate.",
        description:
          "Creator Premium auto-renews monthly through Razorpay at the early-bird price. You keep access until the current billing period ends if you cancel.",
        primaryColumn: "Creator growth",
        secondaryColumn: "Brand discovery",
        checkoutDescription: "Monthly Creator Premium Early Bird subscription",
      }
    : {
        headline: "Upgrade to Premium and run creator programs without the ceiling.",
        description:
          "Brand and agency Premium auto-renews monthly through Razorpay at the early-bird price. Owners can cancel before the next renewal from settings.",
        primaryColumn: "Brand revenue",
        secondaryColumn: "Creator growth",
        checkoutDescription: "Monthly Brand & Agency Premium Early Bird subscription",
      };
  const primaryBenefits = isCreator ? creatorPremiumBenefits : brandPremiumBenefits;
  const secondaryBenefits = isCreator ? brandPremiumBenefits : creatorPremiumBenefits;
  const planLabel = premiumPlan?.label ?? "Premium";
  const plansUnavailable = !plansLoading && !premiumPlan;
  const priceText = plansUnavailable ? "Price unavailable" : premiumPlan ? formatPrice(premiumPlan.priceInr) : "Loading price";
  const planStatusText = plansError
    ? "Could not load Premium pricing. Try again later."
    : plansUnavailable
      ? "Premium pricing is unavailable right now."
      : null;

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
        name: checkout.planLabel ?? premiumPlan?.label ?? "Tierloom Premium",
        description: plan.checkoutDescription,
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
          void refetch();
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

  async function handleCancel() {
    try {
      await cancelSubscription().unwrap();
      toast.success("Premium will cancel at the end of the current billing cycle.");
      void refetch();
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } };
      toast.error(err?.data?.message ?? "Could not cancel the subscription.");
    }
  }

  return (
    <main className="min-h-screen bg-[#f6faf8] px-4 py-8 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <span className="inline-flex items-center gap-2 rounded-md bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">
              <Crown className="size-4" />
              {planLabel}
            </span>
            <h1 className="font-heading mt-5 text-4xl font-semibold sm:text-5xl">
              {plan.headline}
            </h1>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              {plan.description}
            </p>

            <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-5">
              <p className="text-xs font-semibold uppercase text-emerald-800">
                Early-bird monthly price
              </p>
              <div className="mt-2 flex items-end gap-2">
                <span className="font-heading text-4xl font-semibold text-slate-950">
                  {priceText}
                </span>
                {premiumPlan ? (
                  <span className="pb-1 text-sm font-medium text-slate-600">/ month</span>
                ) : null}
              </div>
              {planStatusText ? (
                <p className="mt-3 text-sm font-medium text-red-700">{planStatusText}</p>
              ) : null}
            </div>

            <div className="mt-6 rounded-lg border border-slate-200 bg-[#f8fbff] p-5">
              {isLoading ? (
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Loader2 className="size-4 animate-spin" />
                  Loading subscription status...
                </div>
              ) : (
                <>
                  <p className="text-xs font-semibold uppercase text-slate-500">Current plan</p>
                  <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="font-heading text-3xl font-semibold">
                        {subscription?.tierLabel ?? "Free"}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {subscription?.cancelAtPeriodEnd
                          ? `Cancels on ${formatDate(subscription.currentPeriodEnd)}`
                          : isPremium
                            ? `Next renewal ${formatDate(subscription?.currentPeriodEnd)}`
                            : "Premium unlocks after Razorpay confirms the first payment."}
                      </p>
                    </div>
                    <span className="rounded-md bg-white px-3 py-2 text-xs font-semibold uppercase text-slate-600">
                      {subscription?.status ?? "free"}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {isPremium ? (
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  disabled={cancelState.isLoading || subscription?.cancelAtPeriodEnd}
                  className="h-11 rounded-md border-slate-300 bg-white px-5"
                >
                  {cancelState.isLoading ? <Loader2 className="size-4 animate-spin" /> : null}
                  {subscription?.cancelAtPeriodEnd ? "Cancellation scheduled" : "Cancel renewal"}
                </Button>
              ) : (
                <Button
                  onClick={handleUpgrade}
                  disabled={checkoutState.isLoading || checkoutOpen || plansLoading || !premiumPlan}
                  className="min-h-11 whitespace-normal rounded-md bg-slate-950 px-5 py-2 text-white hover:bg-slate-800"
                >
                  {checkoutState.isLoading || checkoutOpen ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Sparkles className="size-4" />
                  )}
                  {plansUnavailable ? "Premium pricing unavailable" : `Start ${planLabel} for ${priceText}/month`}
                </Button>
              )}
              <Button asChild variant="outline" className="h-11 rounded-md border-slate-300 bg-white px-5">
                <Link href="/subscription/plans">
                  View benefits
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <BenefitColumn title={plan.primaryColumn} items={primaryBenefits.slice(0, 4)} />
            <BenefitColumn title={plan.secondaryColumn} items={secondaryBenefits.slice(0, 4)} />
            <article className="rounded-lg border border-slate-200 bg-slate-950 p-5 text-white md:col-span-2">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-1 size-5 text-emerald-300" />
                <div>
                  <h2 className="font-heading text-2xl font-semibold">Billing promise</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-200">
                    Checkout starts the role-matched recurring Razorpay subscription. Tierloom
                    activates Premium only after Razorpay confirms payment through the subscription
                    webhook.
                  </p>
                </div>
              </div>
            </article>
          </section>
        </div>
      </div>
    </main>
  );
}

function BenefitColumn({
  title,
  items,
}: {
  title: string;
  items: typeof creatorPremiumBenefits;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <h2 className="font-heading text-2xl font-semibold">{title}</h2>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div key={item.title} className="flex items-start gap-3">
            <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
            <div>
              <p className="text-sm font-semibold">{item.title}</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">{item.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
