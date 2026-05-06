"use client";

import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  ExternalLink,
  Globe2,
  MapPin,
  Sparkles,
  Users2,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { startTransition, useEffect, useMemo, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import { ApiError, fetchCurrentUser } from "@/features/auth/api";
import {
  generateFallbackPublicBrandProfile,
  mapCurrentUserToPublicBrandProfile,
  type BrandCollabRecord,
  type PublicBrandProfile,
  type SocialChannel,
  type TargetingSignal,
} from "@/features/profile/data";
import { cn } from "@/lib/utils";
import type { SessionPayload } from "@/lib/session-verify";

const toneClasses = {
  cyan: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50",
  amber: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:text-amber-50",
  emerald: "border-emerald-300/18 bg-emerald-300/10 text-emerald-50",
  violet: "border-violet-300/18 bg-violet-300/10 text-violet-700 dark:text-violet-50",
  rose: "border-rose-300/18 bg-rose-300/10 text-rose-700 dark:text-rose-50",
} as const;

const outcomeClasses: Record<BrandCollabRecord["outcome"], string> = {
  "Repeat collab": "border-emerald-300/18 bg-emerald-300/10 text-emerald-50",
  "Performance lift": "border-violet-300/18 bg-violet-300/10 text-violet-700 dark:text-violet-50",
  "Brand launch": "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:text-amber-50",
  "UGC campaign": "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50",
};

function SignalPill({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-[1.4rem] border border-slate-200/70 dark:border-white/10 bg-slate-950/35 p-4">
      <div className="mt-0.5 flex size-10 items-center justify-center rounded-[0.9rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-300">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-200">{value}</p>
      </div>
    </div>
  );
}

export function PublicBrandProfilePage({
  slug,
  initialSession,
}: {
  slug: string;
  initialSession?: SessionPayload | null;
}) {
  const fallbackProfile = useMemo(
    () => generateFallbackPublicBrandProfile(slug),
    [slug],
  );
  const [profile, setProfile] = useState<PublicBrandProfile>(fallbackProfile);
  const [isSessionBacked, setIsSessionBacked] = useState(false);

  const displayedProfile =
    profile.workspaceSlug === slug ? profile : fallbackProfile;
  const sessionBackedForThisProfile =
    isSessionBacked && profile.workspaceSlug === slug;

  useEffect(() => {
    let active = true;

    async function enrichFromCurrentSession() {
      if (!initialSession?.accessToken) {
        return;
      }

      try {
        const user = await fetchCurrentUser(initialSession.accessToken);
        const nextProfile = mapCurrentUserToPublicBrandProfile(user);

        if (!nextProfile || !active) {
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
  }, [initialSession, slug]);

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-amber-400/12 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-orange-400/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1280px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        {/* ── Header nav ── */}
        <header className="rounded-[2rem] app-chrome px-4 py-3 sm:px-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-amber-300 via-orange-400 to-yellow-300 text-sm font-bold text-slate-950 shadow-[0_14px_32px_rgba(251,191,36,0.28)]">
                  T
                </div>
                <div>
                  <p className="font-heading text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                    Tierloom
                  </p>
                  <p className="text-xs tracking-[0.08em] text-slate-500 dark:text-slate-400">
                    public brand identity
                  </p>
                </div>
              </Link>

              <div className="hidden items-center gap-2 rounded-full border border-slate-200/60 dark:border-white/8 bg-white/76 dark:bg-white/[0.03] p-1 lg:flex">
                {["Identity", "Signals", "Collabs", "Reach"].map((item) => (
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
                  <Link href="/profile">Edit brand studio</Link>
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
                className="rounded-full bg-white text-slate-950 hover:bg-amber-50"
              >
                <Link href="/register">Pitch this brand</Link>
              </Button>
            </div>
          </div>
        </header>

        {/* ── Hero grid ── */}
        <section className="grid gap-6 py-8 xl:grid-cols-[1.1fr_0.9fr] xl:items-start">
          {/* Left column — identity */}
          <div className="space-y-6">
            {/* Kicker pills */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-amber-300/18 bg-amber-300/10 px-4 py-2 text-sm text-amber-700 dark:text-amber-50">
                Brand public surface
              </span>
              <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-4 py-2 text-sm text-slate-600 dark:text-slate-300">
                @{displayedProfile.workspaceSlug}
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

            {/* Identity block */}
            <div className="space-y-5">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-amber-700/80 dark:text-amber-100/80">
                {displayedProfile.industry[0]}
              </p>
              <h1 className="font-heading max-w-5xl text-5xl font-semibold tracking-[-0.065em] text-slate-950 dark:text-white sm:text-6xl xl:text-7xl">
                {displayedProfile.companyName}
              </h1>
              <p className="max-w-4xl font-heading text-3xl font-semibold leading-[1.06] tracking-[-0.05em] text-slate-100 sm:text-4xl">
                {displayedProfile.tagline}
              </p>
              <p className="max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                {displayedProfile.description}
              </p>
            </div>

            {/* Social links */}
            {displayedProfile.socialChannels.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {displayedProfile.socialChannels.map((channel) => (
                  <a
                    key={channel.platform}
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200/70 dark:border-white/10 bg-white/84 dark:bg-white/[0.05] px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 transition hover:border-amber-300/30 hover:bg-amber-300/8"
                  >
                    <ExternalLink className="size-3.5" />
                    {channel.platform}
                  </a>
                ))}
              </div>
            ) : null}

            {/* Trust chips */}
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

            {/* Metric cards */}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {displayedProfile.metrics.map((metric) => {
                const Icon = metric.icon;

                return (
                  <article
                    key={metric.label}
                    className="rounded-sm border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_24px_70px_rgba(2,6,23,0.22)] backdrop-blur-xl"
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

          {/* Right sidebar — identity deck */}
          <aside className="space-y-5">
            <div className="relative overflow-hidden rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl">
              <div className="absolute inset-x-0 top-0 h-44 bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.22),transparent_38%),radial-gradient(circle_at_85%_15%,rgba(34,211,238,0.14),transparent_26%)]" />
              <div className="relative space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700/80 dark:text-amber-100/80">
                      Brand deck
                    </p>
                    <h2 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      A public commercial identity that creators can act on.
                    </h2>
                  </div>
                  <div className="flex size-13 items-center justify-center rounded-[1.25rem] border border-amber-300/18 bg-amber-300/10 text-amber-700 dark:text-amber-50">
                    <Sparkles className="size-5" />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <SignalPill
                    icon={<MapPin className="size-4" />}
                    label="Headquarters"
                    value={displayedProfile.headquarters || "Not set"}
                  />
                  <SignalPill
                    icon={<Building2 className="size-4" />}
                    label="Industry"
                    value={displayedProfile.industry[0] ?? "—"}
                  />
                  <SignalPill
                    icon={<Globe2 className="size-4" />}
                    label="Website"
                    value={
                      displayedProfile.websiteUrl
                        ? displayedProfile.websiteUrl.replace(/^https?:\/\/(www\.)?/, "")
                        : "Not set"
                    }
                  />
                  <SignalPill
                    icon={<Wallet className="size-4" />}
                    label="Avg budget"
                    value={displayedProfile.avgCampaignBudget || "Not disclosed"}
                  />
                </div>

                {displayedProfile.avgCampaignBudget ? (
                  <div className="mt-4 flex items-center justify-between gap-4 rounded-[1.4rem] border border-amber-300/18 bg-amber-300/8 px-4 py-3">
                    <div>
                      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-amber-700/80 dark:text-amber-100/80">
                        Campaign budget band
                      </p>
                      <p className="font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                        {displayedProfile.avgCampaignBudget} avg
                      </p>
                    </div>
                    <Wallet className="size-5 shrink-0 text-amber-700 dark:text-amber-100/80" />
                  </div>
                ) : null}
              </div>
            </div>

            {/* Creator fit summary */}
            <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-5">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700/80 dark:text-amber-100/80">
                Creator fit
              </p>
              <div className="mt-4 grid gap-3">
                <CompactList label="Target niches" values={displayedProfile.targetNiches} />
                <CompactList label="Preferred platforms" values={displayedProfile.preferredPlatforms} />
                <CompactList label="Creator tiers" values={displayedProfile.preferredCreatorTiers} />
              </div>
            </div>
          </aside>
        </section>

        {/* ── Collab intent ── */}
        <section className="space-y-5 mt-2">
          <div className="space-y-3">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700/80 dark:text-amber-100/80">
              Collab intent
            </p>
            <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
              Who this brand wants to work with.
            </h2>
            <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              These signals shape how this brand sources and selects creators for campaigns.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {displayedProfile.targetingSignals.map((signal) => (
              <TargetingCard key={signal.eyebrow} signal={signal} />
            ))}
          </div>
        </section>

        {/* ── Social presence ── */}
        <section className="space-y-5 mt-8">
          <div className="space-y-3">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700/80 dark:text-amber-100/80">
              Social presence
            </p>
            <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
              Channels where this brand publishes.
            </h2>
            <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              A brand&apos;s own social output signals aesthetic, tone, and audience — read it before pitching.
            </p>
          </div>

          {displayedProfile.socialChannels.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {displayedProfile.socialChannels.map((channel) => (
                <SocialChannelCard key={channel.platform} channel={channel} />
              ))}
            </div>
          ) : (
            <div className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-8 text-center">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                No links added
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                This brand hasn&apos;t connected their social channels yet.
              </p>
            </div>
          )}
        </section>

        {/* ── Track record ── */}
        <section className="space-y-5 mt-8">
          <div className="space-y-3">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700/80 dark:text-amber-100/80">
              Track record
            </p>
            <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
              Campaigns this brand has run with creators.
            </h2>
            <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              Closed programs become trust signals. Patterns here tell you more than a brief ever will.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {displayedProfile.collabRecords.map((record) => (
              <CollabCard key={`${record.year}-${record.title}`} record={record} />
            ))}
          </div>
        </section>

        {/* ── Creator signals panel ── */}
        <section className="mt-8">
          <div className="relative overflow-hidden rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl">
            <div className="absolute inset-x-0 top-0 h-36 bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.18),transparent_38%),radial-gradient(circle_at_85%_15%,rgba(34,211,238,0.12),transparent_28%)]" />
            <div className="relative space-y-6">
              <div className="space-y-2">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700/80 dark:text-amber-100/80">
                  Before you pitch
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  Creator-relevant signals at a glance.
                </h2>
                <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                  These fields are set by the brand — they reflect what the team looks for in creator partners.
                </p>
              </div>

              <div className="space-y-3">
                {displayedProfile.creatorReadiness.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-4 rounded-[1.2rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 px-4 py-3"
                  >
                    <p className="text-sm text-slate-700 dark:text-slate-200">{row.label}</p>
                    <span
                      className={cn(
                        "inline-flex size-7 shrink-0 items-center justify-center rounded-full border",
                        row.isSet
                          ? "border-emerald-300/18 bg-emerald-300/10 text-emerald-100"
                          : "border-slate-200/70 dark:border-white/12 bg-white/80 dark:bg-white/[0.04] text-slate-500",
                      )}
                    >
                      <CheckCircle2 className="size-4" />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Footer CTA ── */}
        <section className="grid gap-6 mt-8 xl:grid-cols-[1.04fr_0.96fr]">
          {/* Left — how it works */}
          <div className="rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700/80 dark:text-amber-100/80">
              How it works
            </p>
            <h2 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
              Brands and creators find each other through identity, not cold outreach.
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
              On Tierloom, a brand&apos;s public profile is their first touchpoint with creators. It replaces a pitch deck with a living commercial identity — updated by the team, readable by anyone.
            </p>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {[
                {
                  title: "Identity before briefs",
                  body: "A brand's profile tells creators more than a brief does. It shows culture, budget posture, and collab history.",
                },
                {
                  title: "Trust through track record",
                  body: "Closed campaigns become signals. Repeat collabs and outcome chips build credibility faster than claims.",
                },
                {
                  title: "Fit before pitch",
                  body: "Creator-tier, niche, and platform preferences reduce noise — only aligned creators reach out.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-[1.6rem] border border-slate-200/70 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/30 p-4"
                >
                  <p className="font-heading text-xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
                    {item.title}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — action panel */}
          <div className="relative overflow-hidden rounded-[2.3rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl">
            <div className="absolute inset-x-0 top-0 h-44 bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.22),transparent_38%),radial-gradient(circle_at_85%_15%,rgba(34,211,238,0.14),transparent_26%)]" />
            <div className="relative space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700/80 dark:text-amber-100/80">
                    Next step
                  </p>
                  <h2 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    Ready to pitch this brand?
                  </h2>
                </div>
                <div className="flex size-13 items-center justify-center rounded-[1.25rem] border border-amber-300/18 bg-amber-300/10 text-amber-700 dark:text-amber-50">
                  <Sparkles className="size-5" />
                </div>
              </div>

              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                Create your creator identity on Tierloom to pitch this brand directly. Your profile does the qualifying — they&apos;ll know you&apos;re the right fit before you send a word.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  asChild
                  className="rounded-full bg-white text-slate-950 hover:bg-amber-50"
                >
                  <Link href="/register">
                    Create your identity
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white"
                >
                  <Link href="/pulse">
                    <Compass className="mr-2 size-4" />
                    Back to Pulse
                  </Link>
                </Button>
                {sessionBackedForThisProfile ? (
                  <Button
                    asChild
                    variant="ghost"
                    className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white hover:bg-white/[0.08]"
                  >
                    <Link href="/profile">Edit brand studio</Link>
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function CompactList({ label, values }: { label: string; values: string[] }) {
  return (
    <div className="space-y-2">
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {values.length > 0 ? (
          values.map((v) => (
            <span
              key={v}
              className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/88 dark:bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              {v}
            </span>
          ))
        ) : (
          <span className="text-xs text-slate-500 dark:text-slate-400">Not specified</span>
        )}
      </div>
    </div>
  );
}

function TargetingCard({ signal }: { signal: TargetingSignal }) {
  return (
    <article className="rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_22px_60px_rgba(2,6,23,0.18)] backdrop-blur-xl">
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700/80 dark:text-amber-100/80">
        {signal.eyebrow}
      </p>
      <h3 className="font-heading mt-3 text-xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
        {signal.heading}
      </h3>
      <div className="mt-4 flex flex-wrap gap-2">
        {signal.chips.map((chip) => (
          <span
            key={chip}
            className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/88 dark:bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            {chip}
          </span>
        ))}
      </div>
    </article>
  );
}

function SocialChannelCard({ channel }: { channel: SocialChannel }) {
  return (
    <article className="relative overflow-hidden rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_22px_60px_rgba(2,6,23,0.18)] backdrop-blur-xl">
      <p className="font-heading text-xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
        {channel.platform}
      </p>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        {channel.contentLabel}
      </p>
      <a
        href={channel.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-300/18 bg-amber-300/10 px-4 py-2 text-sm font-medium text-amber-700 dark:text-amber-50 transition hover:bg-amber-300/16"
      >
        View channel
        <ArrowRight className="size-3.5" />
      </a>
    </article>
  );
}

function CollabCard({ record }: { record: BrandCollabRecord }) {
  return (
    <article className="relative overflow-hidden rounded-[2rem] border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-5 shadow-[0_22px_60px_rgba(2,6,23,0.18)] backdrop-blur-xl">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            {record.year}
          </p>
          <h3 className="font-heading text-xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
            {record.title}
          </h3>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em]",
            outcomeClasses[record.outcome],
          )}
        >
          {record.outcome}
        </span>
      </div>

      <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
        {record.body}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {record.chips.map((chip) => (
          <span
            key={chip}
            className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/88 dark:bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            {chip}
          </span>
        ))}
      </div>
    </article>
  );
}
