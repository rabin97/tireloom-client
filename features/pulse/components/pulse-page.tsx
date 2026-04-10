"use client";

import {
  ArrowRight,
  Bell,
  Compass,
  LogOut,
  MessageSquareMore,
  Plus,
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
import {
  getOnboardingHref,
  getWorkspaceHref,
  hasCompletedOnboarding,
} from "@/features/auth/utils";
import { buildPulseExperience, pulseModes, type PulseCard, type PulseMode } from "@/features/pulse/data";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/mode-toggle";

type PulseState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

const toneClasses = {
  cyan: {
    panel:
      "border-cyan-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(236,254,255,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_36%)] dark:border-cyan-300/18 dark:bg-[linear-gradient(180deg,rgba(10,20,40,0.9),rgba(4,9,20,0.92))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.22),transparent_36%)]",
    icon: "bg-cyan-100 text-cyan-700 ring-cyan-200/40 dark:bg-cyan-300/14 dark:text-cyan-100 dark:ring-cyan-200/12",
    metric: "text-cyan-700 dark:text-cyan-100",
  },
  emerald: {
    panel:
      "border-emerald-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(236,253,245,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(74,222,128,0.16),transparent_36%)] dark:border-emerald-300/18 dark:bg-[linear-gradient(180deg,rgba(10,20,40,0.9),rgba(3,10,18,0.92))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(74,222,128,0.18),transparent_36%)]",
    icon: "bg-emerald-100 text-emerald-700 ring-emerald-200/40 dark:bg-emerald-300/12 dark:text-emerald-700 dark:text-emerald-100 dark:ring-emerald-200/12",
    metric: "text-emerald-700 dark:text-emerald-100",
  },
  amber: {
    panel:
      "border-amber-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,251,235,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.16),transparent_36%)] dark:border-amber-300/18 dark:bg-[linear-gradient(180deg,rgba(18,20,34,0.9),rgba(7,9,18,0.94))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.2),transparent_36%)]",
    icon: "bg-amber-100 text-amber-700 ring-amber-200/40 dark:bg-amber-300/12 dark:text-amber-100 dark:ring-amber-200/12",
    metric: "text-amber-700 dark:text-amber-100",
  },
  violet: {
    panel:
      "border-violet-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(245,243,255,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(167,139,250,0.16),transparent_36%)] dark:border-violet-300/18 dark:bg-[linear-gradient(180deg,rgba(14,18,36,0.9),rgba(6,8,20,0.94))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(167,139,250,0.2),transparent_36%)]",
    icon: "bg-violet-100 text-violet-700 ring-violet-200/40 dark:bg-violet-300/12 dark:text-violet-100 dark:ring-violet-200/12",
    metric: "text-violet-700 dark:text-violet-100",
  },
  rose: {
    panel:
      "border-rose-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,241,242,0.92))] before:bg-[radial-gradient(circle_at_top_left,rgba(251,113,133,0.14),transparent_36%)] dark:border-rose-300/18 dark:bg-[linear-gradient(180deg,rgba(18,18,34,0.9),rgba(6,8,18,0.94))] dark:before:bg-[radial-gradient(circle_at_top_left,rgba(251,113,133,0.18),transparent_36%)]",
    icon: "bg-rose-100 text-rose-700 ring-rose-200/40 dark:bg-rose-300/12 dark:text-rose-100 dark:ring-rose-200/12",
    metric: "text-rose-700 dark:text-rose-100",
  },
} as const;

const spanClasses: Record<PulseCard["span"], string> = {
  hero: "md:col-span-8 xl:col-span-6 md:min-h-[21rem]",
  wide: "md:col-span-8 xl:col-span-5 md:min-h-[16rem]",
  standard: "md:col-span-6 xl:col-span-4 md:min-h-[16rem]",
  tall: "md:col-span-4 xl:col-span-3 md:min-h-[21rem]",
  compact: "md:col-span-4 xl:col-span-3 md:min-h-[14rem]",
};

function PulseLoadingState({ title, body }: { title: string; body: string }) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative flex min-h-screen items-center justify-center px-6">
        <div className="max-w-xl rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-10 text-center shadow-[0_40px_120px_rgba(2,6,23,0.35)] backdrop-blur-2xl">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-[1.4rem] bg-cyan-300/14 text-cyan-700 dark:text-cyan-100 ring-1 ring-cyan-200/18">
            <Sparkles className="size-6" />
          </div>
          <h1 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
            {title}
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">{body}</p>
        </div>
      </div>
    </main>
  );
}

function PulseAccessState({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-12 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <section className="space-y-6">
            <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
              Product home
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

          <section className="rounded-[2.3rem] app-panel p-5">
            <div className="grid gap-4 md:grid-cols-2">
              <PreviewCard
                eyebrow="Identity signals"
                title="Trust, proof, and profile quality live together."
                body="Pulse starts from the actual schema: reviews, badges, media-kit motion, invites, and deal momentum."
              />
              <PreviewCard
                eyebrow="Open layout"
                title="A plaza, not a dashboard prison."
                body="The product home stays wide and breathable, using bands, cards, and drawers instead of permanent side rails."
              />
              <PreviewCard
                eyebrow="Opportunity layer"
                title="Work should surface where identity already lives."
                body="Campaign-fit cards, shortlist pressure, and renewals appear in the same surface as profile momentum."
              />
              <PreviewCard
                eyebrow="Role-aware"
                title="One route, different gravity by role."
                body="Creators, brands, and agencies all land in Pulse, but the stream re-weights what matters for each one."
              />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function PreviewCard({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <article className="rounded-[1.7rem] app-deep-card p-5">
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
        {eyebrow}
      </p>
      <h2 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{body}</p>
    </article>
  );
}

function PulseDock({
  identity,
  supportLabel,
  workspaceHref,
  query,
  onQueryChange,
  onSignOut,
}: {
  identity: string;
  supportLabel: string;
  workspaceHref: string;
  query: string;
  onQueryChange: (value: string) => void;
  onSignOut: () => void;
}) {
  const dockItems = [
    { label: "Pulse", href: "/pulse", active: true },
    { label: "Discover", href: "/discover", active: false },
    { label: "Campaigns", href: "/campaigns", active: false },
    { label: "Workspace", href: workspaceHref, active: false },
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
                  pulse product home
                </p>
              </div>
            </Link>

            <nav className="app-nav-track hidden items-center gap-1 rounded-full p-1 lg:flex">
              {dockItems.map((item) => (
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
                placeholder="Search signals, proof, invites, creators…"
              />
            </label>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <div className="app-identity-chip rounded-full px-4 py-2.5 text-right">
                <p className="text-sm font-medium text-slate-950 dark:text-white">{identity}</p>
                <p className="text-xs tracking-[0.08em] text-slate-500 dark:text-slate-400">
                  {supportLabel}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <ModeToggle />
                <Button
                  asChild
                  size="sm"
                  variant="ghost"
                  className="app-icon-button rounded-full"
                >
                  <Link href="/profile">Profile</Link>
                </Button>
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

function PulseCardView({ card }: { card: PulseCard }) {
  const Icon = card.icon;
  const tone = toneClasses[card.tone];

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-[2rem] border p-5 shadow-[0_24px_80px_rgba(2,6,23,0.2)] transition-transform duration-300 hover:-translate-y-1",
        "before:absolute before:inset-0 before:opacity-90",
        spanClasses[card.span],
        tone.panel,
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.02),transparent_40%)]" />
      <div className="relative flex h-full flex-col gap-5">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                {card.eyebrow}
              </p>
              <h2 className="font-heading text-[2rem] leading-[1.02] font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                {card.title}
              </h2>
            </div>
            <div
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-[1.1rem] ring-1",
                tone.icon,
              )}
            >
              <Icon className="size-5" />
            </div>
          </div>

          <p className="max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300">{card.body}</p>
        </div>

        <div className="mt-auto space-y-4">
          {card.metric ? (
            <p className={cn("text-sm font-semibold tracking-[0.1em] uppercase", tone.metric)}>
              {card.metric}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {card.chips.map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/88 dark:bg-white/[0.06] px-3 py-1.5 text-xs font-medium tracking-[0.04em] text-slate-700 dark:text-slate-200"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

export function PulsePage() {
  const router = useRouter();
  const [state, setState] = useState<PulseState>({ status: "loading" });
  const [activeMode, setActiveMode] = useState<PulseMode>("FOR_YOU");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const [selectedSignal, setSelectedSignal] = useState<string | null>(null);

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
                : "We could not open Pulse right now. Please try again.",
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
      <PulseLoadingState
        title="Opening Pulse…"
        body="We are checking your session and loading the identity-first product home."
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <PulseLoadingState
        title="Routing you into onboarding…"
        body="Pulse only opens after the role profile is ready, so we are taking you to the correct completion flow."
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <PulseAccessState
        title="Pulse opens after sign-in."
        description="The product home is authenticated because it is role-aware and session-aware. Once you sign in, it can personalize the stream around creator proof, brand operations, or agency momentum."
        actions={
          <>
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-slate-200/70 dark:border-white/12 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
            >
              <Link href="/register">Create account</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full text-slate-600 dark:text-slate-300 hover:bg-white/[0.06] hover:text-slate-950 dark:hover:text-white"
            >
              <Link href="/">Back to public site</Link>
            </Button>
          </>
        }
      />
    );
  }

  if (state.status === "error") {
    return (
      <PulseAccessState
        title="We could not open Pulse."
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
              className="rounded-full text-slate-600 dark:text-slate-300 hover:bg-white/[0.06] hover:text-slate-950 dark:hover:text-white"
            >
              <Link href="/">Back to public site</Link>
            </Button>
          </>
        }
      />
    );
  }

  const experience = buildPulseExperience(state.user);
  const activeModeMeta =
    pulseModes.find((mode) => mode.value === activeMode) ?? pulseModes[0];
  const visibleCards = experience.cards.filter((card) => {
    if (!card.modes.includes(activeMode)) {
      return false;
    }

    if (!deferredQuery) {
      return true;
    }

    const haystack = [card.eyebrow, card.title, card.body, ...card.chips]
      .join(" ")
      .toLowerCase();

    return haystack.includes(deferredQuery);
  });

  const selectedComposerAction =
    experience.composerActions.find((action) => action.label === selectedSignal) ??
    experience.composerActions[0];

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-24 size-96 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-6rem] size-[28rem] rounded-full bg-violet-400/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1600px] px-4 pb-12 pt-4 sm:px-6 lg:px-8">
        <PulseDock
          identity={experience.identityLabel}
          supportLabel={experience.supportLabel}
          workspaceHref={getWorkspaceHref(state.user)}
          query={query}
          onQueryChange={setQuery}
          onSignOut={() => {
            clearAuthSession();
            startTransition(() => {
              router.push("/login");
            });
          }}
        />

        <section className="grid gap-6 py-8 xl:grid-cols-[1.15fr_0.85fr] xl:items-start">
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
              {experience.stats.map((stat) => (
                <article
                  key={stat.label}
                  className="rounded-[1.8rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_22px_60px_rgba(2,6,23,0.22)] backdrop-blur-xl"
                >
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    {stat.label}
                  </p>
                  <p className="font-heading mt-4 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    {stat.value}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <aside
            className={cn(
              "relative overflow-hidden rounded-[2.2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl",
            )}
          >
            <div
              className={cn(
                "absolute inset-x-0 top-0 h-44 bg-gradient-to-br opacity-85",
                experience.roleAccent,
              )}
            />
            <div className="relative space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    Network radar
                  </p>
                  <h2 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    {experience.radarTitle}
                  </h2>
                </div>
                <div className="flex size-12 items-center justify-center rounded-[1.2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 text-cyan-700 dark:text-cyan-100">
                  <Compass className="size-5" />
                </div>
              </div>

              <p className="max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300">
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
            </div>
          </aside>
        </section>

        <section
          id="signal-studio"
          className="rounded-[2.4rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_32px_100px_rgba(2,6,23,0.25)] backdrop-blur-2xl sm:p-6"
        >
          <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr] xl:items-start">
            <div className="space-y-5">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Signal studio
                </p>
                <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  {experience.composerTitle}
                </h2>
                <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {experience.composerDescription}
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {experience.composerActions.map((action) => {
                  const Icon = action.icon;
                  const isActive = selectedComposerAction?.label === action.label;

                  return (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() =>
                        startTransition(() => {
                          setSelectedSignal(action.label);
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
                            {action.hint}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/36 p-5">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                Selected format
              </p>
              <h3 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                {selectedComposerAction?.label}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                {selectedComposerAction?.hint}
              </p>

              <div className="mt-6 rounded-[1.7rem] border border-slate-200/70 dark:border-white/10 bg-white/76 dark:bg-white/[0.03] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                  Composer direction
                </p>
                <p className="mt-3 text-sm leading-7 text-slate-950 dark:text-white">
                  This first Pulse build keeps the composer strategic. When native
                  posting arrives later, this area can open typed creation flows
                  instead of a generic “what’s on your mind?” box.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  type="button"
                  className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
                  onClick={() =>
                    startTransition(() => {
                      setQuery("");
                      setActiveMode("PULSE");
                    })
                  }
                >
                  <Plus className="size-4" />
                  Focus Pulse mode
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
                  onClick={() =>
                    startTransition(() => {
                      setSelectedSignal(experience.composerActions[0]?.label ?? null);
                    })
                  }
                >
                  <Compass className="size-4" />
                  Reset studio
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="py-8">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div className="space-y-2">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                Stream mode
              </p>
              <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                {activeModeMeta.label}
              </h2>
              <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                {activeModeMeta.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {pulseModes.map((mode) => (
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

        <section className="grid gap-5 md:grid-cols-12">
          {visibleCards.length ? (
            visibleCards.map((card) => <PulseCardView key={card.id} card={card} />)
          ) : (
            <div className="md:col-span-12">
              <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-8 text-center shadow-[0_30px_90px_rgba(2,6,23,0.2)] backdrop-blur-2xl">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  No exact match
                </p>
                <h2 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  Try a broader search or switch the stream mode.
                </h2>
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  Pulse is already filtering across trust signals, opportunities,
                  proof, and following activity. A smaller query usually opens the
                  stream back up.
                </p>
              </div>
            </div>
          )}
        </section>

        <section className="pt-8">
          <div className="rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_30px_90px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
            <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr] xl:items-center">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  What comes next
                </p>
                <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  Pulse is the first product square. The rest of the network can grow around it.
                </h2>
                <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                  After this open-canvas home, the next modules should be Discover,
                  Campaigns, Inbox, and public identity surfaces. Pulse then becomes
                  the place where all those systems send motion back into the product.
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {["Discover", "Campaigns", "Inbox"].map((item) => (
                  <div
                    key={item}
                    className="rounded-[1.6rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-4"
                  >
                    <p className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {item}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      Planned as the next module orbiting the Pulse home.
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                asChild
                variant="ghost"
                className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] text-slate-950 dark:text-white hover:bg-white/[0.1] hover:text-slate-950 dark:hover:text-white"
              >
                <Link href="/">
                Continue into module planning
                <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
