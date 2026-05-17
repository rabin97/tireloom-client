"use client";

import Link from "next/link";
import { ArrowRight, Crown, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  brandPremiumBenefits,
  creatorPremiumBenefits,
  premiumHeroItems,
  premiumSignals,
} from "@/features/subscription/premium-benefits";
import { useListPlansQuery } from "@/redux/features/subscription/subscriptionApi";

function formatPrice(value?: number, failed = false) {
  if (failed) return "Unavailable";
  if (value === undefined) return "Loading";
  if (value === 0) return "Free";
  return `INR ${value.toLocaleString("en-IN")}`;
}

function formatPremiumPriceSignal(plans: { priceInr: number }[], failed: boolean) {
  if (failed) return "Unavailable";
  const prices = Array.from(new Set(plans.map((plan) => plan.priceInr))).sort((a, b) => a - b);
  if (prices.length === 0) return "Loading";
  if (prices.length === 1) return formatPrice(prices[0]);
  return `${formatPrice(prices[0])} - ${formatPrice(prices[prices.length - 1])}`;
}

export function PremiumPlansPage() {
  const { data, isError: plansError } = useListPlansQuery();
  const freePlan = data?.plans.find((plan) => plan.tier === "FREE");
  const premiumPlans = data?.plans.filter((plan) => plan.tier === "PREMIUM") ?? [];
  const signalItems = premiumSignals.map((signal) =>
    signal.label === "Price"
      ? { ...signal, value: formatPremiumPriceSignal(premiumPlans, plansError) }
      : signal,
  );

  return (
    <main className="min-h-screen bg-[#f6faf8] text-slate-950">
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-md bg-slate-950 text-sm font-bold text-white">
              T
            </span>
            <span className="font-heading text-xl font-semibold">Tierloom</span>
          </Link>
          <Button asChild className="h-10 rounded-md bg-slate-950 text-white hover:bg-slate-800">
            <Link href="/premium/upgrade">
              Upgrade
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </header>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8 lg:py-18">
          <div>
            <span className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">
              <Crown className="size-4" />
              Premium subscriptions
            </span>
            <h1 className="font-heading mt-6 max-w-4xl text-5xl font-semibold leading-tight sm:text-6xl">
              Grow with better visibility, sharper signals, and fee-free campaign flow.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
              Premium is built around revenue movement: creators get stronger buyer proof and
              brands get better targeting, analytics, and creator selection.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="h-12 rounded-md bg-slate-950 px-5 text-white hover:bg-slate-800">
                <Link href="/premium/upgrade">
                  Start Premium
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-12 rounded-md border-slate-300 bg-white px-5">
                <Link href="/register">Create account</Link>
              </Button>
            </div>
          </div>

          <div className="grid content-start gap-4 sm:grid-cols-2">
            {signalItems.map((signal) => (
              <div key={signal.label} className="rounded-lg border border-slate-200 bg-[#f8fbff] p-5">
                <p className="text-xs font-semibold uppercase text-slate-500">{signal.label}</p>
                <p className="mt-2 font-heading text-3xl font-semibold">{signal.value}</p>
              </div>
            ))}
            <div className="rounded-lg border border-slate-200 bg-slate-950 p-5 text-white sm:col-span-2">
              <div className="flex flex-wrap gap-2">
                {premiumHeroItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <span key={item.label} className="inline-flex items-center gap-2 rounded-md bg-white/10 px-3 py-2 text-sm">
                      <Icon className="size-4" />
                      {item.label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-3">
          <article className="rounded-lg border border-slate-200 bg-white p-6">
            <p className="text-sm font-semibold text-slate-500">Free</p>
            <h2 className="font-heading mt-3 text-3xl font-semibold">{freePlan?.label ?? "Free"}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {freePlan?.description ?? "Start with profile, discovery, and campaign access."}
            </p>
            <p className="mt-6 font-heading text-4xl font-semibold">{formatPrice(freePlan?.priceInr, plansError)}</p>
          </article>
          {premiumPlans.length > 0 ? premiumPlans.map((plan) => (
            <article key={plan.code} className="rounded-lg border border-emerald-300 bg-emerald-50 p-6 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-emerald-800">
                  {plan.audience === "creator" ? "Creators" : "Brands & agencies"}
                </p>
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-950 px-2.5 py-1 text-xs font-semibold text-white">
                  <Sparkles className="size-3.5" />
                  Early bird
                </span>
              </div>
              <h2 className="font-heading mt-3 text-3xl font-semibold">{plan.label}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-700">{plan.description}</p>
              <div className="mt-6 flex items-end gap-2">
                <p className="font-heading text-4xl font-semibold">{formatPrice(plan.priceInr)}</p>
                <p className="pb-1 text-sm text-slate-600">per month</p>
              </div>
            </article>
          )) : (
            <article className="rounded-lg border border-emerald-300 bg-emerald-50 p-6 shadow-sm lg:col-span-2">
              <p className="text-sm font-semibold text-emerald-800">Premium</p>
              <h2 className="font-heading mt-3 text-3xl font-semibold">
                {plansError ? "Unable to load plans" : "Loading plans"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-700">
                {plansError
                  ? "Premium pricing could not be fetched. Please try again later."
                  : "Fetching current Premium pricing from the server."}
              </p>
              <p className="mt-6 font-heading text-4xl font-semibold">{formatPrice(undefined, plansError)}</p>
            </article>
          )}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <BenefitGroup title="For creators" items={creatorPremiumBenefits} />
          <BenefitGroup title="For brands and agencies" items={brandPremiumBenefits} />
        </div>
      </section>
    </main>
  );
}

function BenefitGroup({
  title,
  items,
}: {
  title: string;
  items: typeof creatorPremiumBenefits;
}) {
  return (
    <section>
      <h2 className="font-heading text-3xl font-semibold">{title}</h2>
      <div className="mt-5 grid gap-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.title} className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-700">
                  <Icon className="size-4" />
                </span>
                <div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{item.body}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
