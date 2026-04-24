"use client";

import {
  Bell,
  Compass,
  FileText,
  LogOut,
  MessageSquareMore,
  Search,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useDeferredValue,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import { ApiError, fetchCurrentUser } from "@/features/auth/api";
import { resolveAuthSession } from "@/features/auth/client-session";
import { deleteSessionSafe } from "@/lib/session";
import {
  getOnboardingHref,
  getProductHomeHref,
  getWorkspaceHref,
  hasCompletedOnboarding,
} from "@/features/auth/utils";
import {
  buildCampaignExperience,
  campaignModes,
  type CampaignCard,
  type CampaignMode,
} from "@/features/campaigns/data";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/mode-toggle";

type CampaignsState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

const toneClasses = {
  cyan: {
    chip: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50",
    panel:
      "border-cyan-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(236,254,255,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_36%)] dark:border-cyan-300/16 dark:bg-[linear-gradient(180deg,rgba(10,20,40,0.9),rgba(4,9,20,0.92))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.2),transparent_36%)]",
    metric: "text-cyan-700 dark:text-cyan-100",
  },
  amber: {
    chip: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:text-amber-50",
    panel:
      "border-amber-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,251,235,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.16),transparent_36%)] dark:border-amber-300/16 dark:bg-[linear-gradient(180deg,rgba(18,20,34,0.9),rgba(7,9,18,0.94))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.2),transparent_36%)]",
    metric: "text-amber-700 dark:text-amber-100",
  },
  emerald: {
    chip: "border-emerald-300/18 bg-emerald-300/10 text-emerald-700 dark:text-emerald-50",
    panel:
      "border-emerald-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(236,253,245,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(74,222,128,0.16),transparent_36%)] dark:border-emerald-300/16 dark:bg-[linear-gradient(180deg,rgba(10,20,40,0.9),rgba(3,10,18,0.92))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(74,222,128,0.18),transparent_36%)]",
    metric: "text-emerald-700 dark:text-emerald-100",
  },
  violet: {
    chip: "border-violet-300/18 bg-violet-300/10 text-violet-700 dark:text-violet-50",
    panel:
      "border-violet-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(245,243,255,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(167,139,250,0.16),transparent_36%)] dark:border-violet-300/16 dark:bg-[linear-gradient(180deg,rgba(14,18,36,0.9),rgba(6,8,20,0.94))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(167,139,250,0.2),transparent_36%)]",
    metric: "text-violet-700 dark:text-violet-100",
  },
  rose: {
    chip: "border-rose-300/18 bg-rose-300/10 text-rose-700 dark:text-rose-50",
    panel:
      "border-rose-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,241,242,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(251,113,133,0.14),transparent_36%)] dark:border-rose-300/16 dark:bg-[linear-gradient(180deg,rgba(18,18,34,0.9),rgba(6,8,18,0.94))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(251,113,133,0.18),transparent_36%)]",
    metric: "text-rose-700 dark:text-rose-100",
  },
} as const;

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

          <section className="grid gap-4 rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_40px_120px_rgba(2,6,23,0.35)] backdrop-blur-2xl sm:grid-cols-2">
            {[
              {
                label: "Pipeline",
                title: "See campaign motion without trapping the team in a spreadsheet grid.",
              },
              {
                label: "Matches",
                title: "Keep fit signals and shortlist quality visible where decisions happen.",
              },
              {
                label: "Active",
                title: "Bring delivery, revisions, and approvals back into one operating surface.",
              },
              {
                label: "Reports",
                title: "Treat closed work as future proof, not archived admin residue.",
              },
            ].map((item) => (
              <article
                key={item.label}
                className="rounded-[1.7rem] app-deep-card p-5"
              >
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

function CampaignDock({
  identity,
  roleLabel,
  workspaceHref,
  query,
  onQueryChange,
  onSignOut,
}: {
  identity: string;
  roleLabel: string;
  workspaceHref: string;
  query: string;
  onQueryChange: (value: string) => void;
  onSignOut: () => void;
}) {
  const navItems = [
    { label: "Pulse", href: getProductHomeHref(), active: false },
    { label: "Campaigns", href: "/campaigns", active: true },
    { label: "Inbox", href: "/inbox", active: false },
    { label: "Workspace", href: workspaceHref, active: false },
    { label: "Profile", href: "/profile", active: false },
  ] as const;

  return (
    <header className="sticky top-4 z-30">
      <div className="rounded-[2rem] app-chrome px-4 py-3 sm:px-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-cyan-300 via-blue-500 to-teal-300 text-sm font-bold text-slate-950 shadow-[0_14px_32px_rgba(34,211,238,0.28)]">
                F
              </div>
              <div>
                <p className="font-heading text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                  Tierloom
                </p>
                <p className="text-xs tracking-[0.08em] text-slate-500 dark:text-slate-400">
                  campaigns command center
                </p>
              </div>
            </Link>

            <nav className="app-nav-track hidden items-center gap-1 rounded-full p-1 lg:flex">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn("app-nav-item", item.active && "app-nav-item-active")}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex flex-1 flex-col gap-3 lg:flex-row lg:items-center lg:justify-end">
            <label className="app-search group flex h-11 min-w-0 flex-1 items-center gap-3 rounded-full px-4 transition lg:max-w-md">
              <Search className="app-search-icon size-4" />
              <input
                className="app-search-input"
                type="search"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Search campaigns, creators, briefs, results…"
              />
            </label>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <div className="app-identity-chip rounded-full px-4 py-2.5 text-right">
                <p className="text-sm font-medium text-slate-950 dark:text-white">{identity}</p>
                <p className="text-xs tracking-[0.08em] text-slate-500 dark:text-slate-400">
                  {roleLabel}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <ModeToggle />
                <Button
                  asChild
                  size="icon"
                  variant="ghost"
                  aria-label="Open inbox"
                  className="app-icon-button rounded-full"
                >
                  <Link href="/inbox">
                    <MessageSquareMore className="size-4" />
                  </Link>
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Open notifications"
                  className="app-icon-button rounded-full"
                >
                  <Bell className="size-4" />
                </Button>
                <Button
                  size="sm"
                  className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
                  onClick={onSignOut}
                >
                  <LogOut className="size-4" />
                  Sign out
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function getChipClasses(chip: string): string {
  const lower = chip.toLowerCase();

  if (lower.includes("review") || lower.includes("in review")) {
    return "border-blue-200/60 dark:border-blue-300/20 bg-blue-50/80 dark:bg-blue-950/30 text-blue-700 dark:text-blue-200";
  }
  if (lower.includes("invite") || lower.includes("invited")) {
    return "border-cyan-200/60 dark:border-cyan-300/20 bg-cyan-50/80 dark:bg-cyan-950/30 text-cyan-700 dark:text-cyan-200";
  }
  if (lower.includes("live") || lower.includes("completed")) {
    return "border-emerald-200/60 dark:border-emerald-300/20 bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-200";
  }
  if (lower.includes("blocked")) {
    return "border-rose-200/60 dark:border-rose-300/20 bg-rose-50/80 dark:bg-rose-950/30 text-rose-700 dark:text-rose-200";
  }
  if (["instagram", "youtube", "tiktok", "linkedin"].some((p) => lower.includes(p))) {
    return "border-slate-300/60 dark:border-white/20 bg-white/88 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200";
  }

  return "border-slate-200/70 dark:border-white/10 bg-white/88 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200";
}

function CampaignPrimarySignal({ card }: { card: CampaignCard }) {
  const { modes, metricValue, tone } = card;

  if (metricValue.includes("%") && modes.includes("MATCHES")) {
    const pct = parseInt(metricValue) || 0;
    return (
      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-500 dark:text-slate-400">Fit</span>
        <div className="h-1.5 flex-1 rounded-full bg-slate-200/60 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-cyan-400 dark:bg-cyan-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="text-xs font-semibold text-cyan-700 dark:text-cyan-200">
          {metricValue}
        </span>
      </div>
    );
  }

  if (modes.includes("REPORTS") && !modes.includes("ACTIVE")) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/60 dark:border-emerald-300/20 bg-emerald-50/80 dark:bg-emerald-950/30 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-200">
        {metricValue}
      </div>
    );
  }

  if (modes.includes("ACTIVE")) {
    if (tone === "rose") {
      return (
        <div className="rounded-[0.9rem] border border-rose-200/60 dark:border-rose-300/20 bg-rose-50/80 dark:bg-rose-950/30 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-200">
          ⚡ {metricValue}
        </div>
      );
    }
    if (tone === "emerald") {
      return (
        <div className="rounded-[0.9rem] border border-emerald-200/60 dark:border-emerald-300/20 bg-emerald-50/80 dark:bg-emerald-950/30 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-200">
          ✓ {metricValue}
        </div>
      );
    }
    if (tone === "violet") {
      return (
        <div className="rounded-[0.9rem] border border-violet-200/60 dark:border-violet-300/20 bg-violet-50/80 dark:bg-violet-950/30 px-3 py-2 text-xs font-semibold text-violet-700 dark:text-violet-200">
          ◷ {metricValue}
        </div>
      );
    }
    return (
      <div className="rounded-[0.9rem] border border-slate-200/60 dark:border-slate-300/20 bg-slate-50/80 dark:bg-slate-950/30 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
        ● {metricValue}
      </div>
    );
  }

  return null;
}

function CampaignCardView({ card }: { card: CampaignCard }) {
  const tone = toneClasses[card.tone];

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-[1.8rem] border p-5 shadow-[0_24px_70px_rgba(2,6,23,0.18)]",
        "before:absolute before:inset-0 before:opacity-90",
        tone.panel,
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.02),transparent_40%)]" />
      <div className="relative space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              {card.partner}
            </p>
            <h3 className="font-heading text-[1.55rem] font-semibold leading-[1.08] tracking-[-0.035em] text-slate-950 dark:text-white">
              {card.title}
            </h3>
          </div>
          <span className={cn("rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]", tone.chip)}>
            {card.metricLabel}
          </span>
        </div>

        <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">{card.summary}</p>

        <CampaignPrimarySignal card={card} />

        <div className="rounded-[1.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            {card.metricLabel}
          </p>
          <p className={cn("mt-2 text-sm font-semibold uppercase tracking-[0.12em]", tone.metric)}>
            {card.metricValue}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {card.chips.map((chip) => (
            <span
              key={chip}
              className={cn("rounded-full border px-3 py-1.5 text-xs font-medium", getChipClasses(chip))}
            >
              {chip}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export function CampaignsPage() {
  const router = useRouter();
  const [state, setState] = useState<CampaignsState>({ status: "loading" });
  const [activeMode, setActiveMode] = useState<CampaignMode>("PIPELINE");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const session = await resolveAuthSession();

      if (!session) {
        if (active) {
          setState({ status: "unauthenticated" });
        }
        return;
      }

      try {
        const user = await fetchCurrentUser(session.accessToken);

        if (!hasCompletedOnboarding(user, user.systemRole)) {
          if (active) {
            setState({ status: "redirecting" });
          }

          startTransition(() => {
            router.replace(getOnboardingHref(user.systemRole));
          });
          return;
        }

        if (active) {
          setState({ status: "ready", session, user });
        }
      } catch (error) {
        if (error instanceof ApiError && error.statusCode === 401) {
          await deleteSessionSafe();
          if (active) {
            setState({ status: "unauthenticated" });
          }
          return;
        }

        if (active) {
          setState({
            status: "error",
            message:
              error instanceof ApiError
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
        eyebrow="Campaign command center"
        title="Opening campaigns…"
        description="We are checking the session and loading the role-aware campaign surface."
        actions={null}
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <CampaignsStatePage
        eyebrow="Campaign command center"
        title="Routing you into onboarding…"
        description="Campaign operations open once the role profile is ready, so we are taking you to the correct setup flow."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <CampaignsStatePage
        eyebrow="Campaign command center"
        title="Campaigns opens after sign-in."
        description="This page depends on role context and live profile/workspace data, so it only opens with an authenticated session."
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
              className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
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
        eyebrow="Campaign command center"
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
              className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
            >
              <Link href={getProductHomeHref()}>Go to Pulse</Link>
            </Button>
          </>
        }
      />
    );
  }

  const experience = buildCampaignExperience(state.user);
  const activeModeMeta =
    campaignModes.find((mode) => mode.value === activeMode) ?? campaignModes[0];
  const lanes = experience.lanes
    .map((lane) => ({
      ...lane,
      cards: lane.cards.filter((card) => {
        if (!card.modes.includes(activeMode)) {
          return false;
        }

        if (!deferredQuery) {
          return true;
        }

        const haystack = [card.title, card.partner, card.summary, ...card.chips]
          .join(" ")
          .toLowerCase();

        return haystack.includes(deferredQuery);
      }),
    }))
    .filter((lane) => lane.cards.length > 0);

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-violet-400/12 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1280px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <CampaignDock
          identity={state.user.username.startsWith("@") ? state.user.username : `@${state.user.username}`}
          roleLabel={experience.roleLabel}
          workspaceHref={getWorkspaceHref(state.user)}
          query={query}
          onQueryChange={setQuery}
          onSignOut={async () => {
            await deleteSessionSafe();
            startTransition(() => {
              router.push("/login");
            });
          }}
        />

        <section className="grid gap-6 py-8 xl:grid-cols-[1.05fr_0.95fr] xl:items-start">
          <div className="space-y-6">
            <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50 shadow-[0_14px_28px_rgba(34,211,238,0.08)]">
              {experience.kicker}
            </div>

            <div className="space-y-5">
              <h1 className="font-heading max-w-4xl text-5xl font-semibold tracking-[-0.06em] text-slate-950 dark:text-white sm:text-6xl xl:text-7xl">
                {experience.title}
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                {experience.description}
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {experience.stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <article
                    key={stat.label}
                    className="rounded-[1.8rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_22px_60px_rgba(2,6,23,0.22)] backdrop-blur-xl"
                  >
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
              })}
            </div>
          </div>

          <aside className="relative overflow-hidden rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl">
            <div
              className={cn(
                "absolute inset-x-0 top-0 h-44 bg-gradient-to-br opacity-85",
                experience.roleAccent,
              )}
            />
            <div className="relative space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    Action panel
                  </p>
                  <h2 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    {experience.actionPanelTitle}
                  </h2>
                </div>
                <div className="flex size-13 items-center justify-center rounded-[1.25rem] border border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50">
                  <Sparkles className="size-5" />
                </div>
              </div>

              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                {experience.actionPanelBody}
              </p>

              <div className="grid gap-3">
                {experience.actions.map((action) => {
                  const Icon = action.icon;

                  return (
                    <div
                      key={action.label}
                      className="rounded-[1.6rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/32 px-4 py-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex size-10 items-center justify-center rounded-[1rem] border border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50">
                          <Icon className="size-4" />
                        </div>
                        <div>
                          <p className="font-heading text-xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                            {action.label}
                          </p>
                          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                            {action.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </section>

        <section className="py-4">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div className="space-y-2">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                Campaign mode
              </p>
              <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                {activeModeMeta.label}
              </h2>
              <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                {activeModeMeta.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {campaignModes.map((mode) => (
                <button
                  key={mode.value}
                  type="button"
                  onClick={() =>
                    startTransition(() => {
                      setActiveMode(mode.value);
                    })
                  }
                  className={cn(
                    "rounded-full border px-4 py-2.5 text-sm transition",
                    activeMode === mode.value
                      ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50 shadow-[0_14px_28px_rgba(34,211,238,0.08)]"
                      : "border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white",
                  )}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-4">
          {lanes.length ? (
            lanes.map((lane) => (
              <section
                key={lane.id}
                className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-4 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl"
              >
                <div className="space-y-2 px-2 pb-4 pt-2">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    {lane.label}
                  </p>
                  <h3 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    {lane.cards.length} cards live
                  </h3>
                  <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {lane.description}
                  </p>
                </div>

                <div className="space-y-4">
                  {lane.cards.map((card) => (
                    <CampaignCardView key={card.id} card={card} />
                  ))}
                </div>
              </section>
            ))
          ) : (
            <div className="xl:col-span-4">
              <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-8 text-center shadow-[0_30px_90px_rgba(2,6,23,0.2)] backdrop-blur-2xl">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  No match
                </p>
                <h3 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  Broaden the search or switch the campaign mode.
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  This board is filtering by campaign mode and your search query at
                  the same time, so a lighter query usually brings the board back.
                </p>
              </div>
            </div>
          )}
        </section>

        <section className="pt-8">
          <div className="grid gap-6 xl:grid-cols-[1.04fr_0.96fr]">
            <div className="rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_30px_90px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  System principles
                </p>
                <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  Campaigns should stay connected to identity, proof, and deal flow.
                </h2>
                <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                  Tierloom’s campaign surface is strongest when it remembers what the
                  backend already models: invites, applications, deals, deliverables,
                  revisions, payments, and reports all feed each other. This page is
                  designed to keep that chain legible.
                </p>
              </div>

              <div className="mt-6 grid gap-3 md:grid-cols-3">
                {[
                  {
                    title: "Identity-aware matching",
                    body: "Use creator, brand, or agency context to rank what matters first.",
                  },
                  {
                    title: "Live execution visibility",
                    body: "Keep approval and delivery pressure visible alongside new pipeline.",
                  },
                  {
                    title: "Proof after completion",
                    body: "Closed programs should strengthen future trust and routing.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-[1.6rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-4"
                  >
                    <p className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {item.title}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_30px_90px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Campaign insights
                </p>
                <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  Read the system, not only the tasks.
                </h2>
              </div>

              <div className="mt-6 space-y-3">
                {experience.insights.map((insight) => (
                  <div
                    key={insight.label}
                    className="rounded-[1.6rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                      {insight.label}
                    </p>
                    <p className="font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {insight.value}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {insight.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  asChild
                  className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
                >
                  <Link href={getProductHomeHref()}>
                    Back to Pulse
                    <Compass className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] text-slate-950 dark:text-white hover:bg-white/[0.1] hover:text-slate-950 dark:hover:text-white"
                >
                  <Link href="/profile">
                    Open profile studio
                    <FileText className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
