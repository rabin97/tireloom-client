"use client";

import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Globe2,
  MapPin,
  Sparkles,
} from "lucide-react";
import Image, { type ImageLoaderProps } from "next/image";
import Link from "next/link";
import { startTransition, useEffect, useMemo, useState } from "react";

import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import {
  createFallbackCreatorMediaKit,
  mapCurrentUserToCreatorMediaKit,
  type CreatorMediaKit,
} from "@/features/profile/media-kit-data";
import { creatorProfileApi } from "@/features/profile-new/api";
import { TierBadge } from "@/features/profile-new/components/tier-badge";
import { mapCreatorProfileToProfileNewData } from "@/features/profile-new/data-mappers";
import { VerifiedBadge } from "@/features/profile-new/components/verified-badge";

type PublicCreatorMediaKitPageProps = {
  username: string;
};

const sectionLinks = [
  { label: "Overview", href: "#overview" },
  { label: "Audience", href: "#audience" },
  { label: "Rate Card", href: "#rate-card" },
  { label: "Proof", href: "#proof" },
];

function passthroughImageLoader({ src }: ImageLoaderProps) {
  return src;
}

function PortraitPanel({ kit }: { kit: CreatorMediaKit }) {
  return (
    <div className="app-deep-card relative flex min-h-[24rem] overflow-hidden rounded-[2.2rem] border border-slate-200/70 p-5 dark:border-white/10 sm:min-h-[30rem] sm:p-6">
      <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(15,23,42,0.06)_0,rgba(15,23,42,0.06)_2px,transparent_2px,transparent_14px)] dark:bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.05)_0,rgba(255,255,255,0.05)_2px,transparent_2px,transparent_14px)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_28%),radial-gradient(circle_at_86%_18%,rgba(251,191,36,0.12),transparent_22%)]" />

      {kit.portraitUrl ? (
        <Image
          fill
          unoptimized
          loader={passthroughImageLoader}
          src={kit.portraitUrl}
          alt={`${kit.displayName} portrait`}
          sizes="(min-width: 1280px) 38vw, 100vw"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}

      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/46 via-slate-950/12 to-transparent" />

      <div className="relative flex w-full flex-col justify-between">
        <div className="flex items-start justify-between gap-4">
          <div className="rounded-full border border-slate-200/70 bg-white/86 px-3 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-slate-600 dark:border-white/10 dark:bg-slate-950/40 dark:text-slate-300">
            Portrait / Press-ready
          </div>

          <div className="flex items-center gap-2">
            {kit.isVerified ? (
              <span className="flex size-11 items-center justify-center rounded-[1.1rem] border border-white/20 bg-white/18 backdrop-blur-md">
                <VerifiedBadge size={24} />
              </span>
            ) : null}
            <span className="rounded-[1.1rem] border border-white/20 bg-white/18 px-3 py-2 backdrop-blur-md">
              <TierBadge tier={kit.tier} size={30} />
            </span>
          </div>
        </div>

        {!kit.portraitUrl ? (
          <div className="relative flex flex-1 items-center justify-center">
            <div className="flex size-36 items-center justify-center rounded-full border border-white/30 bg-white/82 font-heading text-5xl font-semibold tracking-[-0.08em] text-slate-950 shadow-[0_24px_60px_rgba(15,23,42,0.18)] dark:bg-slate-950/55 dark:text-white">
              {kit.initials}
            </div>
          </div>
        ) : null}

        <div className="relative mt-auto rounded-[1.7rem] border border-white/18 bg-slate-950/58 p-4 text-white backdrop-blur-xl">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-cyan-100/82">
            Media kit notes
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div>
              <p className="text-[0.68rem] uppercase tracking-[0.2em] text-white/55">
                Available
              </p>
              <p className="mt-1 text-sm leading-6 text-white/92">
                {kit.availabilityLabel}
              </p>
            </div>
            <div>
              <p className="text-[0.68rem] uppercase tracking-[0.2em] text-white/55">
                Response
              </p>
              <p className="mt-1 text-sm leading-6 text-white/92">
                {kit.responseTimeLabel}
              </p>
            </div>
            <div>
              <p className="text-[0.68rem] uppercase tracking-[0.2em] text-white/55">
                Updated
              </p>
              <p className="mt-1 text-sm leading-6 text-white/92">
                {kit.lastUpdatedLabel}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsStrip({ kit }: { kit: CreatorMediaKit }) {
  return (
    <section className="overflow-hidden rounded-[2rem] border border-slate-200/70 bg-white/86 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="grid divide-y divide-slate-200/70 dark:divide-white/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-5">
        {kit.statBlocks.map((stat) => {
          const Icon = stat.icon;

          return (
            <article key={stat.label} className="p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-2xl border border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-100">
                  <Icon className="size-4" />
                </div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                  {stat.label}
                </p>
              </div>
              <p className="font-heading mt-5 text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                {stat.value}
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {stat.detail}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function AudienceTable({ kit }: { kit: CreatorMediaKit }) {
  return (
    <section
      id="audience"
      className="app-deep-card overflow-hidden rounded-[2.2rem] border border-slate-200/70 p-6 dark:border-white/10"
    >
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-cyan-700/80 dark:text-cyan-100/80">
        Audience
      </p>
      <h2 className="font-heading mt-4 text-4xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
        Where the audience signal feels strongest.
      </h2>

      <div className="mt-7 overflow-hidden rounded-[1.6rem] border border-slate-200/70 dark:border-white/10">
        <table className="w-full border-collapse text-left">
          <tbody>
            {kit.audienceRows.map((row) => (
              <tr
                key={row.label}
                className="border-b border-slate-200/70 last:border-b-0 dark:border-white/10"
              >
                <th className="px-4 py-4 text-sm font-medium text-slate-700 dark:text-slate-200 sm:px-5">
                  {row.label}
                </th>
                <td className="px-4 py-4 text-right font-heading text-xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white sm:px-5">
                  {row.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-sm leading-6 text-slate-500 dark:text-slate-400">
        {kit.audienceFootnote}
      </p>
    </section>
  );
}

function RateCardTable({ kit }: { kit: CreatorMediaKit }) {
  return (
    <section
      id="rate-card"
      className="app-deep-card overflow-hidden rounded-[2.2rem] border border-slate-200/70 p-6 dark:border-white/10"
    >
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-cyan-700/80 dark:text-cyan-100/80">
        Rate card
      </p>
      <h2 className="font-heading mt-4 text-4xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
        Clear entry points for a shortlist, test, or bundle.
      </h2>

      <div className="mt-7 overflow-hidden rounded-[1.6rem] border border-slate-200/70 dark:border-white/10">
        <table className="w-full border-collapse text-left">
          <tbody>
            {kit.rateCard.map((row) => (
              <tr
                key={row.label}
                className="border-b border-slate-200/70 last:border-b-0 dark:border-white/10"
              >
                <td className="px-4 py-4 sm:px-5">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {row.label}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {row.detail}
                  </p>
                </td>
                <td className="px-4 py-4 text-right font-heading text-xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white sm:px-5">
                  {row.price}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ProofCard({
  proof,
  index,
}: {
  proof: CreatorMediaKit["proofCases"][number];
  index: number;
}) {
  return (
    <article className="app-deep-card group overflow-hidden rounded-[2rem] border border-slate-200/70 p-4 transition-transform duration-300 hover:-translate-y-1 dark:border-white/10">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] border border-slate-200/70 dark:border-white/10">
        {proof.coverUrl ? (
          <Image
            fill
            unoptimized
            loader={passthroughImageLoader}
            src={proof.coverUrl}
            alt={proof.title}
            sizes="(min-width: 1024px) 28vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="aspect-[16/10] bg-[repeating-linear-gradient(135deg,rgba(15,23,42,0.05)_0,rgba(15,23,42,0.05)_2px,transparent_2px,transparent_14px)] dark:bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.05)_0,rgba(255,255,255,0.05)_2px,transparent_2px,transparent_14px)]">
            <div className="flex h-full items-end bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.18),transparent_30%),radial-gradient(circle_at_86%_18%,rgba(251,191,36,0.12),transparent_20%)] p-4">
              <div className="rounded-full border border-slate-200/70 bg-white/86 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-slate-600 dark:border-white/10 dark:bg-slate-950/40 dark:text-slate-300">
                Case {index + 1}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="px-1 pb-1 pt-5">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
          {proof.label}
        </p>
        <h3 className="font-heading mt-3 text-[1.9rem] font-semibold leading-[1.02] tracking-[-0.04em] text-slate-950 dark:text-white">
          {proof.title}
        </h3>
        <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">
          {proof.summary}
        </p>
        <div className="mt-5 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-cyan-700 dark:text-cyan-100">
            {proof.result}
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            {proof.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200/70 bg-white/88 px-3 py-1 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

export function PublicCreatorMediaKitPage({
  username,
}: PublicCreatorMediaKitPageProps) {
  const fallbackKit = useMemo(
    () => createFallbackCreatorMediaKit(username),
    [username],
  );
  const [kit, setKit] = useState<CreatorMediaKit>(fallbackKit);
  const [isSessionBacked, setIsSessionBacked] = useState(false);
  const displayedKit = kit.username === username ? kit : fallbackKit;
  const sessionBackedForThisProfile =
    isSessionBacked && kit.username === username;

  useEffect(() => {
    let active = true;

    async function hydrateFromProfileStudio() {
      const current = await resolveCurrentUserSession();

      if (!current || current.user.username !== username) {
        return;
      }

      const profile = await creatorProfileApi.getCreatorProfile(
        current.session.accessToken,
      );
      const studioData = mapCreatorProfileToProfileNewData(
        profile,
        current.user,
      );
      const nextKit = mapCurrentUserToCreatorMediaKit(current.user, studioData);

      if (!nextKit || !active) {
        return;
      }

      startTransition(() => {
        setKit(nextKit);
        setIsSessionBacked(true);
      });
    }

    void hydrateFromProfileStudio();

    return () => {
      active = false;
    };
  }, [username]);

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-8rem] top-16 size-80 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="absolute bottom-[-10rem] right-[-5rem] size-[28rem] rounded-full bg-amber-300/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1280px] px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <header className="app-chrome rounded-[2rem] px-4 py-3 sm:px-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-[1.2rem] bg-gradient-to-br from-cyan-300 via-blue-500 to-teal-300 text-sm font-bold text-slate-950 shadow-[0_14px_32px_rgba(34,211,238,0.28)]">
                  T
                </div>
                <div>
                  <p className="font-heading text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                    Tierloom
                  </p>
                  <p className="text-xs tracking-[0.08em] text-slate-500 dark:text-slate-400">
                    creator media kit
                  </p>
                </div>
              </Link>

              <div className="flex flex-wrap gap-2 lg:ml-3">
                {sectionLinks.map((section) => (
                  <a
                    key={section.href}
                    href={section.href}
                    className="rounded-full border border-slate-200/70 bg-white/84 px-3 py-2 text-sm text-slate-600 transition hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:text-white"
                  >
                    {section.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <ModeToggle />
              <Button
                asChild
                variant="ghost"
                className="rounded-full border border-slate-200/70 bg-white/80 px-4 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
              >
                <Link href={`/u/${displayedKit.username}`}>Open public profile</Link>
              </Button>
              {sessionBackedForThisProfile ? (
                <Button
                  asChild
                  className="rounded-full bg-slate-950 px-4 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                >
                  <Link href="/profile-new">Edit in studio</Link>
                </Button>
              ) : (
                <Button
                  asChild
                  className="rounded-full bg-slate-950 px-4 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                >
                  <Link href="/register">Create identity</Link>
                </Button>
              )}
            </div>
          </div>
        </header>

        <section
          id="overview"
          className="dark-panel relative mt-6 overflow-hidden rounded-[2.75rem] border border-slate-200/70 px-6 py-7 soft-ring dark:border-white/10 sm:px-8 sm:py-8 lg:px-10"
        >
          <div className="grid-surface absolute inset-0 opacity-15" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.14),transparent_28%),radial-gradient(circle_at_86%_18%,rgba(251,191,36,0.1),transparent_20%),linear-gradient(180deg,rgba(255,255,255,0.04),transparent_40%)]" />

          <div className="relative grid gap-8 xl:grid-cols-[1.05fr_0.95fr] xl:items-start">
            <div className="space-y-7">
              <div className="flex flex-wrap gap-3">
                <span className="rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-100">
                  Creator / @{displayedKit.username}
                </span>
                <span className="rounded-full border border-slate-200/70 bg-white/80 px-4 py-2 text-sm text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                  {displayedKit.lastUpdatedLabel}
                </span>
              </div>

              <div className="space-y-4">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.26em] text-cyan-700/80 dark:text-cyan-100/80">
                  {displayedKit.tagline}
                </p>

                <h1 className="font-heading text-[clamp(3.9rem,11vw,7rem)] font-semibold leading-[0.84] tracking-[-0.08em] text-slate-950 dark:text-white">
                  <span className="block">{displayedKit.firstName}</span>
                  <span className="block text-cyan-700 dark:text-cyan-200">
                    {displayedKit.lastName || "Media Kit"}
                  </span>
                </h1>

                <p className="max-w-4xl font-heading text-[1.95rem] font-semibold leading-[1.08] tracking-[-0.05em] text-slate-800 dark:text-slate-100 sm:text-[2.35rem]">
                  {displayedKit.headline}
                </p>

                <p className="max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                  {displayedKit.introduction}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {displayedKit.trustChips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-slate-200/70 bg-white/86 px-3 py-2 text-sm text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-[1.6rem] border border-slate-200/70 bg-white/86 p-4 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.05]">
                  <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-100">
                    <MapPin className="size-4" />
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em]">
                      Based in
                    </p>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-200">
                    {displayedKit.location}
                  </p>
                </div>
                <div className="rounded-[1.6rem] border border-slate-200/70 bg-white/86 p-4 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.05]">
                  <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-100">
                    <Globe2 className="size-4" />
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em]">
                      Primary platform
                    </p>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-200">
                    {displayedKit.primaryPlatform}
                  </p>
                </div>
                <div className="rounded-[1.6rem] border border-slate-200/70 bg-white/86 p-4 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.05]">
                  <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-100">
                    <CalendarClock className="size-4" />
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em]">
                      Response window
                    </p>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-200">
                    {displayedKit.responseTimeLabel}
                  </p>
                </div>
              </div>
            </div>

            <PortraitPanel kit={displayedKit} />
          </div>
        </section>

        <div className="mt-6">
          <StatsStrip kit={displayedKit} />
        </div>

        <section className="mt-6 grid gap-6 xl:grid-cols-[0.2fr_0.8fr]">
          <div className="px-2 pt-3">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.26em] text-slate-500 dark:text-slate-400">
              About
            </p>
          </div>

          <div className="app-deep-card rounded-[2.3rem] border border-slate-200/70 p-6 dark:border-white/10 sm:p-8">
            <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
              <div>
                <p className="font-heading text-3xl font-semibold leading-[1.08] tracking-[-0.04em] text-slate-950 first-letter:float-left first-letter:mr-3 first-letter:font-heading first-letter:text-6xl first-letter:leading-[0.8] first-letter:text-cyan-700 dark:text-white dark:first-letter:text-cyan-200 sm:text-[2.4rem]">
                  {displayedKit.aboutLead}
                </p>
              </div>

              <div className="space-y-5 text-base leading-8 text-slate-600 dark:text-slate-300">
                {displayedKit.aboutColumns.map((column) => (
                  <p key={column}>{column}</p>
                ))}

                <div className="rounded-[1.6rem] border border-slate-200/70 bg-slate-950/4 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                  <div className="flex items-start gap-3">
                    <div className="flex size-10 items-center justify-center rounded-2xl border border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-100">
                      <Sparkles className="size-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Focus areas right now
                      </p>
                      <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                        {displayedKit.focusAreas.join(" • ")}
                      </p>
                      <p className="mt-1 text-sm leading-7 text-slate-600 dark:text-slate-300">
                        Formats: {displayedKit.formats.join(" • ")}
                      </p>
                      <p className="mt-1 text-sm leading-7 text-slate-600 dark:text-slate-300">
                        Languages: {displayedKit.languages.join(" • ")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <AudienceTable kit={displayedKit} />
          <RateCardTable kit={displayedKit} />
        </section>

        <section id="proof" className="mt-6">
          <div className="px-1">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-cyan-700/80 dark:text-cyan-100/80">
              Proof of work
            </p>
            <h2 className="font-heading mt-4 max-w-3xl text-4xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white sm:text-5xl">
              Selected work that helps a buyer feel the creator before the pitch deck opens.
            </h2>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {displayedKit.proofCases.map((proof, index) => (
              <ProofCard key={`${proof.title}-${index}`} proof={proof} index={index} />
            ))}
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-3">
          {displayedKit.principles.map((principle) => (
            <article
              key={principle.title}
              className="app-deep-card rounded-[2rem] border border-slate-200/70 p-6 dark:border-white/10"
            >
              <div className="flex size-11 items-center justify-center rounded-[1.1rem] border border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-100">
                <BadgeCheck className="size-5" />
              </div>
              <h3 className="font-heading mt-5 text-2xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
                {principle.title}
              </h3>
              <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">
                {principle.body}
              </p>
            </article>
          ))}
        </section>

        <section className="dark-panel relative mt-6 overflow-hidden rounded-[2.5rem] border border-slate-200/70 px-6 py-8 dark:border-white/10 sm:px-8 sm:py-10">
          <div className="grid-surface absolute inset-0 opacity-20" />

          <div className="relative flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-3xl">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-cyan-700/80 dark:text-cyan-100/80">
                Partnership fit
              </p>
              <h2 className="font-heading mt-4 text-4xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white sm:text-5xl">
                Clear enough to shortlist, flexible enough to tailor.
              </h2>
              <p className="mt-4 text-lg leading-8 text-slate-600 dark:text-slate-300">
                {displayedKit.closingNote}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                className="rounded-full bg-slate-950 px-5 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
              >
                <Link href={`/u/${displayedKit.username}`}>
                  Open public identity
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="rounded-full border-slate-200/70 bg-white/84 px-5 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.08]"
              >
                <Link href={sessionBackedForThisProfile ? "/profile-new" : "/register"}>
                  {sessionBackedForThisProfile ? "Refine profile studio" : "Create your own"}
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
