"use client";

import {
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import { CampaignSummaryCard } from "@/features/campaigns/components/campaign-summary-card";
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
  creatorCampaignModes,
  type CampaignMode,
  type CreatorCampaign,
} from "@/features/campaigns/data";
import { fromCampaignRecordToCreatorCampaign } from "@/features/campaigns/campaign-api-mappers";
import { useSearchCampaignsQuery } from "@/redux/features/campaigns/campaignApi";
import { cn } from "@/lib/utils";

type CampaignsState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

function getCampaignFeedErrorMessage(error: unknown) {
  const status = (error as { status?: number | string } | undefined)?.status;

  if (status === 404) {
    return "Live campaigns are not available right now. Please try again shortly.";
  }

  const message = (error as { data?: { message?: string } } | undefined)?.data?.message;
  if (!message) {
    return "We could not load live campaigns right now. Please try again.";
  }

  if (/cannot get\s+\/api\//i.test(message) || /not found/i.test(message)) {
    return "Live campaigns are not available right now. Please try again shortly.";
  }

  return message;
}

function CampaignsStatePage({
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

          <section className="grid gap-4 rounded-[2.3rem] border border-slate-200/70 bg-white/80 p-5 shadow-[0_40px_120px_rgba(2,6,23,0.35)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] sm:grid-cols-2">
            {[
              {
                label: "Compact feed",
                title: "The listing card stays small so creators can scan more campaigns without feeling boxed into a job board.",
              },
              {
                label: "Full brief",
                title: "Every campaign opens into a details page with product, deliverables, paid filters, and brand rules.",
              },
              {
                label: "Paid controls",
                title: "Location, niche, min followers, and applicant caps turn into premium brand routing controls.",
              },
              {
                label: "CTA",
                title: "Send interest stays prominent from both the feed card and the campaign details page.",
              },
            ].map((item) => (
              <article key={item.label} className="rounded-[1.7rem] app-deep-card p-5">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  {item.label}
                </p>
                <p className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  {item.title}
                </p>
              </article>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}

function CreatorCampaignCardView({
  card,
  isInterested,
  onToggleInterest,
}: {
  card: CreatorCampaign;
  isInterested: boolean;
  onToggleInterest: (id: string) => void;
}) {
  return (
    <CampaignSummaryCard
      card={card}
      secondaryAction={
        <Button
          asChild
          variant="ghost"
          className="rounded-full border border-slate-200/70 bg-white/84 px-4 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
        >
          <Link href={`/campaigns/campaign-details/${card.id}`}>View details</Link>
        </Button>
      }
      primaryAction={
        <Button
          className={cn(
            "rounded-full px-5 text-slate-950 hover:opacity-95",
            isInterested
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/18 dark:text-emerald-100"
              : "bg-white hover:bg-cyan-50",
          )}
          onClick={() => onToggleInterest(card.id)}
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
      }
    />
  );
}

function CreatorCampaignView({
  campaigns,
  activeMode,
  interestedIds,
  onModeChange,
  onToggleInterest,
}: {
  campaigns: CreatorCampaign[];
  activeMode: CampaignMode;
  interestedIds: Set<string>;
  onModeChange: (mode: CampaignMode) => void;
  onToggleInterest: (id: string) => void;
}) {
  const activeModeMeta =
    creatorCampaignModes.find((mode) => mode.value === activeMode) ??
    creatorCampaignModes[0];

  const filteredCampaigns = useMemo(
    () => campaigns.filter((card) => card.modes.includes(activeMode)),
    [activeMode, campaigns],
  );

  return (
    <div className="space-y-8 py-6">
      <section className="space-y-4">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="space-y-2">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
              View mode
            </p>
            <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
              {activeModeMeta.label}
            </h2>
            <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              {activeModeMeta.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {creatorCampaignModes.map((mode) => (
              <button
                key={mode.value}
                type="button"
                onClick={() => {
                  startTransition(() => {
                    onModeChange(mode.value);
                  });
                }}
                className={cn(
                  "rounded-full border px-4 py-2.5 text-sm transition",
                  activeMode === mode.value
                    ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 shadow-[0_14px_28px_rgba(34,211,238,0.08)] dark:text-cyan-50"
                    : "border-slate-200/70 bg-white/80 text-slate-600 hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white",
                )}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[1.6rem] border border-slate-200/70 bg-white/75 px-4 py-3 text-sm text-slate-600 shadow-[0_16px_44px_rgba(2,6,23,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
          Showing <span className="font-semibold text-slate-950 dark:text-white">{filteredCampaigns.length}</span> campaigns in <span className="font-semibold text-slate-950 dark:text-white">{activeModeMeta.label}</span>.
        </div>
      </section>

      <section className="space-y-5">
        {filteredCampaigns.length ? (
          filteredCampaigns.map((card) => (
            <CreatorCampaignCardView
              key={card.id}
              card={card}
              isInterested={interestedIds.has(card.id)}
              onToggleInterest={onToggleInterest}
            />
          ))
        ) : (
          <div className="rounded-[2rem] border border-slate-200/70 bg-white/80 p-8 text-center shadow-[0_30px_90px_rgba(2,6,23,0.2)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
              No campaigns in this view
            </p>
            <h3 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
              Try another mode to pull in a different brief mix.
            </h3>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
              Open calls, premium-targeted campaigns, and closing-soon campaigns each
              carry a different visibility rule.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export function CampaignsPage() {
  const router = useRouter();
  const [state, setState] = useState<CampaignsState>({ status: "loading" });
  const [activeMode, setActiveMode] = useState<CampaignMode>("FOR_YOU");
  const [interestedIds, setInterestedIds] = useState<Set<string>>(new Set());
  const {
    data: searchResult,
    isLoading: isCampaignsLoading,
    error: campaignsError,
  } = useSearchCampaignsQuery(
    { page: 1, limit: 24, status: "OPEN" },
    { skip: state.status !== "ready" },
  );
  const campaigns = useMemo(
    () => (searchResult?.data ?? []).map(fromCampaignRecordToCreatorCampaign),
    [searchResult],
  );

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
                : "We could not open campaigns right now. Please try again.",
          });
        }
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [router]);

  if (state.status === "loading") {
    return (
      <CampaignsStatePage
        eyebrow="Campaign market"
        title="Opening campaigns..."
        description="We are checking the session and loading the creator-aware campaign surface."
        actions={null}
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <CampaignsStatePage
        eyebrow="Campaign market"
        title="Routing you into onboarding..."
        description="Campaign discovery depends on role context, so we are taking you to the right setup flow first."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <CampaignsStatePage
        eyebrow="Campaign market"
        title="Campaigns open after sign-in."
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
      <CampaignsStatePage
        eyebrow="Campaign market"
        title="We could not open campaigns."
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

  if (state.status === "ready" && campaignsError) {
    const message = getCampaignFeedErrorMessage(campaignsError);
    return (
      <CampaignsStatePage
        eyebrow="Campaign market"
        title="We could not load live campaigns."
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

  if (state.status === "ready" && isCampaignsLoading && campaigns.length === 0) {
    return (
      <CampaignsStatePage
        eyebrow="Campaign market"
        title="Loading live campaigns..."
        description="We are pulling the latest creator-visible campaigns from the server."
        actions={null}
      />
    );
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-violet-400/12 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1280px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <CreatorCampaignView
          campaigns={campaigns}
          activeMode={activeMode}
          interestedIds={interestedIds}
          onModeChange={setActiveMode}
          onToggleInterest={(id) => {
            setInterestedIds((current) => {
              const next = new Set(current);
              if (next.has(id)) {
                next.delete(id);
              } else {
                next.add(id);
              }
              return next;
            });
          }}
        />
      </div>
    </main>
  );
}
