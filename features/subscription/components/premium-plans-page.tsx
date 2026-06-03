"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Check, Crown, HelpCircle, Loader2, Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LandingNav } from "@/components/landing-nav";
import { PublicFooter } from "@/components/public-footer";
import { useListPlansQuery } from "@/redux/features/subscription/subscriptionApi";
import type { CurrentUser } from "@/features/auth/types";
import type { MySubscription } from "@/redux/features/subscription/subscriptionTypes";

function formatPrice(value?: number, failed = false) {
  if (failed) return "Unavailable";
  if (value === undefined) return "Loading";
  if (value === 0) return "Free";
  return `INR ${value.toLocaleString("en-IN")}`;
}

type ComparisonFeature = {
  name: string;
  free: string | boolean;
  premium: string | boolean;
};

const creatorFeatures: ComparisonFeature[] = [
  { name: "Professional Profile & Portfolio", free: "Basic Profile", premium: "Advanced / Premium Finish" },
  { name: "Creator Activity Feed & Posts", free: true, premium: true },
  { name: "Campaign Marketplace Access", free: "Standard Campaign Briefs", premium: "Elite & Premium Briefs" },
  { name: "Creator Platform Deal Fee", free: "5% Fee", premium: "0% Fee (Waiver)" },
  { name: "Media Kit Customization", free: false, premium: "Advanced Custom Styling" },
  { name: "Intent Insights & Viewers", free: false, premium: "Named Profile Viewers" },
  { name: "Priority Creator Discovery Surfacing", free: false, premium: true },
  { name: "Profile Badge & Progress Guides", free: false, premium: true },
];

const brandFeatures: ComparisonFeature[] = [
  { name: "Team Workspace Access", free: "1 Seat", premium: "Multi-Seat & Custom Roles" },
  { name: "Creator Discovery Directory", free: "Standard Directory", premium: "Premium Filters & AI Shortlists" },
  { name: "Active Campaign Limit", free: "Up to 3 active", premium: "Unlimited Campaigns" },
  { name: "Brand Platform Deal Fee", free: "5% Fee", premium: "0% Fee (Waiver)" },
  { name: "Detailed Campaign Analytics", free: false, premium: true },
  { name: "CSV & Report Exports", free: false, premium: true },
  { name: "Direct Message with Creators", free: true, premium: true },
];

const faqs = [
  {
    question: "Can I cancel my Premium subscription at any time?",
    answer:
      "Yes. You can cancel your subscription whenever you like from your Settings page under the Subscriptions tab. If you cancel, your Premium benefits will remain active until the end of your current billing period.",
  },
  {
    question: "How does the platform deal fee waiver work?",
    answer:
      "Under the Free plan, Tierloom charges a standard 5% platform fee on final campaign payouts. Premium subscribers get this platform fee completely waived (0%), ensuring they retain the full contract value.",
  },
  {
    question: "Is there a B2B contract or minimum commitment?",
    answer:
      "No. All Premium subscriptions on Tierloom are billed on a flexible month-to-month basis through Razorpay. You can cancel or upgrade your workspaces at any time without penalty.",
  },
  {
    question: "Can an agency manage multiple brands with Premium?",
    answer:
      "Yes. An agency account can spawn multiple brand workspaces. Active Premium subscriptions can be attached to workspaces to enable multi-seat operations and premium discovery tools.",
  },
];

export function PremiumPlansPage() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [userLoading, setUserLoading] = useState(true);
  const [subscription, setSubscription] = useState<MySubscription | null>(null);
  const [subLoading, setSubLoading] = useState(true);

  const { data: plansData, isError: plansError, isLoading: plansLoading } = useListPlansQuery();

  // Active role toggle - default to CREATOR.
  // Locked to logged in user role when session is present.
  const [activeRole, setActiveRole] = useState<"CREATOR" | "BUSINESS">("CREATOR");

  // Fetch current user details manually to prevent global RTK query 401 redirects
  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/v1/user/me");
        if (res.ok) {
          const json = await res.json();
          setCurrentUser(json.data);
          
          if (json.data?.systemRole) {
            if (json.data.systemRole === "CREATOR") {
              setActiveRole("CREATOR");
            } else {
              setActiveRole("BUSINESS");
            }
          }
        }
      } catch (error) {
        console.error("Failed to fetch user session:", error);
      } finally {
        setUserLoading(false);
      }
    }
    fetchUser();
  }, []);

  // Fetch active subscription details manually to prevent global RTK query 401 redirects
  useEffect(() => {
    if (!currentUser) {
      setSubscription(null);
      setSubLoading(false);
      return;
    }

    async function fetchSubscription() {
      try {
        const res = await fetch("/api/v1/subscription/me");
        if (res.ok) {
          const json = await res.json();
          const subData = json.data !== undefined ? json.data : json;
          setSubscription(subData);
        }
      } catch (error) {
        console.error("Failed to fetch subscription:", error);
      } finally {
        setSubLoading(false);
      }
    }
    fetchSubscription();
  }, [currentUser]);

  const freePlan = plansData?.plans.find((plan) => plan.tier === "FREE");
  const creatorPremiumPlan = plansData?.plans.find(
    (plan) => plan.tier === "PREMIUM" && plan.audience === "creator",
  );
  const brandPremiumPlan = plansData?.plans.find(
    (plan) => plan.tier === "PREMIUM" && plan.audience === "business",
  );

  const activePremiumPlan = activeRole === "CREATOR" ? creatorPremiumPlan : brandPremiumPlan;
  const activeFeaturesList = activeRole === "CREATOR" ? creatorFeatures : brandFeatures;

  const isPremium = subscription?.tier === "PREMIUM" && subscription.status === "active";
  const isLoggedIn = !!currentUser;

  // Determine if the currently displayed plans belong to the logged-in user's role
  const isDisplayingUserRole =
    isLoggedIn &&
    ((currentUser.systemRole === "CREATOR" && activeRole === "CREATOR") ||
      ((currentUser.systemRole === "BRAND" || currentUser.systemRole === "AGENCY") &&
        activeRole === "BUSINESS"));

  const plansLoadingCombined = plansLoading || userLoading || subLoading;

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden flex flex-col">
      {/* Dynamic Background Gradients */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[45rem] bg-[radial-gradient(circle_at_top_left,rgba(133,92,255,0.15),transparent_35%),radial-gradient(circle_at_top_right,rgba(56,189,248,0.15),transparent_35%),radial-gradient(circle_at_50%_30%,rgba(251,191,36,0.06),transparent_30%)]" />
      <div className="grid-surface absolute inset-0 -z-20 opacity-10 dark:opacity-20" />

      <LandingNav />

      {/* Main Content container */}
      <main className="flex-1 pt-28 pb-20 px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto w-full">
        {/* Header Section */}
        <section className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary mb-6">
            <Crown className="size-3.5" />
            Pricing & Plans
          </div>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6 text-slate-950 dark:text-white leading-[1.1]">
            Grow with better visibility and fee-free deal flow.
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Choose the Tierloom plan tailored for your role. Turn your professional identity, campaign flow, and insights into growth.
          </p>
        </section>

        {/* Role Segmented Controller */}
        {isLoggedIn ? (
          <div className="flex justify-center mb-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/5 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              Showing pricing for {currentUser.systemRole === "CREATOR" ? "Creators" : "Brands & Agencies"}
            </span>
          </div>
        ) : (
          <div className="flex justify-center mb-14">
            <div className="inline-flex rounded-full border border-slate-200 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-slate-900/50 backdrop-blur-sm">
              <button
                onClick={() => setActiveRole("CREATOR")}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all ${
                  activeRole === "CREATOR"
                    ? "bg-white text-slate-950 shadow-sm dark:bg-slate-800 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                For Creators
              </button>
              <button
                onClick={() => setActiveRole("BUSINESS")}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all ${
                  activeRole === "BUSINESS"
                    ? "bg-white text-slate-950 shadow-sm dark:bg-slate-800 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                For Brands & Agencies
              </button>
            </div>
          </div>
        )}

        {/* Loading / Error States */}
        {plansLoadingCombined ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="size-10 text-primary animate-spin" />
            <p className="text-sm font-medium text-slate-500">Loading pricing plans...</p>
          </div>
        ) : plansError ? (
          <div className="max-w-md mx-auto text-center py-16 px-6 rounded-3xl border border-red-200/50 bg-red-50/50 dark:border-red-950/20 dark:bg-red-950/5">
            <X className="size-10 text-red-500 mx-auto mb-4" />
            <h3 className="font-heading text-xl font-bold mb-2">Failed to load plans</h3>
            <p className="text-sm text-slate-650 dark:text-slate-350 mb-6">
              Pricing details could not be retrieved from the server. Please check your connection and try again.
            </p>
            <Button onClick={() => window.location.reload()} className="rounded-full bg-slate-950 hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100">
              Retry Connection
            </Button>
          </div>
        ) : (
          /* Plans Card Grid */
          <div className="grid md:grid-cols-2 gap-8 items-stretch max-w-5xl mx-auto mb-20">
            {/* Free Plan Card */}
            <article className="relative rounded-3xl border border-slate-200/80 bg-white/70 dark:border-white/[0.08] dark:bg-slate-950/40 backdrop-blur-md p-8 sm:p-10 flex flex-col justify-between transition-all duration-300 hover:shadow-lg">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  {activeRole === "CREATOR" ? "Creators Free" : "Business Starter"}
                </span>
                <h3 className="font-heading text-3xl font-bold mt-2 mb-3 text-slate-950 dark:text-white">
                  {freePlan?.label ?? "Free"}
                </h3>
                <p className="text-sm text-slate-605 dark:text-slate-350 leading-relaxed mb-6">
                  {freePlan?.description ?? "Start with profile, discovery, and basic campaign tools."}
                </p>

                <div className="flex items-baseline mb-8">
                  <span className="text-5xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                    INR 0
                  </span>
                  <span className="text-sm font-medium text-slate-500 ml-2">/ forever</span>
                </div>

                <div className="h-px bg-slate-200 dark:bg-white/10 w-full mb-8" />

                {/* Features list */}
                <ul className="space-y-4 mb-8">
                  {activeFeaturesList.map((feat) => {
                    const hasFeature = typeof feat.free === "boolean" ? feat.free : !!feat.free;
                    return (
                      <li key={feat.name} className="flex items-start gap-3">
                        {hasFeature ? (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            <Check className="size-3.5" />
                          </span>
                        ) : (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-300 dark:bg-slate-900 dark:text-slate-700">
                            <X className="size-3" />
                          </span>
                        )}
                        <div>
                          <p className={`text-sm font-semibold ${hasFeature ? "text-slate-850 dark:text-slate-200" : "text-slate-400 dark:text-slate-600 line-through opacity-50"}`}>
                            {feat.name}
                          </p>
                          {typeof feat.free === "string" && (
                            <p className="text-xs text-slate-500 font-medium mt-0.5">{feat.free}</p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Free CTA Button */}
              <div className="mt-auto pt-4">
                {isDisplayingUserRole && !isPremium ? (
                  <Button disabled className="w-full h-12 rounded-full border border-slate-200 dark:border-white/5 bg-slate-100 text-slate-400 dark:bg-slate-900 dark:text-slate-500 font-semibold cursor-not-allowed">
                    Your Current Plan
                  </Button>
                ) : isPremium && isDisplayingUserRole ? (
                  <Button disabled className="w-full h-12 rounded-full border border-slate-200 dark:border-white/5 bg-slate-100 text-slate-400 dark:bg-slate-900 dark:text-slate-500 font-semibold cursor-not-allowed">
                    Included in Account
                  </Button>
                ) : (
                  <Button asChild className="w-full h-12 rounded-full bg-slate-900 text-white hover:bg-slate-850 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 font-semibold shadow-sm transition-all">
                    <Link href="/register">Get Started Free</Link>
                  </Button>
                )}
              </div>
            </article>

            {/* Premium Plan Card */}
            <article className="relative rounded-3xl border-2 border-primary bg-white/80 dark:bg-slate-950/60 backdrop-blur-md p-8 sm:p-10 flex flex-col justify-between transition-all duration-300 shadow-[0_12px_45px_-10px_rgba(133,92,255,0.2)] dark:shadow-[0_12px_45px_-10px_rgba(133,92,255,0.1)] hover:scale-[1.01]">
              <span className="absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-primary to-violet-600 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-primary/20">
                <Sparkles className="size-3" />
                Early Bird
              </span>

              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  {activeRole === "CREATOR" ? "Creators Premium" : "Business Premium"}
                </span>
                <h3 className="font-heading text-3xl font-bold mt-2 mb-3 text-slate-950 dark:text-white">
                  {activePremiumPlan?.label ?? "Premium"}
                </h3>
                <p className="text-sm text-slate-650 dark:text-slate-350 leading-relaxed mb-6">
                  {activePremiumPlan?.description ?? "Unlock professional features to scale campaigns and grow network trust."}
                </p>

                <div className="flex items-baseline mb-8">
                  <span className="text-5xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                    {formatPrice(activePremiumPlan?.priceInr)}
                  </span>
                  <span className="text-sm font-medium text-slate-500 ml-2">/ month</span>
                </div>

                <div className="h-px bg-primary/20 w-full mb-8" />

                {/* Features list */}
                <ul className="space-y-4 mb-8">
                  {activeFeaturesList.map((feat) => {
                    const hasPremiumFeature = typeof feat.premium === "boolean" ? feat.premium : !!feat.premium;
                    return (
                      <li key={feat.name} className="flex items-start gap-3">
                        {hasPremiumFeature ? (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary dark:bg-primary/20">
                            <Check className="size-3.5" />
                          </span>
                        ) : (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                            <X className="size-3" />
                          </span>
                        )}
                        <div>
                          <p className={`text-sm font-semibold ${hasPremiumFeature ? "text-slate-850 dark:text-slate-200" : "text-slate-400 dark:text-slate-600 line-through opacity-50"}`}>
                            {feat.name}
                          </p>
                          {typeof feat.premium === "string" && (
                            <p className="text-xs text-primary font-medium mt-0.5">{feat.premium}</p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Premium CTA Button */}
              <div className="mt-auto pt-4">
                {isPremium && isDisplayingUserRole ? (
                  <Button asChild className="w-full h-12 rounded-full bg-gradient-to-r from-primary to-violet-600 text-white hover:opacity-95 font-semibold shadow-md shadow-primary/25 transition-all hover:scale-[1.01]">
                    <Link href="/settings?tab=subscriptions">
                      Manage Subscription
                      <ArrowRight className="size-4 ml-2" />
                    </Link>
                  </Button>
                ) : (
                  <Button asChild className="w-full h-12 rounded-full bg-primary text-white hover:bg-primary/90 font-semibold shadow-md shadow-primary/25 transition-all hover:scale-[1.01]">
                    <Link href="/premium/upgrade">
                      {isLoggedIn && isDisplayingUserRole ? "Upgrade to Premium" : "Get Premium"}
                      <Sparkles className="size-4 ml-2" />
                    </Link>
                  </Button>
                )}
              </div>
            </article>
          </div>
        )}

        {/* Separator */}
        <div className="h-px bg-slate-200 dark:bg-white/5 w-full max-w-4xl mx-auto my-16" />

        {/* FAQ Section */}
        <section className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/5 bg-slate-100 dark:bg-slate-900 px-4 py-1.5 text-xs font-semibold text-slate-500 mb-4">
              <HelpCircle className="size-3.5" />
              Frequently Asked Questions
            </span>
            <h2 className="font-heading text-3xl font-bold text-slate-950 dark:text-white">
              Questions before upgrading
            </h2>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-white/10">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-6 first:pt-0 last:pb-0">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-lg font-semibold text-slate-900 dark:text-white hover:text-primary transition-colors">
                  {faq.question}
                  <span className="flex size-8 flex-shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-all group-hover:border-primary/30 group-hover:text-primary group-open:rotate-45 dark:border-white/10 dark:bg-[#0d1a26] dark:text-slate-400">
                    +
                  </span>
                </summary>
                <div className="mt-4 pr-10">
                  <p className="text-base text-slate-655 dark:text-slate-345 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
