"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Plus,
  TrendingUp,
  Users,
  XCircle,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  useGetWorkspaceOverviewQuery,
  useGetWorkspaceActivityQuery,
  useGetCampaignPerformanceQuery,
  OVERVIEW_POLL_INTERVAL,
} from "@/redux/features/workspace/workspaceApi";
import type {
  CampaignActivityEvent,
  CampaignPerformanceResponse,
  WorkspaceActivityResponse,
  WorkspaceOverviewResponse,
} from "@/redux/features/workspace/workspaceTypes";
import { WorkspaceSectionHeader } from "./workspace-section-header";

// ─── Lazy-loaded Recharts chart ───────────────────────────────────────────────
// Avoids SSR hydration mismatch; only runs in the browser.

const PerformanceChart = dynamic(
  async () => {
    const {
      AreaChart,
      Area,
      XAxis,
      YAxis,
      CartesianGrid,
      Tooltip,
      ResponsiveContainer,
    } = await import("recharts");

    function Chart({ data }: { data: { date: string; count: number }[] }) {
      // Thin the x-axis labels to avoid clutter (show every ~5 days)
      const tickCount = data.length;
      const tickInterval = Math.max(1, Math.floor(tickCount / 6));

      return (
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="appGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#67e8f9" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#67e8f9" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(148,163,184,0.15)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: "#94a3b8" }}
              tickLine={false}
              axisLine={false}
              interval={tickInterval}
              tickFormatter={(v: string) => {
                const d = new Date(v);
                return `${d.getMonth() + 1}/${d.getDate()}`;
              }}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 10, fill: "#94a3b8" }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "rgba(15,23,42,0.92)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "0.75rem",
                color: "#e2e8f0",
                fontSize: 12,
              }}
              labelFormatter={(label: string) => {
                const d = new Date(label);
                return d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
              }}
              formatter={(value: number) => [value, "Applications"]}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#22d3ee"
              strokeWidth={2}
              fill="url(#appGradient)"
              dot={false}
              activeDot={{ r: 4, fill: "#22d3ee", stroke: "#0f172a", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      );
    }

    return Chart;
  },
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[180px] items-center justify-center">
        <div className="h-2 w-32 animate-pulse rounded-full bg-slate-200/80 dark:bg-white/10" />
      </div>
    ),
  },
);

// ─── Types ────────────────────────────────────────────────────────────────────

type WorkspaceSection = string;

interface OverviewPageProps {
  workspaceId: string;
  canWrite: boolean;
  isAgency: boolean;
  slug: string;
  initialOverviewData?: WorkspaceOverviewResponse | null;
  onOpenCampaignBoard: () => void;
  onOpenSection: (section: WorkspaceSection) => void;
}

// ─── Formatters ───────────────────────────────────────────────────────────────

function formatBudget(min: number, max: number, currency: string): string {
  if (min <= 0 && max <= 0) return "Not set";
  const locale = currency === "INR" ? "en-IN" : "en-US";
  const fmt = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  });
  if (max <= 0 || min === max) return fmt.format(min);
  return `${fmt.format(min)} – ${fmt.format(max)}`;
}

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatHealthScore(score: number): string {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 50) return "Needs work";
  return "Critical";
}

// ─── Activity event metadata ──────────────────────────────────────────────────

const EVENT_META: Record<
  CampaignActivityEvent,
  { icon: React.ReactNode; dot: string }
> = {
  CAMPAIGN_CREATED: {
    icon: <Plus className="size-3.5" />,
    dot: "bg-cyan-400",
  },
  CAMPAIGN_PUBLISHED: {
    icon: <Zap className="size-3.5" />,
    dot: "bg-emerald-400",
  },
  CAMPAIGN_ARCHIVED: {
    icon: <FileText className="size-3.5" />,
    dot: "bg-slate-400",
  },
  CREATOR_APPLIED: {
    icon: <Users className="size-3.5" />,
    dot: "bg-violet-400",
  },
  APPLICATION_ACCEPTED: {
    icon: <CheckCircle2 className="size-3.5" />,
    dot: "bg-emerald-400",
  },
  APPLICATION_REJECTED: {
    icon: <XCircle className="size-3.5" />,
    dot: "bg-rose-400",
  },
};

// ─── Skeleton helpers ─────────────────────────────────────────────────────────

function MetricSkeleton() {
  return (
    <article className="rounded-[1.35rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center justify-between gap-3">
        <div className="h-2.5 w-24 animate-pulse rounded-full bg-slate-200/90 dark:bg-white/10" />
        <div className="size-2.5 animate-pulse rounded-full bg-slate-200/90 dark:bg-white/10" />
      </div>
      <div className="mt-4 h-8 w-20 animate-pulse rounded-lg bg-slate-200/90 dark:bg-white/10" />
      <div className="mt-3 h-6 w-28 animate-pulse rounded-full bg-slate-200/70 dark:bg-white/[0.07]" />
    </article>
  );
}

function ActivitySkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="flex items-start gap-3 rounded-[1rem] border border-slate-200/70 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-white/[0.04]"
        >
          <div className="mt-1 size-6 animate-pulse rounded-full bg-slate-200/90 dark:bg-white/10" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-3/4 animate-pulse rounded-full bg-slate-200/90 dark:bg-white/10" />
            <div className="h-2.5 w-1/3 animate-pulse rounded-full bg-slate-200/70 dark:bg-white/[0.07]" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function MetricCard({
  label,
  value,
  detail,
  tone,
  isLoading,
}: {
  label: string;
  value: string;
  detail: string;
  tone: "cyan" | "emerald" | "amber" | "rose" | "violet";
  isLoading: boolean;
}) {
  if (isLoading) return <MetricSkeleton />;

  const detailTone = {
    cyan: "bg-cyan-50 text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-100",
    emerald: "bg-emerald-50 text-emerald-700 dark:bg-emerald-300/10 dark:text-emerald-100",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-300/10 dark:text-amber-100",
    rose: "bg-rose-50 text-rose-700 dark:bg-rose-300/10 dark:text-rose-100",
    violet: "bg-violet-50 text-violet-700 dark:bg-violet-300/10 dark:text-violet-100",
  }[tone];

  const dotTone = {
    cyan: "bg-cyan-500",
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    rose: "bg-rose-500",
    violet: "bg-violet-500",
  }[tone];

  return (
    <article className="rounded-[1.35rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
        <span className={cn("size-2.5 rounded-full", dotTone)} />
      </div>
      <p className="mt-4 text-3xl font-bold tracking-[-0.03em] text-slate-950 dark:text-white">{value}</p>
      <p className={cn("mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", detailTone)}>{detail}</p>
    </article>
  );
}

function HealthCard({
  health,
  isLoading,
}: {
  health: WorkspaceOverviewResponse["health"] | null;
  isLoading: boolean;
}) {
  const scores = health
    ? [
        {
          label: "Brief quality",
          value: health.briefQuality,
          reason: health.briefQualityReason,
        },
        {
          label: "Budget clarity",
          value: health.budgetClarity,
          reason: health.budgetClarityReason,
        },
        {
          label: "Approval speed",
          value: health.approvalSpeed,
          reason: health.approvalSpeedReason,
        },
      ]
    : [];

  return (
    <section className="rounded-[1.7rem] border border-slate-200/70 bg-slate-950 p-5 text-white shadow-sm dark:border-white/10">
      <h2 className="text-lg font-semibold">Workspace health</h2>

      {isLoading || !health ? (
        <div className="mt-5 space-y-5">
          <div className="h-14 w-28 animate-pulse rounded-xl bg-white/10" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-2.5 w-24 animate-pulse rounded-full bg-white/10" />
              <div className="h-2 w-full animate-pulse rounded-full bg-white/10" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-end gap-3">
            <p className="text-6xl font-bold tracking-[-0.06em]">{health.overallScore}</p>
            <div className="pb-2">
              <p className="text-sm font-medium text-cyan-200">{formatHealthScore(health.overallScore)}</p>
              <p className="text-xs text-slate-400">readiness score</p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {scores.map(({ label, value, reason }) => (
              <div key={label}>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-300">{label}</span>
                  <span className="text-xs font-bold text-white">{value}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/12">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      value >= 80
                        ? "bg-cyan-300"
                        : value >= 55
                        ? "bg-amber-300"
                        : "bg-rose-400",
                    )}
                    style={{ width: `${value}%` }}
                  />
                </div>
                <p className="mt-1 text-[0.65rem] leading-5 text-slate-400">{reason}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function PerformanceSection({
  performance,
  isLoading,
}: {
  performance: CampaignPerformanceResponse | null;
  isLoading: boolean;
}) {
  const daily = performance?.dailyApplications ?? [];
  const summary = performance?.summary;

  return (
    <section className="rounded-[1.7rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Campaign performance</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
            Daily application volume over the last {performance?.days ?? 30} days.
          </p>
        </div>
        {summary && summary.totalApplications > 0 ? (
          <span className="rounded-full border border-slate-200/70 bg-white px-3 py-1 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
            {summary.totalApplications} total
          </span>
        ) : null}
      </div>

      {/* Summary stats strip */}
      {summary && (
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            {
              label: "Total applications",
              value: summary.totalApplications.toString(),
              icon: <Users className="size-3.5" />,
            },
            {
              label: "Avg per day",
              value: summary.avgPerDay.toString(),
              icon: <TrendingUp className="size-3.5" />,
            },
            {
              label: "Peak day count",
              value: summary.peakCount > 0 ? summary.peakCount.toString() : "—",
              icon: <Activity className="size-3.5" />,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-[1rem] border border-slate-200/70 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.04]"
            >
              <div className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-slate-500">
                {stat.icon}
                {stat.label}
              </div>
              <p className="mt-2 text-xl font-bold text-slate-950 dark:text-white">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Chart */}
      <div className="mt-5">
        {isLoading ? (
          <div className="flex h-[180px] items-center justify-center">
            <div className="h-2 w-32 animate-pulse rounded-full bg-slate-200/80 dark:bg-white/10" />
          </div>
        ) : daily.length > 0 ? (
          <PerformanceChart data={daily} />
        ) : (
          <div className="flex h-[180px] items-center justify-center rounded-[1.1rem] border border-dashed border-slate-200/80 bg-slate-50/70 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-sm text-slate-400 dark:text-slate-500">No applications in this period</p>
          </div>
        )}
      </div>
    </section>
  );
}

function TopCampaignsList({
  campaigns,
}: {
  campaigns: CampaignPerformanceResponse["perCampaign"];
}) {
  if (campaigns.length === 0) return null;

  return (
    <div className="border-t border-slate-200/70 pt-4 dark:border-white/10">
      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">Top campaigns</p>
      <div className="mt-3 space-y-2">
        {campaigns.slice(0, 4).map((campaign) => (
          <div
            key={campaign.campaignId}
            className="flex items-center gap-3 rounded-[0.9rem] border border-slate-200/70 bg-slate-50/70 px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.04]"
          >
            <span
              className={cn(
                "inline-flex shrink-0 rounded-full px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
                campaign.status === "OPEN"
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-300/15 dark:text-emerald-200"
                  : "bg-slate-100 text-slate-600 dark:bg-white/[0.07] dark:text-slate-300",
              )}
            >
              {campaign.status === "OPEN"
                ? "Live"
                : campaign.status.charAt(0) + campaign.status.slice(1).toLowerCase()}
            </span>
            <p className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900 dark:text-white">
              {campaign.title}
            </p>
            <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
              {campaign.applicationsInPeriod} apps
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ActivityFeed({
  activity,
  isLoading,
}: {
  activity: WorkspaceActivityResponse | null;
  isLoading: boolean;
}) {
  const entries = activity?.activities ?? [];

  return (
    <section className="rounded-[1.7rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Recent activity</h2>
        <Clock className="size-4 text-slate-400" />
      </div>
      <div className="mt-4 max-h-[34rem] space-y-2.5 overflow-y-auto pr-1">
        {isLoading ? (
          <ActivitySkeleton />
        ) : entries.length > 0 ? (
          entries.map((entry) => {
            const meta = EVENT_META[entry.event] ?? {
              icon: <Activity className="size-3.5" />,
              dot: "bg-slate-400",
            };
            return (
              <div
                key={entry.id}
                className="flex items-start gap-3 rounded-[1rem] border border-slate-200/70 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-white",
                    meta.dot,
                  )}
                >
                  {meta.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium leading-5 text-slate-900 dark:text-white">
                    {entry.label}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {formatRelative(entry.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <p className="rounded-[1rem] border border-dashed border-slate-200/80 bg-slate-50/70 p-4 text-sm leading-6 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
            No activity yet. Publish a campaign or review applications to see live events here.
          </p>
        )}
      </div>
    </section>
  );
}

function TodaysFocus({
  pendingApplications,
  isAgency,
  topCampaigns,
  onOpenSection,
}: {
  pendingApplications: number;
  isAgency: boolean;
  topCampaigns: CampaignPerformanceResponse["perCampaign"];
  onOpenSection: (section: string) => void;
}) {
  const items = [
    {
      title:
        pendingApplications > 0
          ? `Review ${pendingApplications} pending application${pendingApplications === 1 ? "" : "s"}`
          : "Review creator applications",
      label: "Applications",
      section: "applications",
      classes: "bg-cyan-50 text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-100",
      urgent: pendingApplications > 0,
    },
    isAgency
      ? {
          title: "Confirm payment consent for live briefs",
          label: "Contracts",
          section: "contracts",
          classes: "bg-amber-50 text-amber-700 dark:bg-amber-300/10 dark:text-amber-100",
          urgent: false,
        }
      : null,
    {
      title: "Check wallet & upcoming payouts",
      label: "Wallet",
      section: "wallet-payouts",
      classes: "bg-emerald-50 text-emerald-700 dark:bg-emerald-300/10 dark:text-emerald-100",
      urgent: false,
    },
    {
      title: "Manage team access and permissions",
      label: "Team",
      section: "team-members",
      classes: "bg-violet-50 text-violet-700 dark:bg-violet-300/10 dark:text-violet-100",
      urgent: false,
    },
  ].filter(Boolean) as {
    title: string;
    label: string;
    section: string;
    classes: string;
    urgent: boolean;
  }[];

  return (
    <section className="rounded-[1.7rem] border border-slate-200/70 bg-white/84 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Today&apos;s focus</h2>
      <div className="mt-4 space-y-4">
        <div className="space-y-2.5">
          {items.map((item) => (
            <button
              type="button"
              key={item.section}
              onClick={() => onOpenSection(item.section)}
              className={cn(
                "group flex w-full items-center justify-between gap-3 rounded-[1rem] border bg-slate-50/70 p-3 text-left transition-all hover:bg-white dark:bg-white/[0.04] dark:hover:bg-white/[0.08]",
                item.urgent
                  ? "border-cyan-300/50 dark:border-cyan-400/20"
                  : "border-slate-200/70 dark:border-white/10 hover:border-slate-300",
              )}
            >
              <div className="flex items-center gap-2.5">
                {item.urgent ? (
                  <span className="flex size-2 shrink-0 rounded-full bg-cyan-500 ring-2 ring-cyan-500/25" />
                ) : (
                  <span className="flex size-2 shrink-0 rounded-full bg-slate-300 dark:bg-white/20" />
                )}
                <p className="text-sm font-medium text-slate-900 dark:text-white">{item.title}</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5">
                <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", item.classes)}>
                  {item.label}
                </span>
                <ChevronRight className="size-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-700 dark:group-hover:text-white" />
              </span>
            </button>
          ))}
        </div>
        <TopCampaignsList campaigns={topCampaigns} />
      </div>
    </section>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function OverviewPage({
  workspaceId,
  canWrite,
  isAgency,
  slug,
  initialOverviewData,
  onOpenCampaignBoard,
  onOpenSection,
}: OverviewPageProps) {
  const {
    data: overviewData,
    isLoading: isOverviewLoading,
  } = useGetWorkspaceOverviewQuery(workspaceId, {
    pollingInterval: OVERVIEW_POLL_INTERVAL,
  });

  const {
    data: activityData,
    isLoading: isActivityLoading,
  } = useGetWorkspaceActivityQuery(workspaceId, {
    pollingInterval: OVERVIEW_POLL_INTERVAL,
  });

  const {
    data: performanceData,
    isLoading: isPerformanceLoading,
  } = useGetCampaignPerformanceQuery(
    { workspaceId, days: 30 },
    { pollingInterval: OVERVIEW_POLL_INTERVAL },
  );

  // Use server-prefetched data as the initial fallback while the client query loads
  const overview = overviewData ?? initialOverviewData ?? null;

  const liveCampaigns = overview?.campaigns.live ?? 0;
  const draftCampaigns = overview?.campaigns.draft ?? 0;
  const pendingApplications = overview?.applications.pending ?? 0;
  const totalCreatorSlots = overview?.campaigns.totalCreatorSlots ?? 0;
  const budgetMin = overview?.campaigns.reservedBudgetMin ?? 0;
  const budgetMax = overview?.campaigns.reservedBudgetMax ?? 0;
  const currency = overview?.campaigns.currency ?? "INR";
  const healthScore = overview?.health.overallScore ?? 0;

  const isMetricsLoading = isOverviewLoading && !overview;

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-auto pb-8 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <WorkspaceSectionHeader
        eyebrow="Workspace overview"
        title="Overview"
        description="Track campaign health, creator pipeline, budgets, and operational actions for this workspace."
        hideTextOnMobile
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              className="rounded-full border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
              onClick={onOpenCampaignBoard}
            >
              <BarChart3 className="size-4" />
              Campaign board
            </Button>
            {canWrite ? (
              <Button
                asChild
                className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
              >
                <Link href={`/workspace/${slug}/campaigns/new`}>
                  <Plus className="size-4" />
                  Create campaign
                </Link>
              </Button>
            ) : null}
          </>
        }
      />

      {/* ── 4 metric cards ─────────────────────────────────────────────────── */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Live campaigns"
          value={isMetricsLoading ? "..." : liveCampaigns.toString()}
          detail={`${draftCampaigns} draft${draftCampaigns === 1 ? "" : "s"} in progress`}
          tone="cyan"
          isLoading={isMetricsLoading}
        />
        <MetricCard
          label="Pending applications"
          value={isMetricsLoading ? "..." : pendingApplications.toString()}
          detail={pendingApplications > 0 ? "Awaiting your review" : "All caught up"}
          tone={pendingApplications > 5 ? "rose" : "emerald"}
          isLoading={isMetricsLoading}
        />
        <MetricCard
          label="Reserved budget"
          value={isMetricsLoading ? "..." : formatBudget(budgetMin, budgetMax, currency)}
          detail={
            budgetMin > 0
              ? `Across ${liveCampaigns} live campaign${liveCampaigns === 1 ? "" : "s"}`
              : "No budgets set on live briefs"
          }
          tone="amber"
          isLoading={isMetricsLoading}
        />
        <MetricCard
          label="Creator slots"
          value={isMetricsLoading ? "..." : totalCreatorSlots.toString()}
          detail={
            healthScore > 0
              ? `${healthScore}/100 health score`
              : "Health computing..."
          }
          tone="violet"
          isLoading={isMetricsLoading}
        />
      </div>

      {/* ── Performance chart + health card ────────────────────────────────── */}
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_0.85fr]">
        <PerformanceSection
          performance={performanceData ?? null}
          isLoading={isPerformanceLoading}
        />
        <HealthCard
          health={overview?.health ?? null}
          isLoading={isMetricsLoading}
        />
      </div>

      {/* ── Activity feed + today's focus ──────────────────────────────────── */}
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <ActivityFeed
          activity={activityData ?? null}
          isLoading={isActivityLoading}
        />
        <TodaysFocus
          pendingApplications={pendingApplications}
          isAgency={isAgency}
          topCampaigns={performanceData?.perCampaign ?? []}
          onOpenSection={onOpenSection}
        />
      </div>

      {/* ── Quick action strip ─────────────────────────────────────────────── */}
      {pendingApplications > 0 && (
        <div className="mt-5 rounded-[1.35rem] border border-cyan-300/40 bg-cyan-50/80 p-4 dark:border-cyan-300/15 dark:bg-cyan-300/[0.07]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-950 dark:text-white">
                {pendingApplications} application{pendingApplications === 1 ? "" : "s"} waiting for review
              </p>
              <p className="mt-0.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Reviewing quickly improves your Approval Speed score and keeps creators engaged.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              className="rounded-full bg-white/90 dark:bg-white/[0.06]"
              onClick={() => onOpenSection("applications")}
            >
              Review now
              <ArrowUpRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
