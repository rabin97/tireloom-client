"use client";

import {
  ArrowRight,
  Building2,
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
  getWorkspaceHref,
  hasCompletedOnboarding,
} from "@/features/auth/utils";
import {
  buildCampaignExperience,
  creatorCampaignModes,
  type CampaignExperience,
  type CampaignMode,
  type CampaignStat,
  type CreatorCampaign,
} from "@/features/campaigns/data";
import { cn } from "@/lib/utils";

type CampaignsState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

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

function StatCard({ stat }: { stat: CampaignStat }) {
  const Icon = stat.icon;

  return (
    <article className="rounded-[1.8rem] border border-slate-200/70 bg-white/80 p-5 shadow-[0_18px_48px_rgba(2,6,23,0.12)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 p-2 text-cyan-700 dark:text-cyan-50">
        <Icon className="size-4" />
      </div>
      <p className="mt-4 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
        {stat.label}
      </p>
      <p className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
        {stat.value}
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
        {stat.detail}
      </p>
    </article>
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
  experience,
  activeMode,
  interestedIds,
  onModeChange,
  onToggleInterest,
}: {
  experience: Extract<CampaignExperience, { kind: "creator" }>;
  activeMode: CampaignMode;
  interestedIds: Set<string>;
  onModeChange: (mode: CampaignMode) => void;
  onToggleInterest: (id: string) => void;
}) {
  const activeModeMeta =
    creatorCampaignModes.find((mode) => mode.value === activeMode) ??
    creatorCampaignModes[0];

  const filteredCampaigns = useMemo(
    () =>
      experience.campaigns.filter((card) => card.modes.includes(activeMode)),
    [activeMode, experience.campaigns],
  );

  return (
    <div className="space-y-8 py-6">
      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr] xl:items-start">
        <div className="space-y-4">
          <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
            Creator campaign market
          </div>
          <div className="space-y-4">
            <h1 className="font-heading max-w-4xl text-5xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-6xl">
              {experience.title}
            </h1>
            <p className="max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              {experience.description}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {experience.stats.map((stat) => (
            <StatCard key={stat.label} stat={stat} />
          ))}
        </div>
      </section>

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

function OperatorCampaignView({
  user,
  experience,
}: {
  user: CurrentUser;
  experience: Extract<CampaignExperience, { kind: "operator" }>;
}) {
  const workspaceHref = getWorkspaceHref(user);

  return (
    <section className="grid gap-6 py-8 xl:grid-cols-[1.05fr_0.95fr] xl:items-start">
      <div className="space-y-6">
        <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 shadow-[0_14px_28px_rgba(34,211,238,0.08)] dark:text-cyan-50">
          {experience.roleLabel}
        </div>

        <div className="space-y-4">
          <h1 className="font-heading max-w-4xl text-5xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-6xl">
            {experience.title}
          </h1>
          <p className="max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">
            {experience.description}
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {experience.stats.map((stat) => (
            <StatCard key={stat.label} stat={stat} />
          ))}
        </div>
      </div>

      <aside className="relative overflow-hidden rounded-[2.2rem] border border-slate-200/70 bg-white/82 p-6 shadow-[0_30px_90px_rgba(2,6,23,0.18)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-br from-cyan-300/24 via-violet-300/14 to-emerald-300/12" />
        <div className="relative space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                Operator handoff
              </p>
              <h2 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                Open Workspace for campaign lifecycle control.
              </h2>
            </div>
            <div className="flex size-12 items-center justify-center rounded-[1.1rem] border border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50">
              <Building2 className="size-5" />
            </div>
          </div>

          <div className="space-y-3">
            {experience.points.map((point) => (
              <div
                key={point}
                className="rounded-[1.5rem] border border-slate-200/70 bg-slate-100/90 px-4 py-4 dark:border-white/10 dark:bg-slate-950/30"
              >
                <p className="text-sm leading-6 text-slate-700 dark:text-slate-200">
                  {point}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
              <Link href={workspaceHref}>
                Open workspace
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full border border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
            >
              <Link href={getProductHomeHref()}>Back to Pulse</Link>
            </Button>
          </div>
        </div>
      </aside>
    </section>
  );
}

export function CampaignsPage() {
  const router = useRouter();
  const [state, setState] = useState<CampaignsState>({ status: "loading" });
  const [activeMode, setActiveMode] = useState<CampaignMode>("FOR_YOU");
  const [interestedIds, setInterestedIds] = useState<Set<string>>(new Set());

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
              <Link href={getProductHomeHref()}>Go to Pulse</Link>
            </Button>
          </>
        }
      />
    );
  }

  const experience = buildCampaignExperience(state.user);

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-violet-400/12 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1280px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        {experience.kind === "creator" ? (
          <CreatorCampaignView
            experience={experience}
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
        ) : (
          <OperatorCampaignView user={state.user} experience={experience} />
        )}
      </div>
    </main>
  );
}
