"use client";

import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CheckCircle2,
  Link2,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Sparkles,
  Star,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { ApiError } from "@/features/auth/api";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import {
  getOnboardingHref,
  hasCompletedOnboarding,
} from "@/features/auth/utils";
import {
  buildPulseExperience,
  type PulseExperience,
  type PulseGrowthTask,
} from "@/features/pulse/data";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import { cn } from "@/lib/utils";

type PulseState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function computeScore(tasks: PulseGrowthTask[]) {
  if (!tasks.length) return 60;
  const avg = tasks.reduce((s, t) => s + t.progress, 0) / tasks.length;
  return Math.max(55, Math.min(97, Math.round(50 + avg * 0.5)));
}

// ── Shared primitives ─────────────────────────────────────────────────────

const PRIMARY = "var(--primary)";
const PRIMARY_FG = "var(--primary-foreground)";
const CHART_GREEN = "var(--chart-2)";
const CHART_AMBER = "var(--chart-3)";

function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground", className)}>
      {children}
    </p>
  );
}

function InitialsAvatar({ name, size = 36, terracotta }: { name: string; size?: number; terracotta?: boolean }) {
  return (
    <div
      className="shrink-0 rounded-full flex items-center justify-center font-heading font-semibold text-slate-800 border border-border"
      style={{
        width: size, height: size,
        background: terracotta ? PRIMARY : "var(--muted)",
        color: terracotta ? PRIMARY_FG : undefined,
        fontSize: size * 0.36,
        borderColor: terracotta ? "transparent" : undefined,
      }}
    >
      {getInitials(name)}
    </div>
  );
}

function FitRing({ value, size = 48 }: { value: number; size?: number }) {
  const r = size / 2 - 3;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth="1.5" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={PRIMARY} strokeWidth="1.5"
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center font-heading text-foreground"
        style={{ fontSize: size * 0.28 }}>{value}</div>
    </div>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] px-2 py-0.5 border border-border text-muted-foreground rounded-2xl">
      {children}
    </span>
  );
}

function ScoreBar({ value }: { value: number }) {
  return (
    <div className="relative h-[2px] bg-border mt-2">
      <div className="absolute inset-y-0 left-0" style={{ width: `${value}%`, background: PRIMARY }} />
    </div>
  );
}

// ── Loading / error states (unchanged) ───────────────────────────────────

function PulseLoadingState({ title, body }: { title: string; body: string }) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="relative flex min-h-screen items-center justify-center px-6">
        <div className="max-w-xl rounded-[2rem] border border-border bg-card/80 p-10 text-center shadow-xl backdrop-blur-2xl">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-[1.4rem] bg-muted text-muted-foreground">
            <Sparkles className="size-6" />
          </div>
          <h1 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-foreground">{title}</h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">{body}</p>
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
      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl items-center px-6 py-12 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <section className="space-y-6">
            <div className="inline-flex rounded-full border border-border bg-muted px-4 py-2 text-sm text-muted-foreground">
              Product home
            </div>
            <div className="space-y-4">
              <h1 className="font-heading max-w-2xl text-5xl font-semibold tracking-[-0.055em] text-foreground sm:text-6xl">
                {title}
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-muted-foreground">{description}</p>
            </div>
            <div className="flex flex-wrap gap-3">{actions}</div>
          </section>
          <section className="rounded-[2rem] app-panel p-6 space-y-4">
            {[
              { label: "Identity signals", text: "Trust, proof, and profile quality live together." },
              { label: "Role-aware", text: "One route, different gravity for creators, brands, and agencies." },
            ].map((item) => (
              <article key={item.label} className="rounded-[1.4rem] app-deep-card p-4">
                <Eyebrow>{item.label}</Eyebrow>
                <p className="mt-2 font-heading text-lg font-semibold tracking-tight text-foreground">{item.text}</p>
              </article>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// CREATOR PULSE
// ══════════════════════════════════════════════════════════════════════════

function CreatorPulse({ experience, user }: { experience: PulseExperience; user: CurrentUser }) {
  const score = computeScore(experience.growthTasks);
  const name = user.firstName;
  const fullName = `${user.firstName} ${user.lastName}`;
  const tier = user.creatorProfile?.careerTier ?? "TIER_1";
  const tierLabel = tier.replace("_", " ").replace("TIER", "Tier");
  const niche = user.creatorProfile?.niches?.[0] ?? "Creator";
  const supportLabel = experience.supportLabel;

  const feedPosts = experience.cards.slice(0, 4);

  return (
    <div className="relative flex min-h-[calc(100vh-64px)]">

      {/* Left rail — identity + readiness */}
      <aside className="w-[260px] shrink-0 border-r border-border px-6 py-8 space-y-0 overflow-y-auto bg-white dark:bg-[#0f1a2e] m-3 rounded-xl">

        {/* Identity */}
        <div className="flex items-center gap-3 mb-5">
          <InitialsAvatar name={fullName} size={44} terracotta />
          <div>
            <p className="font-heading text-[17px] font-semibold tracking-tight text-foreground leading-tight">{fullName}</p>
            <p className="text-[11px] text-muted-foreground">{niche} · {tierLabel}</p>
          </div>
        </div>

        {/* Score */}
        <div className="py-4 border-t border-b border-border">
          <Eyebrow className="mb-2">Profile score</Eyebrow>
          <div className="flex items-baseline gap-2">
            <span className="font-heading text-4xl font-semibold tracking-[-0.03em] text-foreground leading-none">{score}</span>
            <span className="text-[12px] text-muted-foreground">/ 100</span>
            <span className="font-mono text-[10px] ml-auto" style={{ color: CHART_GREEN }}>
              +6 this week
            </span>
          </div>
          <ScoreBar value={score} />
        </div>

        {/* Readiness checklist */}
        <div className="pt-5 ">
          <Eyebrow className="mb-3">Readiness</Eyebrow>
          <div className="space-y-0">
            {experience.growthTasks.map((task) => {
              const done = task.progress === 100;
              return (
                <div
                  key={task.id}
                  className={cn(
                    "flex items-start gap-2.5 py-2.5 border-t border-border text-[12.5px]",
                    done ? "text-muted-foreground line-through" : "text-foreground"
                  )}
                >
                  <div
                    className="mt-0.5 shrink-0 w-[14px] h-[14px] border border-border flex items-center justify-center"
                    style={{ background: done ? "var(--foreground)" : "transparent" }}
                  >
                    {done && <CheckCircle2 className="w-2 h-2 text-white" />}
                  </div>
                  <span className="leading-snug">{task.title}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tier progress */}
        <div className="pt-5 mt-2 border-t border-border">
          <Eyebrow className="mb-2">Tier progress</Eyebrow>
          <p className="text-[12px] text-muted-foreground mb-2">{tierLabel} → next tier</p>
          <div className="relative h-[2px] bg-border">
            <div className="absolute inset-y-0 left-0 w-[72%]" style={{ background: CHART_GREEN }} />
          </div>
          <p className="font-mono text-[10px] text-muted-foreground mt-1.5">47 / 50 DEALS</p>
        </div>

        {/* Upcoming earnings */}
        <div className="pt-5 mt-2 border-t border-border">
          <Eyebrow className="mb-3">Upcoming earnings</Eyebrow>
          {[
            { label: "Northline · Spring", due: "Due May 2", amount: "$2,400" },
            { label: "Atlas · Field notes", due: "Due May 15", amount: "$1,800" },
          ].map((e) => (
            <div key={e.label} className="py-2.5 border-t border-border">
              <div className="flex justify-between items-baseline">
                <span className="font-heading text-[13px] tracking-tight text-foreground">{e.label}</span>
                <span className="font-heading text-[14px] tracking-tight text-foreground">{e.amount}</span>
              </div>
              <p className="font-mono text-[10px] text-muted-foreground mt-0.5">{e.due}</p>
            </div>
          ))}
        </div>
      </aside>

      {/* Center — editorial feed */}
      <main className="flex-1 min-w-0 border-r border-border overflow-y-auto  bg-white dark:bg-[#0f1a2e] m-3 rounded-xl">
        <div className="max-w-[680px] mx-auto px-8 py-8">

          {/* Daily greeting */}
          <div className="pb-6 mb-6 border-b border-border">
            <Eyebrow className="mb-3">
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} · Your Pulse
            </Eyebrow>
            <h1 className="font-heading text-[36px] leading-[1.06] font-semibold tracking-[-0.03em] text-foreground">
              Good morning, {name}.<br />
              <span className="text-muted-foreground">Three things worth your attention today.</span>
            </h1>

            {/* Highlight trio */}
            <div className="grid grid-cols-3 border border-border mt-5 rounded-md">
              {experience.radarSignals.map((sig, i) => (
                <div
                  key={sig.label}
                  className={cn(
                    "p-4 cursor-pointer hover:bg-slate-50 transition-colors",
                    i > 0 && "border-l border-border"
                  )}
                >
                  <Eyebrow className="mb-2">{String(i + 1).padStart(2, "0")}</Eyebrow>
                  <p className="font-heading text-[15px] tracking-tight text-foreground leading-snug">{sig.value}</p>
                  <p className="text-[11.5px] text-muted-foreground mt-1">{sig.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Composer */}
          <div className="border border-border p-4 mb-7 bg-white dark:bg-[#0f1a2e] flex gap-3 rounded-md">
            <InitialsAvatar name={fullName} size={34} terracotta />
            <div className="flex-1">
              <p className="text-[13.5px] text-muted-foreground">
                Share work, a lesson, or a milestone — your feed shapes your profile.
              </p>
              <div className="flex items-center gap-4 mt-3 text-[12px] text-muted-foreground">
                {experience.composerActions.slice(0, 3).map((action) => {
                  const Icon = action.icon;
                  return (
                    <button key={action.label} type="button"
                      className="flex items-center gap-1.5 hover:text-foreground transition-colors">
                      <Icon className="w-3.5 h-3.5" />
                      {action.label.split(" ").slice(0, 2).join(" ")}
                    </button>
                  );
                })}
                <Button 
                className="ml-auto"
                >
                  Post
                </Button>
              </div>
            </div>
          </div>

          {/* Feed */}
          <Eyebrow className="mb-4">Following · Edited for you</Eyebrow>
          <div className="space-y-0">
            {feedPosts.map((post, i) => {
              const Icon = post.icon;
              const isFirst = i === 0;
              return (
                <article key={post.id} className="py-6 border-t border-border">
                  <header className="flex items-start gap-3 mb-4">
                    <InitialsAvatar name={post.eyebrow} size={38} terracotta />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-heading text-[15px] font-semibold tracking-tight text-foreground">
                          {post.eyebrow}
                        </span>
                        <BadgeCheck className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <span className="text-[11.5px] text-purple-600">
                          {post.kind === "opportunity" ? "@brand" : post.kind === "trust" ? "@creator" : "@workspace"}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-muted-foreground">
                        {post.chips[0]} · {i === 0 ? "2h" : i === 1 ? "6h" : i === 2 ? "1d" : "2d"}
                      </p>
                    </div>
                    <Chip>{post.chips[0]}</Chip>
                  </header>

                  <p className="font-heading text-[16.5px] leading-[1.55] tracking-tight text-foreground mb-4">
                    {post.body}
                  </p>

                  {/* Campaign embed for first post (opportunity) */}
                  {isFirst && post.kind === "opportunity" && (
                    <div className="border border-border p-4 mb-4 bg-muted/20 grid grid-cols-[1fr_auto] gap-4 items-center">
                      <div>
                        <Eyebrow className="mb-1.5">Campaign · {post.chips[1] ?? post.chips[0]}</Eyebrow>
                        <p className="font-heading text-[17px] tracking-tight text-foreground">{post.title}</p>
                        <p className="text-[12px] text-muted-foreground mt-1">{post.metric}</p>
                      </div>
                      <FitRing value={94} size={52} />
                    </div>
                  )}

                  <footer className="flex items-center gap-6 text-[12px] text-muted-foreground">
                    <button type="button" className="hover:text-foreground transition-colors">
                      Applaud · {32 + i * 10}
                    </button>
                    <button type="button" className="hover:text-foreground transition-colors">
                      Reply · {4 + i * 4}
                    </button>
                    <button type="button" className="hover:text-foreground transition-colors">Save</button>
                    <button
                      type="button"
                      className="ml-auto text-[12px] transition-colors"
                      style={{ color: PRIMARY }}
                    >
                      View thread →
                    </button>
                  </footer>
                </article>
              );
            })}
          </div>
        </div>
      </main>

      {/* Right rail — opportunities + growth + network */}
      <aside className="w-[300px] shrink-0 px-6 py-8 overflow-y-auto space-y-0  bg-white dark:bg-[#0f1a2e] m-3 rounded-xl">

        {/* Matched for you */}
        <Eyebrow className="mb-4">Matched for you</Eyebrow>
        <div className="space-y-0">
          {experience.trending.slice(0, 3).map((item, i) => (
            <div key={item.id} className="flex items-center gap-3 py-3.5 border-t border-border cursor-pointer">
              <FitRing value={94 - i * 13} size={42} />
              <div className="flex-1 min-w-0">
                <p className="font-heading text-[14px] tracking-tight text-foreground leading-snug line-clamp-1">
                  {item.label}
                </p>
                <p className="text-[11.5px] text-muted-foreground">{item.signal}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Growth stats */}
        <div className="pt-7 mt-3 border-t border-border">
          <Eyebrow className="mb-4">Growth · This week</Eyebrow>
          {[
            { label: "Profile views", value: "312", delta: "+24%" },
            { label: "Media kit views", value: "41", delta: "+18%" },
            { label: "Search rank", value: "#14", delta: "↑ 3" },
            { label: "Response median", value: "1h 42m", delta: "kept" },
          ].map((stat) => (
            <div key={stat.label}
              className="flex justify-between items-baseline py-2.5 border-t border-border text-[13px]">
              <span className="text-muted-foreground">{stat.label}</span>
              <span>
                <span className="font-heading text-[15px] tracking-tight text-foreground">{stat.value}</span>
                <span className="font-mono text-[10px] ml-2" style={{ color: CHART_GREEN }}>
                  {stat.delta}
                </span>
              </span>
            </div>
          ))}
        </div>

        {/* Network */}
        <div className="pt-7 mt-3 border-t border-border">
          <Eyebrow className="mb-4">Network</Eyebrow>
          {experience.suggestions.map((s) => (
            <div key={s.id} className="flex items-center gap-2.5 py-3 border-t border-border">
              <InitialsAvatar name={s.name} size={30} />
              <div className="flex-1 min-w-0">
                <p className="text-[12.5px] font-medium text-foreground truncate">{s.name}</p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {s.role === "CREATOR" ? "Creator" : s.role === "BRAND" ? "Brand" : "Agency"}
                  {" · "}{s.mutualCount} mutual
                </p>
              </div>
              <button
                type="button"
                className="shrink-0 text-[11px] font-medium px-3 py-1 border border-border hover:bg-muted transition-colors"
              >
                Follow
              </button>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// BRAND PULSE
// ══════════════════════════════════════════════════════════════════════════

const BRAND_PIPELINE = [
  {
    stage: "Scouting",
    items: [{ name: "Summer UGC", meta: "48 applications" }, { name: "Podcast reads", meta: "12 apps" }],
  },
  {
    stage: "Shortlist",
    items: [{ name: "Spring launch", meta: "9 creators" }, { name: "Atlas × 3", meta: "awaiting rates" }, { name: "Field notes", meta: "5 creators" }],
  },
  {
    stage: "In contract",
    items: [{ name: "Summer UGC", meta: "2 pending" }, { name: "Spring launch", meta: "6 signed" }],
  },
  {
    stage: "Delivering",
    items: [{ name: "Spring launch", meta: "4 drafts in" }, { name: "Kite reads", meta: "2 scheduled" }, { name: "Atlas × 3", meta: "approvals due" }],
  },
];

function BrandPulse({ experience, user }: { experience: PulseExperience; user: CurrentUser }) {
  const workspaceName =
    user.brandProfile?.companyName ??
    user.ownedWorkspaces[0]?.name ??
    `${user.firstName} ${user.lastName}`;

  return (
    <div className="relative min-h-[calc(100vh-64px)] overflow-y-auto">
      <div className="px-10 py-8">

        {/* Header */}
        <div className="flex items-end gap-6 mb-7">
          <div>
            <Eyebrow className="mb-1.5">Brand workspace</Eyebrow>
            <h1 className="font-heading text-[38px] font-semibold tracking-[-0.03em] text-foreground leading-none">
              {workspaceName}.
            </h1>
          </div>
          <p className="text-[13px] text-muted-foreground pb-1">3 campaigns live · 18 creators engaged</p>
          <div className="ml-auto flex gap-2.5">
            <button type="button" className="text-[12px] font-medium px-4 py-2 border border-border hover:bg-muted transition-colors">
              Export report
            </button>
            <button type="button" className="text-[12px] font-medium px-4 py-2"
              style={{ background: PRIMARY, color: PRIMARY_FG }}>
              + New brief
            </button>
          </div>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-5 border border-border mb-8">
          {[
            { label: "Open invites", value: "24", meta: "8 replied" },
            { label: "Applications", value: "137", meta: "→ 22 shortlisted" },
            { label: "Active deals", value: "18", meta: "3 awaiting approval" },
            { label: "Spend, MTD", value: "$48.2k", meta: "of $120k budget" },
            { label: "Avg. delivery", value: "4.7 / 5", meta: "last 30 days" },
          ].map((s, i) => (
            <div key={s.label} className={cn("p-5", i > 0 && "border-l border-border")}>
              <Eyebrow className="mb-2.5">{s.label}</Eyebrow>
              <p className="font-heading text-[32px] font-semibold tracking-[-0.025em] text-foreground leading-none">{s.value}</p>
              <p className="text-[11.5px] text-muted-foreground mt-1.5">{s.meta}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-[2fr_1fr] gap-8">

          {/* Pipeline kanban */}
          <section>
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-heading text-[21px] font-semibold tracking-tight text-foreground">Campaign pipeline</h2>
              <Eyebrow>Updated 3 min ago</Eyebrow>
            </div>
            <div className="grid grid-cols-4 border border-border">
              {BRAND_PIPELINE.map((col, i) => (
                <div key={col.stage} className={cn("min-h-[280px]", i > 0 && "border-l border-border")}>
                  <div className="px-4 py-3 border-b border-border bg-muted/40 flex items-center justify-between">
                    <Eyebrow>{col.stage}</Eyebrow>
                    <span className="w-5 h-5 rounded-full bg-border flex items-center justify-center font-mono text-[10px] text-muted-foreground">
                      {col.items.length}
                    </span>
                  </div>
                  {col.items.map((item) => (
                    <div key={item.name} className="px-3.5 py-3 border-b border-border cursor-pointer hover:bg-muted/30 transition-colors">
                      <p className="font-heading text-[13.5px] tracking-tight text-foreground">{item.name}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{item.meta}</p>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Recent activity */}
            <div className="mt-8">
              <h2 className="font-heading text-[21px] font-semibold tracking-tight text-foreground mb-4">Recent activity</h2>
              {[
                { text: "Devon Pierce submitted draft", sub: "Spring launch · Awaiting review", time: "12m ago", Icon: MessageSquare },
                { text: "Aisha Rao accepted invitation", sub: "Field notes series · Rate agreed", time: "1h ago", Icon: CheckCircle2 },
                { text: "Mara Johansen sent revision", sub: "Atlas × 3 · Round 2", time: "3h ago", Icon: Link2 },
                { text: "Contract signed", sub: "Kite FM Podcast reads · Okoye K.", time: "5h ago", Icon: BadgeCheck },
              ].map((item) => (
                <div key={item.text} className="flex items-start gap-3.5 py-3.5 border-t border-border">
                  <div className="w-8 h-8 border border-border shrink-0 flex items-center justify-center text-muted-foreground">
                    <item.Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[13.5px] text-foreground">{item.text}</p>
                    <p className="text-[12px] text-muted-foreground mt-0.5">{item.sub}</p>
                  </div>
                  <Eyebrow>{item.time}</Eyebrow>
                </div>
              ))}
            </div>
          </section>

          {/* Right column */}
          <section>
            {/* Suggested creators */}
            <h2 className="font-heading text-[21px] font-semibold tracking-tight text-foreground mb-4">Suggested · by fit</h2>
            <div className="border border-border mb-8">
              {experience.suggestions.map((s, i) => (
                <div key={s.id} className={cn("flex items-center gap-3 p-3.5 cursor-pointer hover:bg-muted/30 transition-colors", i > 0 && "border-t border-border")}>
                  <InitialsAvatar name={s.name} size={34} />
                  <div className="flex-1 min-w-0">
                    <p className="font-heading text-[14px] tracking-tight text-foreground">{s.name}</p>
                    <p className="text-[11.5px] text-muted-foreground truncate">{s.tagline.slice(0, 40)}</p>
                  </div>
                  <FitRing value={94 - i * 12} size={34} />
                </div>
              ))}
            </div>

            {/* Budget tracker */}
            <h2 className="font-heading text-[21px] font-semibold tracking-tight text-foreground mb-4">Budget · Q2</h2>
            <div className="border border-border p-5 mb-8">
              {[
                { name: "Spring launch", pct: 48, label: "$28.4k / $60k" },
                { name: "Field notes", pct: 22, label: "$5.2k / $24k" },
                { name: "Summer UGC", pct: 8, label: "$2.9k / $36k" },
              ].map((b) => (
                <div key={b.name} className="mb-5 last:mb-0">
                  <div className="flex justify-between text-[12.5px] mb-2">
                    <span className="text-foreground">{b.name}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">{b.label}</span>
                  </div>
                  <div className="relative h-[2px] bg-border">
                    <div className="absolute inset-y-0 left-0 transition-all" style={{ width: `${b.pct}%`, background: PRIMARY }} />
                  </div>
                </div>
              ))}
              <div className="border-t border-border pt-4 mt-5 space-y-2">
                {[{ l: "Total spent", v: "$48.2k", color: "text-foreground" }, { l: "Remaining", v: "$71.8k", color: "" }].map((r) => (
                  <div key={r.l} className="flex justify-between text-[13px]">
                    <span className="text-muted-foreground">{r.l}</span>
                    <span className={cn("font-heading text-[15px] tracking-tight", r.color || "text-foreground")}
                      style={r.v.includes("71") ? { color: CHART_GREEN } : {}}>
                      {r.v}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pending approvals */}
            <h2 className="font-heading text-[20px] font-semibold tracking-tight text-foreground mb-3">Pending approvals</h2>
            {experience.growthTasks.filter(t => t.progress < 100 && t.progress > 0).slice(0, 2).map((t, i) => (
              <div key={t.id} className="flex items-center gap-3 py-3 border-t border-border">
                <InitialsAvatar name={t.title} size={32} />
                <div className="flex-1">
                  <p className="text-[13px] text-foreground">{t.cta}</p>
                  <p className="text-[11.5px] text-muted-foreground">{t.description.slice(0, 40)}…</p>
                </div>
                <button type="button" className="text-[11px] font-medium px-3 py-1.5 shrink-0"
                  style={{ background: PRIMARY, color: PRIMARY_FG }}>
                  Review
                </button>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// AGENCY PULSE
// ══════════════════════════════════════════════════════════════════════════

const AGENCY_BRANDS = [
  { name: "Atlas Beverage", handle: "@atlas", init: "AB", camps: 4, creators: 14, gmv: "$88k", delta: "+12%" },
  { name: "Loam Studio", handle: "@loam", init: "LS", camps: 3, creators: 9, gmv: "$62k", delta: "+8%" },
  { name: "Kite FM", handle: "@kitefm", init: "KF", camps: 2, creators: 6, gmv: "$41k", delta: "+22%" },
  { name: "Northline", handle: "@northline", init: "NL", camps: 3, creators: 8, gmv: "$74k", delta: "+5%" },
  { name: "Fieldwork Co", handle: "@fieldwork", init: "FC", camps: 2, creators: 5, gmv: "$28k", delta: "+31%" },
  { name: "Gravel & Co", handle: "@gravel", init: "GC", camps: 1, creators: 0, gmv: "—", delta: null },
];

const AGENCY_CREATORS = [
  { name: "Aisha Rao", niche: "Tech educator", tier: "III", deals: 2, score: 94 },
  { name: "Devon Pierce", niche: "Photography", tier: "IV", deals: 3, score: 88 },
  { name: "Mara Johansen", niche: "Longform writer", tier: "II", deals: 1, score: 82 },
  { name: "Okoye Kene", niche: "Video", tier: "III", deals: 2, score: 77 },
  { name: "Sasha Lin", niche: "Lifestyle", tier: "I", deals: 0, score: 61 },
  { name: "Priya Mehta", niche: "Beauty", tier: "II", deals: 1, score: 73 },
];

const AGENCY_PIPELINE = [
  { stage: "Scouting", count: 4, items: [{ name: "Atlas Q3 UGC", meta: "Atlas · 61 apps" }, { name: "Kite reads", meta: "Kite · 18 apps" }, { name: "Loam Summer", meta: "Loam · 48 apps" }] },
  { stage: "Shortlist", count: 5, items: [{ name: "Spring launch", meta: "Northline · 9" }, { name: "Field notes", meta: "Atlas · 5" }, { name: "Podcast reads", meta: "Kite · 4" }] },
  { stage: "In contract", count: 4, items: [{ name: "Summer UGC", meta: "Atlas · 2 pending" }, { name: "Spring launch", meta: "Northline · 6" }] },
  { stage: "Delivering", count: 3, items: [{ name: "Spring launch", meta: "Northline · 4 drafts" }, { name: "Kite reads", meta: "2 live" }] },
];

function AgencyPulse({ experience, user }: { experience: PulseExperience; user: CurrentUser }) {
  const agencyName =
    user.agencyProfile?.agencyName ??
    user.ownedWorkspaces[0]?.name ??
    `${user.firstName} ${user.lastName}`;

  return (
    <div className="relative min-h-[calc(100vh-64px)] overflow-y-auto">
      <div className="px-10 py-8">

        {/* Header */}
        <div className="flex items-end gap-6 mb-7">
          <div>
            <Eyebrow className="mb-1.5">Agency dashboard</Eyebrow>
            <h1 className="font-heading text-[38px] font-semibold tracking-[-0.03em] text-foreground leading-none">
              {agencyName}.
            </h1>
          </div>
          <p className="text-[13px] text-muted-foreground pb-1">42 creators · 8 active brands · 16 live campaigns</p>
          <div className="ml-auto flex gap-2.5">
            <button type="button" className="text-[12px] font-medium px-4 py-2 border border-border hover:bg-muted transition-colors">
              Report
            </button>
            <button type="button" className="text-[12px] font-medium px-4 py-2"
              style={{ background: PRIMARY, color: PRIMARY_FG }}>
              + Add brand
            </button>
          </div>
        </div>

        {/* Agency stats strip */}
        <div className="grid grid-cols-5 border border-border mb-8">
          {[
            { label: "Active campaigns", value: "16", meta: "↑ 3 this month" },
            { label: "Total creators", value: "42", meta: "6 new this week" },
            { label: "Open applications", value: "284", meta: "→ 51 shortlisted" },
            { label: "Agency GMV, MTD", value: "$312k", meta: "of $800k target" },
            { label: "Avg. creator score", value: "81", meta: "↑ 4 pts this month" },
          ].map((s, i) => (
            <div key={s.label} className={cn("p-5", i > 0 && "border-l border-border")}>
              <Eyebrow className="mb-2.5">{s.label}</Eyebrow>
              <p className="font-heading text-[32px] font-semibold tracking-[-0.025em] text-foreground leading-none">{s.value}</p>
              <p className="text-[11.5px] text-muted-foreground mt-1.5">{s.meta}</p>
            </div>
          ))}
        </div>

        {/* Rosters */}
        <div className="grid grid-cols-2 gap-8 mb-8">

          {/* Brand roster */}
          <section>
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-heading text-[21px] font-semibold tracking-tight text-foreground">Client brands</h2>
              <button type="button" className="text-[11.5px] font-medium text-muted-foreground border border-border px-3 py-1.5 hover:bg-muted transition-colors">
                View all
              </button>
            </div>
            <div className="border border-border">
              <div className="grid grid-cols-[1fr_64px_64px_72px] px-4 py-2.5 bg-muted/40 border-b border-border">
                {["Brand", "Camps", "Creators", "GMV MTD"].map((h) => (
                  <Eyebrow key={h}>{h}</Eyebrow>
                ))}
              </div>
              {AGENCY_BRANDS.map((b, i) => (
                <div key={b.name}
                  className={cn("grid grid-cols-[1fr_64px_64px_72px] px-4 py-3 items-center cursor-pointer hover:bg-muted/30 transition-colors", i > 0 && "border-t border-border")}>
                  <div className="flex items-center gap-2.5">
                    <InitialsAvatar name={b.init} size={26} />
                    <div>
                      <p className="font-heading text-[13.5px] tracking-tight text-foreground leading-tight">{b.name}</p>
                      <p className="font-mono text-[10px] text-muted-foreground">{b.handle}</p>
                    </div>
                  </div>
                  <p className="text-[13px] text-foreground">{b.camps}</p>
                  <p className="text-[13px] text-foreground">{b.creators > 0 ? b.creators : "—"}</p>
                  <p className="text-[13px]">
                    <span className="font-heading tracking-tight text-foreground">{b.gmv}</span>
                    {b.delta && (
                      <span className="font-mono text-[10px] ml-1.5" style={{ color: CHART_GREEN }}>
                        {b.delta}
                      </span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Creator roster */}
          <section>
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-heading text-[21px] font-semibold tracking-tight text-foreground">Creator roster</h2>
              <div className="flex gap-2">
                <button type="button" className="text-[11.5px] font-medium text-muted-foreground border border-border px-3 py-1.5 hover:bg-muted transition-colors">Filter</button>
                <button type="button" className="text-[11.5px] font-medium text-muted-foreground border border-border px-3 py-1.5 hover:bg-muted transition-colors">+ Add</button>
              </div>
            </div>
            <div className="border border-border">
              <div className="grid grid-cols-[1fr_60px_72px_44px] px-4 py-2.5 bg-muted/40 border-b border-border">
                {["Creator", "Tier", "Active deals", "Score"].map((h) => (
                  <Eyebrow key={h}>{h}</Eyebrow>
                ))}
              </div>
              {AGENCY_CREATORS.map((c, i) => (
                <div key={c.name}
                  className={cn("grid grid-cols-[1fr_60px_72px_44px] px-4 py-3 items-center cursor-pointer hover:bg-muted/30 transition-colors", i > 0 && "border-t border-border")}>
                  <div className="flex items-center gap-2.5">
                    <InitialsAvatar name={c.name} size={26} />
                    <div>
                      <p className="font-heading text-[13.5px] tracking-tight text-foreground leading-tight">{c.name}</p>
                      <p className="text-[11px] text-muted-foreground">{c.niche}</p>
                    </div>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] px-2 py-0.5 border border-border text-muted-foreground">
                      Tier {c.tier}
                    </span>
                  </div>
                  <p className="text-[13px]" style={{ color: c.deals === 0 ? undefined : "inherit" }}>
                    {c.deals > 0 ? c.deals : "—"}
                  </p>
                  <FitRing value={c.score} size={30} />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Cross-brand pipeline + performance */}
        <div className="grid grid-cols-[2fr_1fr] gap-8">

          <section>
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-heading text-[21px] font-semibold tracking-tight text-foreground">Pipeline · all brands</h2>
              <Eyebrow className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: PRIMARY }} />
                Live
              </Eyebrow>
            </div>
            <div className="grid grid-cols-4 border border-border">
              {AGENCY_PIPELINE.map((col, i) => (
                <div key={col.stage} className={cn("min-h-[220px]", i > 0 && "border-l border-border")}>
                  <div className="px-3.5 py-2.5 border-b border-border bg-muted/40 flex items-center justify-between">
                    <Eyebrow>{col.stage}</Eyebrow>
                    <span className="w-4 h-4 rounded-full bg-border flex items-center justify-center font-mono text-[9px] text-muted-foreground">
                      {col.count}
                    </span>
                  </div>
                  {col.items.map((item) => (
                    <div key={item.name} className="px-3 py-2.5 border-b border-border cursor-pointer hover:bg-muted/30 transition-colors">
                      <p className="font-heading text-[13px] tracking-tight text-foreground">{item.name}</p>
                      <p className="text-[10.5px] text-muted-foreground mt-0.5">{item.meta}</p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-heading text-[21px] font-semibold tracking-tight text-foreground mb-4">Performance · this week</h2>
            <div className="border border-border mb-6">
              {[
                { label: "Deals closed", value: "12", sub: "+4 vs last week" },
                { label: "New creator sign-ups", value: "6", sub: "4 via referral" },
                { label: "Brand briefs posted", value: "9", sub: "3 brands" },
                { label: "Total creator earnings", value: "$44.2k", sub: "agency cut $6.3k" },
                { label: "Avg. response time", value: "2h 18m", sub: "vs 3h 40m prior" },
              ].map((stat, i) => (
                <div key={stat.label} className={cn("flex justify-between items-start px-4 py-3.5", i > 0 && "border-t border-border")}>
                  <div>
                    <p className="text-[13px] text-muted-foreground">{stat.label}</p>
                    <p className="text-[11px] text-muted-foreground/70 mt-0.5">{stat.sub}</p>
                  </div>
                  <span className="font-heading text-[17px] tracking-tight text-foreground">{stat.value}</span>
                </div>
              ))}
            </div>

            <h2 className="font-heading text-[20px] font-semibold tracking-tight text-foreground mb-3">Action needed</h2>
            {[
              { label: "Approve 3 creator drafts", sub: "Spring launch · Atlas · Kite", type: "warn" },
              { label: "2 contracts unsigned", sub: "Summer UGC · Gravel brand", type: "warn" },
              { label: "Brief closing in 48h", sub: "Field notes · 5 slots open", type: "accent" },
              { label: "Onboard Gravel & Co", sub: "New brand workspace setup", type: null },
            ].map((item) => (
              <div key={item.label} className="flex gap-3 py-3 border-t border-border">
                <div
                  className="w-1 shrink-0 self-stretch mt-0.5"
                  style={{
                    background: item.type === "warn"
                      ? CHART_AMBER
                      : item.type === "accent"
                        ? PRIMARY
                        : "var(--border)",
                  }}
                />
                <div>
                  <p className="text-[13.5px] text-foreground">{item.label}</p>
                  <p className="text-[11.5px] text-muted-foreground mt-0.5">{item.sub}</p>
                </div>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ══════════════════════════════════════════════════════════════════════════

export function PulsePage() {
  const router = useRouter();
  const [state, setState] = useState<PulseState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const resolved = await resolveCurrentUserSession();

        if (!resolved) {
          startTransition(() => { router.replace("/login"); });
          return;
        }

        const { session, user } = resolved;

        if (!hasCompletedOnboarding(user, user.systemRole)) {
          if (active) setState({ status: "redirecting" });
          startTransition(() => { router.replace(getOnboardingHref(user.systemRole)); });
          return;
        }

        if (active) setState({ status: "ready", session, user });
      } catch (error) {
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
    return () => { active = false; };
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
        body="Pulse only opens after the role profile is ready."
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <PulseAccessState
        title="Pulse opens after sign-in."
        description="The product home is authenticated because it is role-aware and session-aware."
        actions={
          <>
            <Button className="rounded-full" onClick={() => router.push("/login")}>Sign in</Button>
            <Button variant="outline" className="rounded-full" onClick={() => router.push("/register")}>
              Create account
            </Button>
            <Button variant="ghost" className="rounded-full" onClick={() => router.push("/")}>
              Back to public site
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
            <Button className="rounded-full" onClick={() => window.location.reload()}>Try again</Button>
            <Button asChild variant="ghost" className="rounded-full">
              <Link href="/">Back to public site</Link>
            </Button>
          </>
        }
      />
    );
  }

  const experience = buildPulseExperience(state.user);

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      {state.user.systemRole === "CREATOR" && (
        <CreatorPulse experience={experience} user={state.user} />
      )}
      {state.user.systemRole === "BRAND" && (
        <BrandPulse experience={experience} user={state.user} />
      )}
      {state.user.systemRole === "AGENCY" && (
        <AgencyPulse experience={experience} user={state.user} />
      )}
    </main>
  );
}
