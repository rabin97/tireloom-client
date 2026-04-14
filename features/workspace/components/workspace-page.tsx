"use client";

import {
  ArrowRight,
  Bell,
  Compass,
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
import { clearAuthSession, getAuthSession } from "@/features/auth/storage";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import {
  getOnboardingHref,
  getProductHomeHref,
  getWorkspaceContext,
  hasCompletedOnboarding,
} from "@/features/auth/utils";
import {
  buildWorkspaceExperience,
  workspaceModes,
  type WorkspaceCard,
  type WorkspaceMode,
} from "@/features/workspace/data";
import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/mode-toggle";

type WorkspaceState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | {
      status: "wrong-workspace";
      expectedHref: string;
      expectedSlug: string;
      workspaceName: string;
    }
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

function matchesQuery(query: string, values: string[]) {
  if (!query) {
    return true;
  }

  return values.some((value) => value.toLowerCase().includes(query));
}

function WorkspaceAccessState({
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
                label: "Overview",
                title: "One route that changes gravity by creator, brand, or agency role.",
              },
              {
                label: "Operations",
                title: "Keep live work, approvals, and pressure attached to the right context.",
              },
              {
                label: "Team",
                title: "Solo and multi-seat workspaces still need ownership to feel obvious.",
              },
              {
                label: "Signals",
                title: "Proof, trust, and commercial cues belong near the operating layer too.",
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

function WorkspaceDock({
  workspaceName,
  roleLabel,
  workspaceHref,
  query,
  onQueryChange,
  onSignOut,
}: {
  workspaceName: string;
  roleLabel: string;
  workspaceHref: string;
  query: string;
  onQueryChange: (value: string) => void;
  onSignOut: () => void;
}) {
  const navItems = [
    { label: "Pulse", href: getProductHomeHref(), active: false },
    { label: "Campaigns", href: "/campaigns", active: false },
    { label: "Workspace", href: workspaceHref, active: true },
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
                  workspace overview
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
                placeholder="Search workflows, approvals, operators, proof…"
              />
            </label>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <div className="app-identity-chip rounded-full px-4 py-2.5 text-right">
                <p className="text-sm font-medium text-slate-950 dark:text-white">{workspaceName}</p>
                <p className="text-xs tracking-[0.08em] text-slate-500 dark:text-slate-400">
                  {roleLabel}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <ModeToggle />
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Open inbox"
                  className="app-icon-button rounded-full"
                >
                  <MessageSquareMore className="size-4" />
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

function WorkspaceCardView({ card }: { card: WorkspaceCard }) {
  const tone = toneClasses[card.tone];
  const Icon = card.icon;

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-[1.85rem] border p-5 shadow-[0_22px_60px_rgba(2,6,23,0.2)] backdrop-blur-xl before:absolute before:inset-0 before:opacity-85 before:content-['']",
        tone.panel,
      )}
    >
      <div className="relative space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="inline-flex rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] p-2 text-slate-100">
            <Icon className="size-4" />
          </div>
          <span className={cn("rounded-full border px-3 py-1 text-xs", tone.chip)}>
            {card.metricLabel}
          </span>
        </div>

        <div className="space-y-3">
          <h3 className="font-heading text-[1.95rem] font-semibold leading-[1.02] tracking-[-0.045em] text-slate-950 dark:text-white">
            {card.title}
          </h3>
          <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">{card.summary}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {card.chips.map((chip) => (
            <span
              key={chip}
              className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200"
            >
              {chip}
            </span>
          ))}
        </div>

        <div className="rounded-[1.4rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/32 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            {card.metricLabel}
          </p>
          <p className={cn("font-heading mt-3 text-2xl font-semibold tracking-[-0.04em]", tone.metric)}>
            {card.metricValue}
          </p>
        </div>
      </div>
    </article>
  );
}

export function WorkspacePage({ slug }: { slug: string }) {
  const router = useRouter();
  const [state, setState] = useState<WorkspaceState>({ status: "loading" });
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [activeMode, setActiveMode] = useState<WorkspaceMode>("OVERVIEW");
  const [selectedActionLabel, setSelectedActionLabel] = useState<string | null>(
    null,
  );

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const session = getAuthSession();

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

        const workspace = getWorkspaceContext(user);

        if (workspace.slug !== slug) {
          if (active) {
            setState({
              status: "wrong-workspace",
              expectedHref: workspace.href,
              expectedSlug: workspace.slug,
              workspaceName: workspace.name,
            });
          }
          return;
        }

        if (active) {
          setState({ status: "ready", session, user });
        }
      } catch (error) {
        if (error instanceof ApiError && error.statusCode === 401) {
          clearAuthSession();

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
                : "We could not open the workspace right now.",
          });
        }
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [router, slug]);

  if (state.status === "loading") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="Opening the right workspace…"
        description="We are checking the authenticated session and matching it to the correct creator, brand, or agency workspace."
        actions={null}
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="Routing you into onboarding…"
        description="The active role needs its first setup completed before the workspace overview can open."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="Sign in to open the workspace."
        description="This route is role-aware and session-aware, so it only opens after sign-in and uses the live creator, brand, or agency context."
        actions={
          <>
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
            >
              <Link href="/register">Create account</Link>
            </Button>
          </>
        }
      />
    );
  }

  if (state.status === "wrong-workspace") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="This slug belongs to a different workspace context."
        description={`The active session resolves to /${state.expectedSlug} for ${state.workspaceName}, so that is the workspace surface we can safely open right now.`}
        actions={
          <>
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
              <Link href={state.expectedHref}>Open my workspace</Link>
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

  if (state.status === "error") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="We could not open the workspace."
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

  const workspace = getWorkspaceContext(state.user);
  const experience = buildWorkspaceExperience(state.user);
  const activeModeMeta =
    workspaceModes.find((mode) => mode.value === activeMode) ?? workspaceModes[0];
  const normalizedQuery = deferredQuery.trim().toLowerCase();
  const filteredActions = experience.actions.filter((action) =>
    matchesQuery(normalizedQuery, [action.label, action.description]),
  );
  const selectedAction =
    filteredActions.find((action) => action.label === selectedActionLabel) ??
    filteredActions[0] ??
    experience.actions[0];
  const lanes = experience.lanes
    .map((lane) => ({
      ...lane,
      cards: lane.cards.filter(
        (card) =>
          card.modes.includes(activeMode) &&
          matchesQuery(normalizedQuery, [
            card.title,
            card.summary,
            card.metricLabel,
            card.metricValue,
            ...card.chips,
          ]),
      ),
    }))
    .filter((lane) => lane.cards.length > 0);

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-24 size-96 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-6rem] size-[28rem] rounded-full bg-violet-400/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1600px] px-4 pb-12 pt-4 sm:px-6 lg:px-8">
        <WorkspaceDock
          workspaceName={workspace.name}
          roleLabel={experience.roleLabel}
          workspaceHref={workspace.href}
          query={query}
          onQueryChange={setQuery}
          onSignOut={() => {
            clearAuthSession();
            startTransition(() => {
              router.push("/login");
            });
          }}
        />

        <section className="grid gap-6 py-8 xl:grid-cols-[1.1fr_0.9fr] xl:items-start">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50 shadow-[0_14px_28px_rgba(34,211,238,0.08)]">
                {experience.kicker}
              </span>
              <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-4 py-2 text-sm text-slate-600 dark:text-slate-300">
                /{workspace.slug}
              </span>
              <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-4 py-2 text-sm text-slate-600 dark:text-slate-300">
                {workspace.isPersonal ? "Personal workspace" : "Shared workspace"}
              </span>
            </div>

            <div className="space-y-5">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                {experience.identityLabel}
              </p>
              <h1 className="font-heading max-w-5xl text-5xl font-semibold tracking-[-0.065em] text-slate-950 dark:text-white sm:text-6xl xl:text-7xl">
                {experience.title}
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                {experience.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {experience.contextChips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] px-3 py-2 text-sm text-slate-700 dark:text-slate-200"
                >
                  {chip}
                </span>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {experience.stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <article
                    key={stat.label}
                    className="rounded-[1.85rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_22px_60px_rgba(2,6,23,0.22)] backdrop-blur-xl"
                  >
                    <div className="flex size-11 items-center justify-center rounded-[1rem] border border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50">
                      <Icon className="size-5" />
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
                    Command brief
                  </p>
                  <h2 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    {experience.radarTitle}
                  </h2>
                </div>
                <div className="flex size-13 items-center justify-center rounded-[1.25rem] border border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50">
                  <Compass className="size-5" />
                </div>
              </div>

              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                {experience.radarSummary}
              </p>

              <div className="grid gap-3">
                {experience.radarSignals.map((signal) => (
                  <div
                    key={signal.label}
                    className="rounded-[1.5rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/32 px-4 py-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                      {signal.label}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-950 dark:text-white">{signal.value}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                {/* <Button
                  asChild
                  className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
                >
                  <Link href="/campaigns">
                    Open campaigns
                    <ArrowRight className="size-4" />
                  </Link>
                </Button> */}
                <Button
                  asChild
                  variant="ghost"
                  className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
                >
                  <Link href="/profile">Open profile studio</Link>
                </Button>
              </div>
            </div>
          </aside>
        </section>

        <section className="rounded-[2.4rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_32px_100px_rgba(2,6,23,0.25)] backdrop-blur-2xl sm:p-6">
          <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr] xl:items-start">
            <div className="space-y-5">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Workspace levers
                </p>
                <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  Pick the operating move that carries the most leverage right now.
                </h2>
                <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                  This panel turns the workspace into a deliberate operating system.
                  The goal is not to show every object. The goal is to spotlight the
                  few moves that change momentum fastest.
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {filteredActions.length ? (
                  filteredActions.map((action) => {
                    const Icon = action.icon;
                    const isActive = selectedAction?.label === action.label;

                    return (
                      <button
                        key={action.label}
                        type="button"
                        onClick={() =>
                          startTransition(() => {
                            setSelectedActionLabel(action.label);
                          })
                        }
                        className={cn(
                          "rounded-[1.6rem] border px-4 py-4 text-left transition",
                          isActive
                            ? "border-cyan-300/28 bg-cyan-300/10 shadow-[0_20px_48px_rgba(34,211,238,0.08)]"
                            : "border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/28 hover:border-white/18 hover:bg-white/[0.05]",
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={cn(
                              "mt-0.5 flex size-10 items-center justify-center rounded-[1rem] ring-1",
                              isActive
                                ? "bg-cyan-300/12 text-cyan-700 dark:text-cyan-100 ring-cyan-200/18"
                                : "bg-white/88 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 ring-white/8",
                            )}
                          >
                            <Icon className="size-4" />
                          </div>
                          <div>
                            <p className="font-heading text-xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
                              {action.label}
                            </p>
                            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                              {action.description}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="md:col-span-2 rounded-[1.8rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-6 text-center">
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                      No action match
                    </p>
                    <p className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      Broaden the query to bring the workspace levers back.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/36 p-5">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                Selected move
              </p>
              {selectedAction ? (
                <>
                  <h3 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    {selectedAction.label}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                    {selectedAction.description}
                  </p>

                  <div className="mt-6 rounded-[1.7rem] border border-slate-200/70 dark:border-white/10 bg-white/76 dark:bg-white/[0.03] p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                      Why this matters
                    </p>
                    <p className="mt-3 text-sm leading-7 text-slate-950 dark:text-white">
                      Workspace quality comes from making the next best move legible.
                      This side is designed to keep the operating surface strategic
                      rather than turning it into a pile of disconnected widgets.
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button
                      type="button"
                      className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
                      onClick={() =>
                        startTransition(() => {
                          setActiveMode("OPERATIONS");
                        })
                      }
                    >
                      <Sparkles className="size-4" />
                      Focus operations
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
                      onClick={() =>
                        startTransition(() => {
                          setSelectedActionLabel(experience.actions[0]?.label ?? null);
                          setQuery("");
                        })
                      }
                    >
                      <Compass className="size-4" />
                      Reset panel
                    </Button>
                  </div>
                </>
              ) : (
                <div className="mt-4 rounded-[1.7rem] border border-slate-200/70 dark:border-white/10 bg-white/76 dark:bg-white/[0.03] p-4">
                  <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                    No action currently matches the active query. Broaden the search
                    or switch workspace mode.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="py-4">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div className="space-y-2">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                Workspace mode
              </p>
              <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                {activeModeMeta.label}
              </h2>
              <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                {activeModeMeta.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {workspaceModes.map((mode) => (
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
                    <WorkspaceCardView key={card.id} card={card} />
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
                  Broaden the search or switch the workspace mode.
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  The board is filtering by mode and query at the same time, so a
                  lighter query usually brings the operating cards back.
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
                  {experience.actorsTitle}
                </p>
                <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  {workspace.isPersonal
                    ? "Make the invisible operating habits visible."
                    : "Keep the major operating seats obvious."}
                </h2>
                <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {experience.actorsDescription}
                </p>
              </div>

              <div className="mt-6 grid gap-3 md:grid-cols-3">
                {experience.actors.map((actor) => {
                  const tone = toneClasses[actor.tone];

                  return (
                    <div
                      key={actor.title}
                      className="rounded-[1.6rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-4"
                    >
                      <span className={cn("inline-flex rounded-full border px-3 py-1 text-xs", tone.chip)}>
                        {actor.subtitle}
                      </span>
                      <p className="font-heading mt-4 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                        {actor.title}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                        {actor.summary}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_30px_90px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Workspace insights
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
                {/* <Button
                  asChild
                  variant="ghost"
                  className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
                >
                  <Link href="/campaigns">
                    Open campaigns
                    <ArrowRight className="size-4" />
                  </Link>
                </Button> */}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
