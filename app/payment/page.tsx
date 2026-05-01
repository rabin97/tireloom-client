import type { Metadata } from "next";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Check,
  CircleDollarSign,
  Crown,
  Landmark,
  Layers3,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  UsersRound,
  WalletCards,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Payment Plans | Tierloom",
  description:
    "Explore Tierloom subscription plans for creators, brands, agencies, and enterprise creator-commerce teams.",
};

type SubscriptionPlan = {
  name: string;
  marker: string;
  family: string;
  price: string;
  cadence: string;
  icon: LucideIcon;
  accentClass: string;
  surfaceClass: string;
  summary: string;
  unlocks: string[];
  bestFor: string;
  href: string;
  action: string;
};

const subscriptionPlans: SubscriptionPlan[] = [
  {
    name: "Open Studio",
    marker: "Start",
    family: "Creator user plan",
    price: "$0",
    cadence: "always",
    icon: Sparkles,
    accentClass: "bg-emerald-500 text-white",
    surfaceClass: "border-emerald-200 bg-emerald-50",
    summary:
      "A public creator identity with enough structure to be discovered, trusted, and contacted.",
    unlocks: [
      "Public profile and portfolio",
      "Starter media kit",
      "Campaign discovery",
      "Basic trust signals",
    ],
    bestFor: "Creators proving the shape of their profile.",
    href: "/register",
    action: "Open account",
  },
  {
    name: "Creator Signal",
    marker: "Grow",
    family: "Creator user plan",
    price: "$19",
    cadence: "per month",
    icon: BadgeCheck,
    accentClass: "bg-cyan-500 text-white",
    surfaceClass: "border-cyan-200 bg-cyan-50",
    summary:
      "A sharper profile system for creators who want analytics, polished proof, and better opportunity context.",
    unlocks: [
      "Profile strength insights",
      "Advanced media kit styling",
      "Portfolio performance signals",
      "Priority campaign matching",
    ],
    bestFor: "Creators turning attention into repeatable work.",
    href: "/register",
    action: "Choose Signal",
  },
  {
    name: "Brand Runway",
    marker: "Launch",
    family: "Brand workspace plan",
    price: "$89",
    cadence: "per month",
    icon: BriefcaseBusiness,
    accentClass: "bg-amber-500 text-zinc-950",
    surfaceClass: "border-amber-200 bg-amber-50",
    summary:
      "A clean campaign room for small teams that need creator discovery, briefs, approvals, and payment tracking.",
    unlocks: [
      "One brand workspace",
      "Campaign brief builder",
      "Shortlists and invites",
      "Payment status tracking",
    ],
    bestFor: "Brands running their first structured creator programs.",
    href: "/register",
    action: "Start workspace",
  },
  {
    name: "Brand Command",
    marker: "Scale",
    family: "Brand workspace plan",
    price: "$179",
    cadence: "per month",
    icon: Layers3,
    accentClass: "bg-rose-500 text-white",
    surfaceClass: "border-rose-200 bg-rose-50",
    summary:
      "A fuller operating layer for brands with teams, approvals, reporting, creator fit filters, and repeat campaigns.",
    unlocks: [
      "Team seats and roles",
      "Advanced creator filters",
      "Approval lanes",
      "Campaign report exports",
    ],
    bestFor: "Growth teams managing multiple creator workflows.",
    href: "/register",
    action: "Run campaigns",
  },
  {
    name: "Agency Loom",
    marker: "Orchestrate",
    family: "Agency workspace plan",
    price: "$329",
    cadence: "per month",
    icon: UsersRound,
    accentClass: "bg-violet-500 text-white",
    surfaceClass: "border-violet-200 bg-violet-50",
    summary:
      "A multi-client command surface for agencies coordinating talent rosters, brand rooms, and deal delivery.",
    unlocks: [
      "Managed creator roster",
      "Client relationship rooms",
      "Bulk campaign invitations",
      "Deal and deliverable oversight",
    ],
    bestFor: "Agencies balancing talent, clients, and execution.",
    href: "/register",
    action: "Build agency hub",
  },
  {
    name: "Enterprise Ledger",
    marker: "Govern",
    family: "Platform partnership",
    price: "Custom",
    cadence: "annual",
    icon: Landmark,
    accentClass: "bg-zinc-950 text-white",
    surfaceClass: "border-zinc-200 bg-white",
    summary:
      "A governed creator-commerce layer for larger networks that need invoicing, policy controls, and dedicated support.",
    unlocks: [
      "Custom invoices and terms",
      "SSO-ready access planning",
      "Policy and audit controls",
      "Launch support",
    ],
    bestFor: "Networks, marketplaces, and enterprise programs.",
    href: "mailto:hello@tierloom.io",
    action: "Plan with us",
  },
];

const billingMoments = [
  {
    title: "Creator subscriptions",
    body: "User-level upgrades follow the creator, so media kits, analytics, and profile momentum stay portable.",
    icon: WalletCards,
  },
  {
    title: "Workspace plans",
    body: "Brand and agency plans belong to the workspace, matching how teams, campaigns, approvals, and payments operate.",
    icon: ReceiptText,
  },
  {
    title: "Governed payments",
    body: "Invoices, payment states, and plan gates are visible enough to guide action before backend checks step in.",
    icon: ShieldCheck,
  },
];

function PlanPass({ plan, index }: { plan: SubscriptionPlan; index: number }) {
  const Icon = plan.icon;

  return (
    <article
      className={`relative grid gap-5 rounded-lg border p-5 shadow-sm lg:grid-cols-[10rem_1fr_15rem] lg:items-stretch ${plan.surfaceClass}`}
    >
      <div className="flex items-start gap-3 lg:block">
        <div
          className={`flex size-11 items-center justify-center rounded-lg ${plan.accentClass}`}
        >
          <Icon className="size-5" />
        </div>
        <div className="lg:mt-5">
          <p className="text-sm font-semibold text-zinc-500">Pass {index + 1}</p>
          <p className="mt-1 text-lg font-semibold text-zinc-950">{plan.marker}</p>
        </div>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-600">
            {plan.family}
          </span>
          {plan.name === "Brand Command" ? (
            <span className="rounded-md bg-zinc-950 px-2.5 py-1 text-xs font-medium text-white">
              Most balanced
            </span>
          ) : null}
        </div>
        <h2 className="mt-4 font-heading text-3xl font-semibold text-zinc-950 sm:text-4xl">
          {plan.name}
        </h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-zinc-700">
          {plan.summary}
        </p>
        <ul className="mt-5 grid gap-3 text-sm text-zinc-700 sm:grid-cols-2">
          {plan.unlocks.map((unlock) => (
            <li key={unlock} className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
              <span>{unlock}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col justify-between gap-5 border-t border-zinc-200 pt-5 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
        <div>
          <p className="text-sm text-zinc-500">{plan.bestFor}</p>
          <div className="mt-5 flex items-end gap-2">
            <p className="font-heading text-4xl font-semibold text-zinc-950">
              {plan.price}
            </p>
            <p className="pb-1 text-sm text-zinc-500">{plan.cadence}</p>
          </div>
        </div>
        <Button
          asChild
          className="h-11 justify-between rounded-md bg-zinc-950 px-4 text-white hover:bg-zinc-800"
        >
          <Link href={plan.href}>
            {plan.action}
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </article>
  );
}

export default function PaymentPage() {
  return (
    <main className="min-h-screen bg-[#f7fbff] text-zinc-950">
      <header className="sticky top-0 z-50 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-sm font-bold text-white">
              T
            </span>
            <span className="font-heading text-xl font-semibold text-zinc-950">
              Tierloom
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="ghost"
              className="hidden h-10 rounded-md px-3 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 sm:inline-flex"
            >
              <Link href="/">
                <ArrowLeft className="size-4" />
                Home
              </Link>
            </Button>
            <Button
              asChild
              className="h-10 rounded-md bg-zinc-950 px-4 text-white hover:bg-zinc-800"
            >
              <Link href="/login">
                Sign in
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-zinc-200 bg-[linear-gradient(135deg,#f7fbff_0%,#effdf6_40%,#fff7ed_100%)]">
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(24,24,27,0.06)_1px,transparent_1px),linear-gradient(rgba(24,24,27,0.06)_1px,transparent_1px)] bg-[size:56px_56px] opacity-35" />
        <div className="relative mx-auto grid min-h-[72svh] w-full max-w-7xl gap-10 px-5 py-16 sm:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 shadow-sm">
              <CircleDollarSign className="size-4 text-emerald-600" />
              Payment plans
            </div>
            <h1 className="font-heading mt-7 text-5xl font-semibold leading-tight text-zinc-950 sm:text-6xl lg:text-7xl">
              Subscription passes for every kind of creator operation.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-700">
              Tierloom plans follow how work actually moves: personal creator
              identity, brand campaign rooms, agency coordination, and governed
              platform programs.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                className="h-12 rounded-md bg-zinc-950 px-5 text-base text-white hover:bg-zinc-800"
              >
                <a href="#plans">
                  View all plans
                  <ArrowRight className="size-4" />
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-12 rounded-md border-zinc-300 bg-white px-5 text-base text-zinc-950 hover:bg-zinc-50"
              >
                <Link href="/register">
                  Create account
                  <Zap className="size-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="grid gap-3 sm:grid-cols-2">
              {subscriptionPlans.map((plan) => {
                const Icon = plan.icon;

                return (
                  <div
                    key={plan.name}
                    className={`rounded-lg border p-4 shadow-sm ${plan.surfaceClass}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`flex size-10 items-center justify-center rounded-lg ${plan.accentClass}`}
                      >
                        <Icon className="size-4" />
                      </div>
                      <p className="text-right text-sm font-semibold text-zinc-500">
                        {plan.marker}
                      </p>
                    </div>
                    <p className="mt-5 font-heading text-2xl font-semibold text-zinc-950">
                      {plan.name}
                    </p>
                    <div className="mt-3 flex items-end gap-2">
                      <span className="font-heading text-3xl font-semibold text-zinc-950">
                        {plan.price}
                      </span>
                      <span className="pb-1 text-xs text-zinc-500">{plan.cadence}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="plans" className="bg-white py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-emerald-700">
              Full subscription map
            </p>
            <h2 className="font-heading mt-3 text-4xl font-semibold text-zinc-950 sm:text-5xl">
              Pick the pass that matches the work surface.
            </h2>
            <p className="mt-4 text-base leading-7 text-zinc-700">
              Creator plans stay attached to the person. Brand and agency plans
              stay attached to the workspace. Enterprise support is designed for
              governed programs with invoicing and policy needs.
            </p>
          </div>

          <div className="mt-10 space-y-5">
            {subscriptionPlans.map((plan, index) => (
              <PlanPass key={plan.name} plan={plan} index={index} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-zinc-200 bg-[#f7fbff] py-16 sm:py-20">
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-5 sm:px-6 lg:grid-cols-3 lg:px-8">
          {billingMoments.map((moment) => {
            const Icon = moment.icon;

            return (
              <article
                key={moment.title}
                className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm"
              >
                <div className="flex size-11 items-center justify-center rounded-lg bg-zinc-950 text-white">
                  <Icon className="size-5" />
                </div>
                <h3 className="font-heading mt-5 text-2xl font-semibold text-zinc-950">
                  {moment.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-zinc-700">{moment.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
              <Crown className="size-4" />
              Plan handoff
            </div>
            <h2 className="font-heading mt-3 text-3xl font-semibold text-zinc-950">
              Start with a plan, then let the workspace grow around the work.
            </h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              className="h-11 rounded-md bg-zinc-950 px-5 text-white hover:bg-zinc-800"
            >
              <Link href="/register">
                Create account
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-md border-zinc-300 bg-white px-5 text-zinc-950 hover:bg-zinc-50"
            >
              <a href="mailto:hello@tierloom.io">
                Talk to Tierloom
                <ArrowRight className="size-4" />
              </a>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
