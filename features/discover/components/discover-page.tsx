"use client";

import {
  Bell,
  Bookmark,
  Compass,
  ExternalLink,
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
import {
  getOnboardingHref,
  getProductHomeHref,
  hasCompletedOnboarding,
} from "@/features/auth/utils";
import {
  buildDiscoverExperience,
  discoverModes,
  type DiscoverCreator,
  type DiscoverMode,
} from "@/features/discover/data";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import { cn } from "@/lib/utils";

type DiscoverState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

const toneClasses = {
  cyan: {
    card:
      "border-cyan-300/16 bg-[linear-gradient(180deg,rgba(10,20,40,0.92),rgba(4,9,20,0.94))] before:bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.2),transparent_36%)]",
    metric: "text-cyan-100",
    chip: "border-cyan-300/18 bg-cyan-300/10 text-cyan-50",
  },
  amber: {
    card:
      "border-amber-300/16 bg-[linear-gradient(180deg,rgba(18,20,34,0.92),rgba(7,9,18,0.94))] before:bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.18),transparent_36%)]",
    metric: "text-amber-100",
    chip: "border-amber-300/18 bg-amber-300/10 text-amber-50",
  },
  emerald: {
    card:
      "border-emerald-300/16 bg-[linear-gradient(180deg,rgba(10,20,40,0.92),rgba(3,10,18,0.94))] before:bg-[radial-gradient(circle_at_top_left,rgba(74,222,128,0.18),transparent_36%)]",
    metric: "text-emerald-100",
    chip: "border-emerald-300/18 bg-emerald-300/10 text-emerald-50",
  },
  violet: {
    card:
      "border-violet-300/16 bg-[linear-gradient(180deg,rgba(14,18,36,0.92),rgba(6,8,20,0.94))] before:bg-[radial-gradient(circle_at_top_left,rgba(167,139,250,0.2),transparent_36%)]",
    metric: "text-violet-100",
    chip: "border-violet-300/18 bg-violet-300/10 text-violet-50",
  },
  rose: {
    card:
      "border-rose-300/16 bg-[linear-gradient(180deg,rgba(18,18,34,0.92),rgba(6,8,18,0.94))] before:bg-[radial-gradient(circle_at_top_left,rgba(251,113,133,0.18),transparent_36%)]",
    metric: "text-rose-100",
    chip: "border-rose-300/18 bg-rose-300/10 text-rose-50",
  },
} as const;

function DiscoverStatePage({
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
    <main className="relative min-h-screen overflow-hidden bg-[#071320] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_14%_16%,rgba(34,211,238,0.16),transparent_24%),radial-gradient(circle_at_84%_12%,rgba(250,204,21,0.12),transparent_18%),radial-gradient(circle_at_78%_74%,rgba(167,139,250,0.12),transparent_22%),linear-gradient(180deg,rgba(7,16,31,0.98),rgba(4,10,20,1))]" />
      <div className="grid-surface absolute inset-0 opacity-[0.08]" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-12 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <section className="space-y-6">
            <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-50">
              {eyebrow}
            </div>
            <div className="space-y-4">
              <h1 className="font-heading max-w-2xl text-5xl font-semibold tracking-[-0.055em] text-white sm:text-6xl">
                {title}
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300">
                {description}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">{actions}</div>
          </section>

          <section className="grid gap-4 rounded-[2.3rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_40px_120px_rgba(2,6,23,0.35)] backdrop-blur-2xl sm:grid-cols-2">
            {[
              {
                label: "Curated",
                title: "Start with identity-aware recommendations, not blank search results.",
              },
              {
                label: "Verified",
                title: "Separate proof-rich creators from generic browse mode.",
              },
              {
                label: "Open",
                title: "Keep commercially ready creators visible when timing matters.",
              },
              {
                label: "Saved",
                title: "Let discovery turn into local conviction before campaign ops begin.",
              },
            ].map((item) => (
              <article
                key={item.label}
                className="rounded-[1.7rem] border border-white/10 bg-slate-950/35 p-5"
              >
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-100/80">
                  {item.label}
                </p>
                <p className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-white">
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

function DiscoverDock({
  identity,
  roleLabel,
  query,
  onQueryChange,
  onSignOut,
}: {
  identity: string;
  roleLabel: string;
  query: string;
  onQueryChange: (value: string) => void;
  onSignOut: () => void;
}) {
  const navItems = [
    { label: "Pulse", href: getProductHomeHref(), active: false },
    { label: "Discover", href: "/discover", active: true },
    { label: "Campaigns", href: "/campaigns", active: false },
    { label: "Profile", href: "/profile", active: false },
  ] as const;

  return (
    <header className="sticky top-4 z-30">
      <div className="rounded-[2rem] border border-white/10 bg-[rgba(7,19,32,0.82)] px-4 py-3 shadow-[0_30px_80px_rgba(2,6,23,0.34)] backdrop-blur-2xl sm:px-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-cyan-300 via-blue-500 to-teal-300 text-sm font-bold text-slate-950 shadow-[0_14px_32px_rgba(34,211,238,0.28)]">
                F
              </div>
              <div>
                <p className="font-heading text-xl font-semibold tracking-tight text-white">
                  Fosstar
                </p>
                <p className="text-xs tracking-[0.08em] text-slate-400">
                  creator discovery board
                </p>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 rounded-full border border-white/8 bg-white/[0.03] p-1 lg:flex">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-3 py-2 text-sm transition",
                    item.active
                      ? "bg-white text-slate-950 shadow-[0_8px_20px_rgba(255,255,255,0.18)]"
                      : "text-slate-400 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex flex-1 flex-col gap-3 lg:flex-row lg:items-center lg:justify-end">
            <label className="group flex h-11 min-w-0 flex-1 items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 text-slate-300 transition focus-within:border-cyan-300/30 focus-within:bg-white/[0.06] lg:max-w-md">
              <Search className="size-4 text-slate-500 transition group-focus-within:text-cyan-100" />
              <input
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                type="search"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Search creators, niches, proof tags, locations…"
              />
            </label>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <div className="rounded-full border border-white/8 bg-white/[0.04] px-4 py-2.5 text-right">
                <p className="text-sm font-medium text-white">{identity}</p>
                <p className="text-xs tracking-[0.08em] text-slate-400">
                  {roleLabel}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Open inbox"
                  className="rounded-full border border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/[0.08] hover:text-white"
                >
                  <MessageSquareMore className="size-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Open notifications"
                  className="rounded-full border border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/[0.08] hover:text-white"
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

function DiscoverCreatorCard({
  creator,
  saved,
  onToggleSave,
}: {
  creator: DiscoverCreator;
  saved: boolean;
  onToggleSave: () => void;
}) {
  const tone = toneClasses[creator.tone];

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-[1.95rem] border p-5 shadow-[0_24px_70px_rgba(2,6,23,0.18)] transition-transform duration-300 hover:-translate-y-1",
        "before:absolute before:inset-0 before:opacity-90",
        tone.card,
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.02),transparent_40%)]" />
      <div className="relative flex h-full flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]", tone.chip)}>
                {creator.collectionLabel}
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs text-slate-300">
                @{creator.username}
              </span>
            </div>
            <h3 className="font-heading text-[2rem] font-semibold leading-[1.02] tracking-[-0.04em] text-white">
              {creator.displayName}
            </h3>
            <p className="text-sm font-medium text-cyan-100">
              {creator.tagline}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleSave}
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-[1rem] border transition",
              saved
                ? "border-cyan-300/22 bg-cyan-300/10 text-cyan-50"
                : "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white",
            )}
          >
            <Bookmark className={cn("size-4", saved ? "fill-current" : "")} />
          </button>
        </div>

        <p className="font-heading text-[1.7rem] leading-[1.06] font-semibold tracking-[-0.04em] text-slate-100">
          {creator.headline}
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-[1.4rem] border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Why this creator
            </p>
            <p className={cn("mt-3 text-sm font-semibold uppercase tracking-[0.14em]", tone.metric)}>
              {creator.reasonLabel}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              {creator.reasonBody}
            </p>
          </div>
          <div className="rounded-[1.4rem] border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Public signal
            </p>
            <p className={cn("mt-3 text-sm font-semibold uppercase tracking-[0.14em]", tone.metric)}>
              {creator.responseLabel}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              {creator.profileStateLabel}
            </p>
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/28 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            Featured proof
          </p>
          <p className="font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-white">
            {creator.featuredProofTitle}
          </p>
          <p className="mt-2 text-sm text-slate-300">
            {creator.primaryPlatform} . {creator.location}
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {creator.niches.slice(0, 3).map((item) => (
              <span
                key={`${creator.username}-${item}`}
                className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-200"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {creator.contentTypes.slice(0, 3).map((item) => (
              <span
                key={`${creator.username}-${item}-format`}
                className="rounded-full border border-cyan-300/18 bg-cyan-300/10 px-3 py-1.5 text-xs font-medium text-cyan-50"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {creator.trustChips.slice(0, 3).map((item) => (
              <span
                key={`${creator.username}-${item}-trust`}
                className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-300"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-auto flex flex-wrap gap-3">
          <Button
            asChild
            className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
          >
            <Link href={`/u/${creator.username}`}>
              Open public identity
              <ExternalLink className="size-4" />
            </Link>
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="rounded-full border border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08] hover:text-white"
            onClick={onToggleSave}
          >
            {saved ? "Remove from saved" : "Save to shortlist"}
          </Button>
        </div>
      </div>
    </article>
  );
}

export function DiscoverPage() {
  const router = useRouter();
  const [state, setState] = useState<DiscoverState>({ status: "loading" });
  const [activeMode, setActiveMode] = useState<DiscoverMode>("CURATED");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const [savedUsernames, setSavedUsernames] = useState<string[]>([]);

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
                : "We could not open Discover right now. Please try again.",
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
      <DiscoverStatePage
        eyebrow="Creator discovery board"
        title="Opening Discover…"
        description="We are checking the session and loading the role-aware discovery surface."
        actions={null}
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <DiscoverStatePage
        eyebrow="Creator discovery board"
        title="Routing you into onboarding…"
        description="Discover opens after the role profile is ready, so we are taking you to the correct setup flow first."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <DiscoverStatePage
        eyebrow="Creator discovery board"
        title="Discover opens after sign-in."
        description="This page uses role context and creator identity data to curate people worth saving, benchmarking, or shortlisting."
        actions={
          <>
            <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full border border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08] hover:text-white"
            >
              <Link href="/register">Create account</Link>
            </Button>
          </>
        }
      />
    );
  }

  if (state.status === "error") {
    return (
      <DiscoverStatePage
        eyebrow="Creator discovery board"
        title="We could not open Discover."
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
              className="rounded-full border border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08] hover:text-white"
            >
              <Link href={getProductHomeHref()}>Go to Pulse</Link>
            </Button>
          </>
        }
      />
    );
  }

  const experience = buildDiscoverExperience(state.user);
  const activeModeMeta =
    discoverModes.find((mode) => mode.value === activeMode) ?? discoverModes[0];
  const visibleCreators = experience.creators.filter((creator) => {
    if (activeMode === "SAVED") {
      if (!savedUsernames.includes(creator.username)) {
        return false;
      }
    } else if (!creator.modes.includes(activeMode)) {
      return false;
    }

    if (!deferredQuery) {
      return true;
    }

    const haystack = [
      creator.displayName,
      creator.username,
      creator.headline,
      creator.tagline,
      creator.reasonLabel,
      creator.reasonBody,
      creator.featuredProofTitle,
      creator.location,
      creator.primaryPlatform,
      creator.rateLabel,
      ...creator.niches,
      ...creator.contentTypes,
      ...creator.skills,
      ...creator.trustChips,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(deferredQuery);
  });

  const savedCreators = experience.creators.filter((creator) =>
    savedUsernames.includes(creator.username),
  );

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#071320] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_14%_16%,rgba(34,211,238,0.16),transparent_24%),radial-gradient(circle_at_84%_12%,rgba(250,204,21,0.12),transparent_18%),radial-gradient(circle_at_78%_74%,rgba(167,139,250,0.12),transparent_22%),linear-gradient(180deg,rgba(7,16,31,0.98),rgba(4,10,20,1))]" />
      <div className="grid-surface absolute inset-0 opacity-[0.08]" />
      <div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-violet-400/12 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1600px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <DiscoverDock
          identity={`@${state.user.username}`}
          roleLabel={experience.roleLabel}
          query={query}
          onQueryChange={setQuery}
          onSignOut={() => {
            clearAuthSession();
            startTransition(() => {
              router.push("/login");
            });
          }}
        />

        <section className="grid gap-6 py-8 xl:grid-cols-[1.05fr_0.95fr] xl:items-start">
          <div className="space-y-6">
            <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-50 shadow-[0_14px_28px_rgba(34,211,238,0.08)]">
              {experience.kicker}
            </div>

            <div className="space-y-5">
              <h1 className="font-heading max-w-4xl text-5xl font-semibold tracking-[-0.06em] text-white sm:text-6xl xl:text-7xl">
                {experience.title}
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-slate-300">
                {experience.description}
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {experience.stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <article
                    key={stat.label}
                    className="rounded-[1.8rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_22px_60px_rgba(2,6,23,0.22)] backdrop-blur-xl"
                  >
                    <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 p-2 text-cyan-50">
                      <Icon className="size-4" />
                    </div>
                    <p className="mt-4 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-100/80">
                      {stat.label}
                    </p>
                    <p className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-white">
                      {stat.value}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      {stat.detail}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="relative overflow-hidden rounded-[2.3rem] border border-white/10 bg-white/[0.04] p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl">
            <div
              className={cn(
                "absolute inset-x-0 top-0 h-44 bg-gradient-to-br opacity-85",
                experience.roleAccent,
              )}
            />
            <div className="relative space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-100/80">
                    Board logic
                  </p>
                  <h2 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-white">
                    {experience.boardTitle}
                  </h2>
                </div>
                <div className="flex size-13 items-center justify-center rounded-[1.25rem] border border-cyan-300/18 bg-cyan-300/10 text-cyan-50">
                  <Sparkles className="size-5" />
                </div>
              </div>

              <p className="text-sm leading-7 text-slate-300">
                {experience.boardDescription}
              </p>

              <div className="grid gap-3">
                {experience.collections.map((collection) => (
                  <div
                    key={collection.label}
                    className="rounded-[1.6rem] border border-white/10 bg-slate-950/32 px-4 py-4"
                  >
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-100/80">
                      {collection.label}
                    </p>
                    <p className="font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-white">
                      {collection.title}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      {collection.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </section>

        <section className="py-4">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div className="space-y-2">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-400">
                Discover mode
              </p>
              <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-white">
                {activeModeMeta.label}
              </h2>
              <p className="max-w-2xl text-sm leading-7 text-slate-300">
                {activeModeMeta.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {discoverModes.map((mode) => (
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
                      ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-50 shadow-[0_14px_28px_rgba(34,211,238,0.08)]"
                      : "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white",
                  )}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr] xl:items-start">
          <div className="space-y-6">
            {visibleCreators.length ? (
              <div className="grid gap-5 xl:grid-cols-2">
                {visibleCreators.map((creator) => (
                  <DiscoverCreatorCard
                    key={creator.username}
                    creator={creator}
                    saved={savedUsernames.includes(creator.username)}
                    onToggleSave={() =>
                      setSavedUsernames((current) =>
                        current.includes(creator.username)
                          ? current.filter((item) => item !== creator.username)
                          : [...current, creator.username],
                      )
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 text-center shadow-[0_30px_90px_rgba(2,6,23,0.2)] backdrop-blur-2xl">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-100/80">
                  No match
                </p>
                <h3 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-white">
                  Broaden the search or switch discovery mode.
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">
                  Discover is filtering by mode and search together, so one smaller
                  query usually opens the board back up.
                </p>
              </div>
            )}
          </div>

          <div className="space-y-6 xl:sticky xl:top-28">
            <section className="rounded-[2.2rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-100/80">
                  Saved shortlist
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-white">
                  {savedCreators.length
                    ? `${savedCreators.length} creators saved locally`
                    : "Nothing saved yet"}
                </h2>
              </div>

              <div className="mt-5 space-y-3">
                {savedCreators.length ? (
                  savedCreators.map((creator) => (
                    <div
                      key={creator.username}
                      className="rounded-[1.5rem] border border-white/10 bg-slate-950/30 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-heading text-2xl font-semibold tracking-[-0.04em] text-white">
                            {creator.displayName}
                          </p>
                          <p className="mt-1 text-sm text-cyan-100">
                            {creator.reasonLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setSavedUsernames((current) =>
                              current.filter((item) => item !== creator.username),
                            )
                          }
                          className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs text-slate-300 transition hover:bg-white/[0.1] hover:text-white"
                        >
                          Remove
                        </button>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-300">
                        {creator.featuredProofTitle}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-[1.5rem] border border-dashed border-white/12 bg-slate-950/24 p-5 text-sm leading-7 text-slate-300">
                    Save creators here while comparing proof and fit. This local shortlist
                    is the bridge between Discover and future workspace-based saved lists.
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-[2.2rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-100/80">
                  Strategy cues
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-white">
                  Read discovery like a system, not a feed.
                </h2>
              </div>

              <div className="mt-5 space-y-3">
                {experience.insights.map((insight) => (
                  <div
                    key={insight.label}
                    className="rounded-[1.5rem] border border-white/10 bg-slate-950/30 p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      {insight.label}
                    </p>
                    <p className="font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-white">
                      {insight.value}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      {insight.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[2.2rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-100/80">
                  Next move
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-white">
                  Discovery should flow directly into execution.
                </h2>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  asChild
                  className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
                >
                  <Link href="/campaigns">
                    Open Campaigns
                    <Compass className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  className="rounded-full border border-white/10 bg-white/[0.05] text-white hover:bg-white/[0.1] hover:text-white"
                >
                  <Link href={getProductHomeHref()}>
                    Back to Pulse
                    <Sparkles className="size-4" />
                  </Link>
                </Button>
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
