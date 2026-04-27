"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  MapPin,
  Package2,
  ShieldCheck,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import {
  resolveCurrentUserSession,
} from "@/features/auth/client-session";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import {
  getOnboardingHref,
  getProductHomeHref,
  hasCompletedOnboarding,
} from "@/features/auth/utils";
import {
  type CreatorCampaign,
  getPremiumFeatureLabels,
} from "@/features/campaigns/data";
import { fromCampaignRecordToCreatorCampaign } from "@/features/campaigns/campaign-api-mappers";
import { useGetCampaignQuery } from "@/redux/features/campaigns/campaignApi";
import { cn } from "@/lib/utils";

type CampaignDetailsState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

const toneClasses = {
  cyan: {
    panel:
      "border-cyan-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(236,254,255,0.92))] dark:border-cyan-300/16 dark:bg-[linear-gradient(180deg,rgba(8,23,38,0.92),rgba(4,14,26,0.94))]",
    glow: "from-cyan-300/24 via-sky-300/12 to-emerald-300/10",
    accent:
      "border-cyan-300/22 bg-cyan-300/10 text-cyan-700 dark:text-cyan-100",
    metric: "text-cyan-700 dark:text-cyan-100",
  },
  amber: {
    panel:
      "border-amber-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,251,235,0.92))] dark:border-amber-300/16 dark:bg-[linear-gradient(180deg,rgba(28,20,12,0.92),rgba(17,11,7,0.94))]",
    glow: "from-amber-300/24 via-orange-300/12 to-cyan-300/10",
    accent:
      "border-amber-300/22 bg-amber-300/10 text-amber-700 dark:text-amber-100",
    metric: "text-amber-700 dark:text-amber-100",
  },
  emerald: {
    panel:
      "border-emerald-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(236,253,245,0.92))] dark:border-emerald-300/16 dark:bg-[linear-gradient(180deg,rgba(8,24,18,0.92),rgba(4,14,12,0.94))]",
    glow: "from-emerald-300/22 via-cyan-300/12 to-sky-300/10",
    accent:
      "border-emerald-300/22 bg-emerald-300/10 text-emerald-700 dark:text-emerald-100",
    metric: "text-emerald-700 dark:text-emerald-100",
  },
  violet: {
    panel:
      "border-violet-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,243,255,0.92))] dark:border-violet-300/16 dark:bg-[linear-gradient(180deg,rgba(18,16,36,0.92),rgba(10,8,24,0.94))]",
    glow: "from-violet-300/22 via-fuchsia-300/12 to-cyan-300/10",
    accent:
      "border-violet-300/22 bg-violet-300/10 text-violet-700 dark:text-violet-100",
    metric: "text-violet-700 dark:text-violet-100",
  },
  rose: {
    panel:
      "border-rose-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,241,242,0.92))] dark:border-rose-300/16 dark:bg-[linear-gradient(180deg,rgba(32,14,22,0.92),rgba(18,7,13,0.94))]",
    glow: "from-rose-300/22 via-fuchsia-300/12 to-amber-300/10",
    accent:
      "border-rose-300/22 bg-rose-300/10 text-rose-700 dark:text-rose-100",
    metric: "text-rose-700 dark:text-rose-100",
  },
} as const;

function CampaignStatePage({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-12 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <section className="space-y-6">
            <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
              {eyebrow}
            </div>
            <div className="space-y-4">
              <h1 className="font-heading max-w-2xl text-5xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-6xl">
                {title}
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                {description}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">{actions}</div>
          </section>

          <section className="rounded-[2.2rem] border border-slate-200/70 bg-white/80 p-6 shadow-[0_40px_120px_rgba(2,6,23,0.35)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
            <div className="space-y-4">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                Campaign details
              </p>
              <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                Full brief, clear CTA, and product context in one place.
              </h2>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                This page is where creators should see the complete campaign brief,
                paid targeting filters, product bundle, and do/don&apos;ts before sending interest.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function formatAgeRange(min: number, max: number) {
  return `${min}-${max} years`;
}

function formatFollowerCount(value?: number) {
  if (!value) {
    return "Not required";
  }

  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1).replace(".0", "")}M+`;
  }

  if (value >= 1000) {
    return `${(value / 1000).toFixed(0)}k+`;
  }

  return `${value}+`;
}

function summarizeDeliverables(card: CreatorCampaign) {
  const entries = [
    {
      label: "Reels",
      value: card.deliverables.reels ? String(card.deliverables.reels) : "0",
    },
    {
      label: "Stories",
      value: card.deliverables.stories ? String(card.deliverables.stories) : "0",
    },
    {
      label: "Posts",
      value: card.deliverables.posts ? String(card.deliverables.posts) : "0",
    },
    {
      label: "YouTube review",
      value: card.deliverables.youtubeReviewSeconds
        ? `${card.deliverables.youtubeReviewSeconds}s`
        : "Not included",
    },
  ];

  return entries;
}

function DetailCard({
  icon: Icon,
  label,
  value,
  hint,
  paid,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  paid?: boolean;
}) {
  return (
    <article className="rounded-[1.5rem] border border-slate-200/70 bg-white/82 p-4 dark:border-white/10 dark:bg-white/[0.05]">
      <div className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
        <Icon className="size-3.5" />
        {label}
        {paid ? (
          <span className="rounded-full border border-amber-300/22 bg-amber-300/10 px-2 py-0.5 text-[0.62rem] text-amber-700 dark:text-amber-100">
            Paid feature
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-sm font-semibold leading-6 text-slate-950 dark:text-white">
        {value}
      </p>
      {hint ? (
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {hint}
        </p>
      ) : null}
    </article>
  );
}

export function CampaignDetailsPage({ campaignId }: { campaignId: string }) {
  const router = useRouter();
  const [state, setState] = useState<CampaignDetailsState>({ status: "loading" });
  const [isInterested, setIsInterested] = useState(false);
  const {
    data: serverCampaign,
    isLoading: isCampaignLoading,
    error: campaignError,
  } = useGetCampaignQuery(campaignId, {
    skip: state.status !== "ready",
  });

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const current = await resolveCurrentUserSession();

        if (!current) {
          if (active) {
            setState({ status: "unauthenticated" });
          }
          return;
        }

        if (!hasCompletedOnboarding(current.user, current.user.systemRole)) {
          if (active) {
            setState({ status: "redirecting" });
          }

          startTransition(() => {
            router.replace(getOnboardingHref(current.user.systemRole));
          });
          return;
        }

        if (current.user.systemRole !== "CREATOR") {
          if (active) {
            setState({ status: "redirecting" });
          }

          startTransition(() => {
            router.replace(getProductHomeHref());
          });
          return;
        }

        if (active) {
          setState({
            status: "ready",
            session: current.session,
            user: current.user,
          });
        }
      } catch (error) {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "We could not open this campaign right now. Please try again.",
          });
        }
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [router]);

  if (state.status === "loading" || (state.status === "ready" && isCampaignLoading && !serverCampaign)) {
    return (
      <CampaignStatePage
        eyebrow="Campaign details"
        title="Opening campaign brief..."
        description="We are checking the session and loading the full campaign details."
        actions={null}
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <CampaignStatePage
        eyebrow="Campaign details"
        title="Routing you into onboarding..."
        description="This page depends on role context, so we are taking you to the right setup flow first."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <CampaignStatePage
        eyebrow="Campaign details"
        title="Campaign details open after sign-in."
        description="This page depends on live role context and profile data, so it only opens with an authenticated session."
        actions={
          <>
            <Button
              className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
              onClick={() => router.push("/login")}
            >
              Sign in
            </Button>
            <Button
              variant="ghost"
              className="rounded-full border border-slate-200/70 bg-white/80 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
              onClick={() => router.push("/register")}
            >
              Create account
            </Button>
          </>
        }
      />
    );
  }

  if (state.status === "error") {
    return (
      <CampaignStatePage
        eyebrow="Campaign details"
        title="We could not open this campaign."
        description={state.message}
        actions={
          <>
            <Button
              className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
              onClick={() => window.location.reload()}
            >
              Try again
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full border border-slate-200/70 bg-white/80 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
            >
              <Link href={getProductHomeHref()}>Go to Discover</Link>
            </Button>
          </>
        }
      />
    );
  }

  if (state.status === "ready" && campaignError && !serverCampaign) {
    const status = (campaignError as { status?: number }).status;
    const message =
      (campaignError as { data?: { message?: string } })?.data?.message ??
      "We could not load this campaign right now.";

    if (status && status !== 404) {
      return (
        <CampaignStatePage
          eyebrow="Campaign details"
          title="We could not open this campaign."
          description={message}
          actions={
            <Button
              className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
              onClick={() => window.location.reload()}
            >
              Try again
            </Button>
          }
        />
      );
    }
  }

  if (!serverCampaign) {
    return (
      <CampaignStatePage
        eyebrow="Campaign details"
        title="Campaign not found."
        description="The brief you opened may have moved or is no longer available."
        actions={
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
            <Link href="/campaigns">Back to campaigns</Link>
          </Button>
        }
      />
    );
  }

  const campaign = fromCampaignRecordToCreatorCampaign(serverCampaign);
  const tone = toneClasses[campaign.tone];
  const premiumFeatureLabels = getPremiumFeatureLabels(campaign);
  const deliverables = summarizeDeliverables(campaign);

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-violet-400/12 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1280px] px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <Button
            asChild
            variant="ghost"
            className="rounded-full border border-slate-200/70 bg-white/82 px-4 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
          >
            <Link href="/campaigns">
              <ArrowLeft className="size-4" />
              Back to campaigns
            </Link>
          </Button>
          <span className="rounded-full border border-slate-200/70 bg-white/82 px-4 py-2 text-sm text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
            Full campaign details
          </span>
        </div>

        <section
          className={cn(
            "relative overflow-hidden rounded-[2.3rem] border p-6 shadow-[0_30px_90px_rgba(2,6,23,0.18)] backdrop-blur-2xl",
            tone.panel,
          )}
        >
          <div
            className={cn(
              "absolute inset-x-0 top-0 h-36 bg-gradient-to-br opacity-90",
              tone.glow,
            )}
          />
          <div className="relative space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-slate-200/70 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100">
                    {campaign.brand}
                  </span>
                  <span className={cn("rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]", tone.accent)}>
                    {campaign.visibility}
                  </span>
                  {premiumFeatureLabels.length ? (
                    <span className="rounded-full border border-slate-200/70 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
                      {premiumFeatureLabels.join(" • ")}
                    </span>
                  ) : null}
                </div>
                <h1 className="font-heading max-w-4xl text-5xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-6xl">
                  {campaign.campaignName}
                </h1>
                <p className="max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                  {campaign.campaignNote}
                </p>
              </div>

              <div className="min-w-[9rem] rounded-[1.45rem] border border-slate-200/70 bg-white/84 px-4 py-3 text-right dark:border-white/10 dark:bg-white/[0.06]">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                  Match score
                </p>
                <p className={cn("font-heading mt-2 text-3xl font-semibold tracking-[-0.05em]", tone.metric)}>
                  {campaign.matchScore}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[campaign.campaignType, campaign.contentType, campaign.gender].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-slate-200/70 bg-white/82 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.06fr_0.94fr]">
          <div className="space-y-6">
            <section className="rounded-[2rem] border border-slate-200/70 bg-white/82 p-6 shadow-[0_20px_60px_rgba(2,6,23,0.1)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="space-y-2">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Campaign setup
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  Creator targeting and campaign controls
                </h2>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <DetailCard
                  icon={MapPin}
                  label="Influencer location"
                  value={campaign.influencerLocation ?? "Open geography"}
                  hint={
                    campaign.influencerLocation
                      ? "This campaign is using location targeting."
                      : "This campaign is visible across the full creator market."
                  }
                  paid={Boolean(campaign.influencerLocation)}
                />
                <DetailCard
                  icon={Users}
                  label="Number of influencers needed"
                  value={`${campaign.influencerCount} creators`}
                />
                <DetailCard
                  icon={Target}
                  label="Niche"
                  value={campaign.niche ?? "Open niche"}
                  paid={Boolean(campaign.niche)}
                />
                <DetailCard
                  icon={CircleDollarSign}
                  label="Campaign budget"
                  value={campaign.campaignBudget ?? "Optional / not disclosed"}
                />
                <DetailCard
                  icon={Users}
                  label="Min followers"
                  value={formatFollowerCount(campaign.minFollowers)}
                  paid={Boolean(campaign.minFollowers)}
                />
                <DetailCard
                  icon={Clock3}
                  label="Max applicants at a time"
                  value={
                    campaign.maxApplicants ? `${campaign.maxApplicants} applicants` : "No cap"
                  }
                  paid={Boolean(campaign.maxApplicants)}
                />
                <DetailCard
                  icon={Target}
                  label="Age group"
                  value={formatAgeRange(campaign.ageGroup.min, campaign.ageGroup.max)}
                />
                <DetailCard
                  icon={ShieldCheck}
                  label="Application window"
                  value={campaign.applicationWindow}
                />
              </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200/70 bg-white/82 p-6 shadow-[0_20px_60px_rgba(2,6,23,0.1)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="space-y-2">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Deliverables
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  What this campaign expects from creators
                </h2>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {deliverables.map((item) => (
                  <article
                    key={item.label}
                    className="rounded-[1.5rem] border border-slate-200/70 bg-slate-100/90 p-4 dark:border-white/10 dark:bg-slate-950/30"
                  >
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                      {item.label}
                    </p>
                    <p className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {item.value}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {campaign.freeProduct ? (
              <section className="rounded-[2rem] border border-slate-200/70 bg-white/82 p-6 shadow-[0_20px_60px_rgba(2,6,23,0.1)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
                <div className="space-y-2">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    Free product
                  </p>
                  <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    Product bundle included in the campaign
                  </h2>
                </div>

                <div className="mt-5 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
                  <div className="overflow-hidden rounded-[1.7rem] border border-slate-200/70 bg-slate-100/90 dark:border-white/10 dark:bg-slate-950/30">
                    <Image
                      src={campaign.freeProduct.imageUrl}
                      alt={campaign.freeProduct.name}
                      width={900}
                      height={700}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="rounded-[1.7rem] border border-slate-200/70 bg-white/70 p-5 dark:border-white/10 dark:bg-white/[0.05]">
                    <div className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                      <Package2 className="size-3.5" />
                      Product detail
                    </div>
                    <h3 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {campaign.freeProduct.name}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                      {campaign.freeProduct.description}
                    </p>
                  </div>
                </div>
              </section>
            ) : null}

            <section className="rounded-[2rem] border border-slate-200/70 bg-white/82 p-6 shadow-[0_20px_60px_rgba(2,6,23,0.1)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="space-y-2">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Do&apos;s and don&apos;ts
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  Creative guardrails for the brief
                </h2>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <article className="rounded-[1.7rem] border border-emerald-200/70 bg-emerald-50/80 p-5 dark:border-emerald-300/16 dark:bg-emerald-400/8">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-100">
                    Do
                  </p>
                  <div className="mt-4 space-y-3">
                    {campaign.dos.map((item) => (
                      <div key={item} className="flex gap-3">
                        <CheckCircle2 className="mt-0.5 size-4 text-emerald-600 dark:text-emerald-300" />
                        <p className="text-sm leading-6 text-slate-700 dark:text-slate-200">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="rounded-[1.7rem] border border-rose-200/70 bg-rose-50/80 p-5 dark:border-rose-300/16 dark:bg-rose-400/8">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-rose-700 dark:text-rose-100">
                    Don&apos;t
                  </p>
                  <div className="mt-4 space-y-3">
                    {campaign.donts.map((item) => (
                      <div key={item} className="flex gap-3">
                        <Target className="mt-0.5 size-4 text-rose-600 dark:text-rose-300" />
                        <p className="text-sm leading-6 text-slate-700 dark:text-slate-200">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              </div>
            </section>
          </div>

          <aside className="xl:sticky xl:top-24 xl:self-start">
            <div className="space-y-6 rounded-[2rem] border border-slate-200/70 bg-white/84 p-6 shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.05]">
              <div className="space-y-2">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Creator action
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  Send interest if this brief fits your audience and content style.
                </h2>
              </div>

              <div className="grid gap-3">
                <DetailCard
                  icon={CircleDollarSign}
                  label="Budget"
                  value={campaign.campaignBudget ?? "Optional / not disclosed"}
                />
                <DetailCard
                  icon={Users}
                  label="Influencers needed"
                  value={`${campaign.influencerCount} creators`}
                />
                <DetailCard
                  icon={Clock3}
                  label="Response timing"
                  value={campaign.applicationWindow}
                />
              </div>

              <div className="rounded-[1.5rem] border border-slate-200/70 bg-slate-100/90 p-4 dark:border-white/10 dark:bg-slate-950/30">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                  Paid targeting used
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {premiumFeatureLabels.length ? (
                    premiumFeatureLabels.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-slate-200/70 bg-white/84 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
                      >
                        {item}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-slate-600 dark:text-slate-300">
                      This campaign is running as an open call without premium filters.
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button
                  className={cn(
                    "h-12 rounded-full text-slate-950 hover:opacity-95",
                    isInterested
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/18 dark:text-emerald-100"
                      : "bg-white hover:bg-cyan-50",
                  )}
                  onClick={() => setIsInterested((current) => !current)}
                >
                  {isInterested ? (
                    <>
                      <CheckCircle2 className="size-4" />
                      Interest sent
                    </>
                  ) : (
                    <>
                      Send interest
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </Button>

                <Button
                  asChild
                  variant="ghost"
                  className="rounded-full border border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
                >
                  <Link href="/campaigns">Back to campaign feed</Link>
                </Button>

              </div>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
