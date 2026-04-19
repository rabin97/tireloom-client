"use client";

import {
  ArrowRight,
  BadgeCheck,
  Compass,
  Globe2,
  Layers3,
  MapPin,
  Sparkles,
  Star,
} from "lucide-react";
import Link from "next/link";
import { startTransition, useEffect, useMemo, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { ApiError, fetchCurrentUser } from "@/features/auth/api";
import { resolveAuthSession } from "@/features/auth/client-session";
import {
  generateFallbackPublicCreatorProfile,
  mapCurrentUserToPublicCreatorProfile,
  type PublicCreatorProfile,
} from "@/features/profile/data";
import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/mode-toggle";

const toneClasses = {
  cyan: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50",
  amber: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:text-amber-50",
  emerald: "border-emerald-300/18 bg-emerald-300/10 text-emerald-50",
  violet: "border-violet-300/18 bg-violet-300/10 text-violet-700 dark:text-violet-50",
  rose: "border-rose-300/18 bg-rose-300/10 text-rose-700 dark:text-rose-50",
} as const;

const proofToneClasses = {
  cyan: "from-cyan-300/20 via-sky-300/10 to-transparent",
  amber: "from-amber-300/18 via-orange-300/10 to-transparent",
  emerald: "from-emerald-300/18 via-teal-300/10 to-transparent",
  violet: "from-violet-300/18 via-fuchsia-300/10 to-transparent",
  rose: "from-rose-300/18 via-pink-300/10 to-transparent",
} as const;

export function PublicCreatorProfilePage({
  username,
}: {
  username: string;
}) {
  const fallbackProfile = useMemo(
    () => generateFallbackPublicCreatorProfile(username),
    [username],
  );
  const [profile, setProfile] = useState<PublicCreatorProfile>(fallbackProfile);
  const [isSessionBacked, setIsSessionBacked] = useState(false);
  const displayedProfile =
    profile.username === username ? profile : fallbackProfile;
  const sessionBackedForThisProfile =
    isSessionBacked && profile.username === username;

  useEffect(() => {
    let active = true;

    async function enrichFromCurrentSession() {
      const session = await resolveAuthSession();

      if (!session || session.user.username !== username) {
        return;
      }

      try {
        const user = await fetchCurrentUser(session.accessToken);
        const nextProfile = mapCurrentUserToPublicCreatorProfile(user);

        if (!nextProfile || nextProfile.username !== username || !active) {
          return;
        }

        startTransition(() => {
          setProfile(nextProfile);
          setIsSessionBacked(true);
        });
      } catch (error) {
        if (!active) {
          return;
        }

        if (error instanceof ApiError && error.statusCode === 401) {
          return;
        }
      }
    }

    void enrichFromCurrentSession();

    return () => {
      active = false;
    };
  }, [username]);

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-violet-400/12 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1600px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <header className="rounded-[2rem] app-chrome px-4 py-3 sm:px-5">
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
                    public creator identity
                  </p>
                </div>
              </Link>

              <div className="hidden items-center gap-2 rounded-full border border-slate-200/60 dark:border-white/8 bg-white/76 dark:bg-white/[0.03] p-1 lg:flex">
                {["Identity", "Proof", "Reviews", "Signals"].map((item) => (
                  <span
                    key={item}
                    className="rounded-full px-3 py-2 text-sm text-slate-600 dark:text-slate-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <ModeToggle />
              {sessionBackedForThisProfile ? (
                <Button
                  asChild
                  variant="ghost"
                  className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
                >
                  <Link href="/profile">Edit profile studio</Link>
                </Button>
              ) : null}
              <Button
                asChild
                variant="ghost"
                className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
              >
                <Link href="/pulse">Open Pulse</Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
              >
                <Link href={`/u/${displayedProfile.username}/media-kit`}>
                  View media kit
                </Link>
              </Button>
              <Button
                asChild
                className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
              >
                <Link href="/register">Create identity</Link>
              </Button>
            </div>
          </div>
        </header>

        <section className="grid gap-6 py-8 xl:grid-cols-[1.1fr_0.9fr] xl:items-start">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
                Creator public surface
              </span>
              <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-4 py-2 text-sm text-slate-600 dark:text-slate-300">
                @{displayedProfile.username}
              </span>
              <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-4 py-2 text-sm text-slate-600 dark:text-slate-300">
                {displayedProfile.profileStateLabel}
              </span>
              {sessionBackedForThisProfile ? (
                <span className="rounded-full border border-emerald-300/18 bg-emerald-300/10 px-4 py-2 text-sm text-emerald-50">
                  Live session-backed identity
                </span>
              ) : null}
            </div>

            <div className="space-y-5">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                {displayedProfile.tagline}
              </p>
              <h1 className="font-heading max-w-5xl text-5xl font-semibold tracking-[-0.065em] text-slate-950 dark:text-white sm:text-6xl xl:text-7xl">
                {displayedProfile.displayName}
              </h1>
            <p className="max-w-4xl font-heading text-3xl font-semibold leading-[1.06] tracking-[-0.05em] text-slate-100 sm:text-4xl">
                {displayedProfile.headline}
              </p>
              <p className="max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                {displayedProfile.bio}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {displayedProfile.trustChips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] px-3 py-2 text-sm text-slate-700 dark:text-slate-200"
                >
                  {chip}
                </span>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {displayedProfile.metrics.map((metric) => {
                const Icon = metric.icon;

                return (
                  <article
                    key={metric.label}
                    className="rounded-[1.8rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_24px_70px_rgba(2,6,23,0.22)] backdrop-blur-xl"
                  >
                    <div
                      className={cn(
                        "inline-flex rounded-full border p-2",
                        toneClasses[metric.tone],
                      )}
                    >
                      <Icon className="size-4" />
                    </div>
                    <p className="mt-4 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                      {metric.label}
                    </p>
                    <p className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {metric.value}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {metric.detail}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="space-y-5">
            <div className="relative overflow-hidden rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl">
              <div className="absolute inset-x-0 top-0 h-44 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.22),transparent_38%),radial-gradient(circle_at_85%_15%,rgba(250,204,21,0.14),transparent_26%)]" />
              <div className="relative space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                      Identity deck
                    </p>
                    <h2 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      A public creator page that reads like a trust surface.
                    </h2>
                  </div>
                  <div className="flex size-13 items-center justify-center rounded-[1.25rem] border border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50">
                    <Sparkles className="size-5" />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <SignalPill
                    icon={<MapPin className="size-4" />}
                    label="Based in"
                    value={displayedProfile.location}
                  />
                  <SignalPill
                    icon={<Compass className="size-4" />}
                    label="Primary platform"
                    value={displayedProfile.primaryPlatform}
                  />
                  <SignalPill
                    icon={<Layers3 className="size-4" />}
                    label="Rate context"
                    value={displayedProfile.rateLabel}
                  />
                  <SignalPill
                    icon={<BadgeCheck className="size-4" />}
                    label="Availability"
                    value={displayedProfile.availabilityLabel}
                  />
                </div>

                <div className="rounded-[1.8rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/34 p-5">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                    Why this page feels different
                  </p>
                  <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                    Instead of trapping the creator inside a left-profile / right-sidebar template,
                    this page treats identity, proof, and working style as one open public story.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-5">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                Creator fit
              </p>
              <div className="mt-4 grid gap-3">
                <CompactList label="Niches" values={displayedProfile.niches} />
                <CompactList label="Formats" values={displayedProfile.contentTypes} />
                <CompactList label="Languages" values={displayedProfile.languages} />
              </div>
            </div>
          </aside>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[2.4rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_30px_90px_rgba(2,6,23,0.24)] backdrop-blur-2xl sm:p-6">
            <div className="space-y-3">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                Featured proof
              </p>
              <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                Public proof blocks that help buyers feel the creator before the pitch deck.
              </h2>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {displayedProfile.proofBlocks.map((block) => (
                <article
                  key={block.title}
                  className="group relative overflow-hidden rounded-[1.9rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/32 p-5 shadow-[0_20px_60px_rgba(2,6,23,0.18)]"
                >
                  <div
                    className={cn(
                      "absolute inset-x-0 top-0 h-24 bg-gradient-to-br opacity-90",
                      proofToneClasses[block.tone],
                    )}
                  />
                  <div className="relative space-y-4">
                    <div>
                      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                        {block.label}
                      </p>
                      <h3 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                        {block.title}
                      </h3>
                    </div>

                    <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                      {block.summary}
                    </p>

                    <p className="text-sm font-semibold uppercase tracking-[0.12em] text-cyan-700 dark:text-cyan-100">
                      {block.metric}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {block.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/88 dark:bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <section className="rounded-[2.2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Working style
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  The commercial story is visible, not hidden in a contact email.
                </h2>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {displayedProfile.collaborationModes.map((mode) => (
                  <span
                    key={mode}
                    className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/88 dark:bg-white/[0.06] px-3 py-2 text-sm text-slate-700 dark:text-slate-200"
                  >
                    {mode}
                  </span>
                ))}
              </div>

              <div className="mt-6 grid gap-3">
                {displayedProfile.signalBlocks.map((signal) => (
                  <div
                    key={signal.label}
                    className="rounded-[1.5rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                      {signal.label}
                    </p>
                    <p className="font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {signal.value}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {signal.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[2.2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
              <div className="space-y-3">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Reviews and voice
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  Trust should sound human on the page.
                </h2>
              </div>

              <div className="mt-5 space-y-3">
                {displayedProfile.reviews.map((review) => (
                  <article
                    key={`${review.name}-${review.role}`}
                    className="rounded-[1.6rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-4"
                  >
                    <div className="flex items-center gap-2 text-amber-200">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star key={`${review.name}-${index}`} className="size-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-200">
                      “{review.quote}”
                    </p>
                    <p className="mt-4 font-medium text-slate-950 dark:text-white">{review.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{review.role}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </section>

        <section className="pt-8">
          <div className="rounded-[2.4rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_30px_90px_rgba(2,6,23,0.22)] backdrop-blur-2xl">
            <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr] xl:items-center">
              <div className="space-y-4">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  Skills stack
                </p>
                <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                  Public identity works better when creative language and commercial language sit side by side.
                </h2>
                <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                  This section intentionally feels more like a capability board than a resume list. It helps
                  teams understand how the creator thinks, works, and converts profile trust into collaboration confidence.
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {displayedProfile.skills.map((skill, index) => (
                  <div
                    key={skill}
                    className="rounded-[1.6rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/28 p-4"
                  >
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500">
                      Skill lane {index + 1}
                    </p>
                    <p className="font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {skill}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                asChild
                className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
              >
                <Link href="/register">
                  Build a creator identity like this
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] text-slate-950 dark:text-white hover:bg-white/[0.1] hover:text-slate-950 dark:hover:text-white"
              >
                <Link href="/pulse">
                  Explore Pulse
                  <Globe2 className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function SignalPill({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-[1.5rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 px-4 py-4">
      <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-100">
        {icon}
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
          {label}
        </p>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-950 dark:text-white">{value}</p>
    </div>
  );
}

function CompactList({
  label,
  values,
}: {
  label: string;
  values: string[];
}) {
  return (
    <div className="rounded-[1.5rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {values.map((value) => (
          <span
            key={value}
            className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/88 dark:bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            {value}
          </span>
        ))}
      </div>
    </div>
  );
}
