"use client";

import {
  ArrowUpRight,
  BadgeAlert,
  CalendarClock,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Download,
  Filter,
  Landmark,
  Search,
  ShieldCheck,
  TimerReset,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WorkspaceSectionHeader } from "@/features/workspace/components/workspace-section-header";
import { cn } from "@/lib/utils";
import { useGetWorkspacePayoutsQuery } from "@/redux/features/offers/offerApi";
import type {
  WorkspacePayoutRecord,
  WorkspacePayoutStatus,
} from "@/redux/features/offers/offerTypes";

// ─── Constants ────────────────────────────────────────────────────────────────

type ActiveFilter = WorkspacePayoutStatus;

const FILTERS: { value: ActiveFilter; label: string }[] = [
  { value: "ALL", label: "All payouts" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "HELD_IN_ESCROW", label: "Escrow" },
  { value: "AWAITING_REVIEW", label: "In review" },
  { value: "PAID", label: "Paid" },
];

// ─── Status display config ────────────────────────────────────────────────────

const STATUS_LABELS: Record<Exclude<WorkspacePayoutStatus, "ALL">, string> = {
  SCHEDULED: "Scheduled",
  HELD_IN_ESCROW: "Escrow",
  AWAITING_REVIEW: "In review",
  PAID: "Paid",
};

const STATUS_CLASSES: Record<Exclude<WorkspacePayoutStatus, "ALL">, string> = {
  SCHEDULED:
    "border-violet-300/25 bg-violet-300/12 text-violet-700 dark:text-violet-100",
  HELD_IN_ESCROW:
    "border-amber-300/30 bg-amber-300/14 text-amber-700 dark:text-amber-100",
  AWAITING_REVIEW:
    "border-cyan-300/25 bg-cyan-300/12 text-cyan-700 dark:text-cyan-100",
  PAID: "border-slate-300/60 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300",
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Format a number as a currency string.
 * Uses compact notation for amounts ≥ 1 000 (e.g. ₹1.2K, $3.5K).
 */
function formatAmount(amount: number, currency: string): string {
  const locale = currency === "USD" ? "en-US" : "en-IN";
  const symbol = currency === "USD" ? "$" : "₹";

  if (amount === 0) return `${symbol}0`;

  if (amount >= 100_000) {
    // Lakh / 100K+: compact with 1 decimal
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(amount);
  }

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDueDate(iso: string | null): string {
  if (!iso) return "No deadline";
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function formatRelative(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 2) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h ago`;
  const diffD = Math.floor(diffH / 24);
  if (diffD === 1) return "Yesterday";
  if (diffD < 7) return `${diffD}d ago`;
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function CardSkeleton() {
  return (
    <div className="animate-pulse rounded-[1.2rem] border border-slate-200/70 bg-white/86 p-4 dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex gap-4">
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-md bg-slate-200 dark:bg-white/10" />
            <div className="space-y-1">
              <div className="h-3.5 w-48 rounded bg-slate-200 dark:bg-white/10" />
              <div className="h-3 w-32 rounded bg-slate-200 dark:bg-white/10" />
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-12 rounded-xl bg-slate-100 dark:bg-white/[0.07]"
              />
            ))}
          </div>
          <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-white/10" />
        </div>
        <div className="hidden w-60 rounded-[1rem] bg-slate-100 dark:bg-white/[0.03] xl:block" />
      </div>
    </div>
  );
}

function MetricSkeleton() {
  return (
    <div className="animate-pulse rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center justify-between gap-3">
        <div className="size-9 rounded-md bg-slate-200 dark:bg-white/10" />
        <div className="h-3 w-16 rounded bg-slate-200 dark:bg-white/10" />
      </div>
      <div className="mt-4 h-7 w-24 rounded bg-slate-200 dark:bg-white/10" />
      <div className="mt-2 h-3 w-32 rounded bg-slate-200 dark:bg-white/10" />
    </div>
  );
}

// ─── Metric card ──────────────────────────────────────────────────────────────

function WalletMetric({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof Wallet;
}) {
  return (
    <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4  dark:border-white/10 dark:bg-white/4">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          <Icon className="size-4" />
        </span>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
          {label}
        </p>
      </div>
      <p className="mt-4 text-2xl font-bold text-slate-950 dark:text-white">
        {value}
      </p>
      <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
        {detail}
      </p>
    </div>
  );
}

// ─── Payout record card ───────────────────────────────────────────────────────

function PayoutRecordCard({ record }: { record: WorkspacePayoutRecord }) {
  const statusLabel = STATUS_LABELS[record.status];
  const statusClass = STATUS_CLASSES[record.status];

  // Direction badge config (from brand's perspective)
  const directionCfg =
    record.direction === "OUTBOUND"
      ? {
          label: "Payout sent",
          className:
            "bg-emerald-100 text-emerald-700 dark:bg-emerald-300/10 dark:text-emerald-100",
        }
      : {
          label: "In escrow",
          className:
            "bg-amber-100 text-amber-700 dark:bg-amber-300/10 dark:text-amber-100",
        };

  const hasFees = record.brandTotalCost > 0;

  return (
    <article className="rounded-[1.2rem] border border-slate-200/70 bg-white/86 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/4">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start">

        {/* ── Left: main content ── */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start gap-2">
            {/* Direction icon */}
            <span
              className={cn(
                "inline-flex size-8 shrink-0 items-center justify-center rounded-md",
                directionCfg.className,
              )}
            >
              <ShieldCheck className="size-4" />
            </span>

            {/* Title + creator */}
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
                {record.title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {record.creatorName}
                {record.creatorHandle && (
                  <span className="ml-1 opacity-60">{record.creatorHandle}</span>
                )}
                {" · "}
                {directionCfg.label}
              </p>
            </div>

            {/* Status badge */}
            <div className="flex items-center gap-1.5">
              {record.isDisputed && (
                <span className="inline-flex items-center gap-1 rounded-full border border-red-300/30 bg-red-300/10 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-red-700 dark:text-red-200">
                  <BadgeAlert className="size-3" />
                  Disputed
                </span>
              )}
              <span
                className={cn(
                  "rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
                  statusClass,
                )}
              >
                {statusLabel}
              </span>
            </div>
          </div>

          {/* Amount grid */}
          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {formatAmount(record.dealValue, record.currency)}
              </span>
              Deal value
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {hasFees
                  ? formatAmount(record.brandTotalCost, record.currency)
                  : "—"}
              </span>
              You pay (incl. fee)
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {hasFees
                  ? formatAmount(record.netPayout, record.currency)
                  : "—"}
              </span>
              Creator receives
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {statusLabel}
              </span>
              Release status
            </div>
          </div>

          {/* Next action note */}
          <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {record.nextAction}
          </p>
        </div>

        {/* ── Right: sidebar ── */}
        <aside className="w-full rounded-[1rem] border border-slate-200/70 bg-slate-50/78 p-3 dark:border-white/10 dark:bg-white/[0.03] xl:w-64">
          <div className="grid gap-3">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Due date
              </p>
              <p className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-slate-950 dark:text-white">
                <CalendarClock className="size-4" />
                {formatDueDate(record.dueDate)}
              </p>
            </div>
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Method
              </p>
              <p className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-slate-950 dark:text-white">
                <Landmark className="size-4" />
                Razorpay
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/70 bg-white/70 px-3 py-2 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
              Updated {formatRelative(record.lastUpdatedAt)}
            </div>
          </div>

          <Button
            size="sm"
            asChild
            className="mt-4 h-8 w-full rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            <Link href={record.offerUrl}>
              Open offer
              <ArrowUpRight className="size-3.5" />
            </Link>
          </Button>
        </aside>
      </div>
    </article>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function WalletPayoutsPage() {
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("ALL");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [cursor, setCursor] = useState<string | undefined>(undefined);

  // Debounce search query (300 ms)
  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedQuery(query);
      setCursor(undefined); // reset pagination on new search
    }, 300);
    return () => clearTimeout(id);
  }, [query]);

  // Reset cursor when filter changes
  const handleFilterChange = useCallback((v: ActiveFilter) => {
    setActiveFilter(v);
    setCursor(undefined);
  }, []);

  const { data, isLoading, isError, isFetching } = useGetWorkspacePayoutsQuery({
    status: activeFilter,
    q: debouncedQuery || undefined,
    cursor,
    limit: 20,
  });

  const payouts = useMemo(() => data?.payouts ?? [], [data?.payouts]);
  const summary = data?.summary;
  const hasMore = data?.hasMore ?? false;
  const nextCursor = data?.nextCursor ?? null;

  // ── Infinite scroll observer ────────────────────────────────────────────────
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || isFetching) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && nextCursor) {
          setCursor(nextCursor);
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, isFetching, nextCursor]);

  // ── CSV export ──────────────────────────────────────────────────────────────
  const handleExportCsv = useCallback(() => {
    if (!payouts.length) return;
    const headers = [
      "Title",
      "Creator",
      "Status",
      "Deal Value",
      "Brand Total",
      "Net Payout",
      "Currency",
      "Due Date",
      "Last Updated",
    ].join(",");
    const rows = payouts.map((p) =>
      [
        `"${p.title.replace(/"/g, '""')}"`,
        `"${p.creatorName}"`,
        p.status,
        p.dealValue,
        p.brandTotalCost,
        p.netPayout,
        p.currency,
        p.dueDate ?? "",
        p.lastUpdatedAt,
      ].join(","),
    );
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payouts-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [payouts]);

  // ─── Render ────────────────────────────────────────────────────────────────

  const primaryCurrency =
    payouts.find((p) => p.currency)?.currency ?? "INR";
  const activeFilterMeta =
    FILTERS.find((filter) => filter.value === activeFilter) ?? FILTERS[0];

  return (
    <section className="flex min-h-0 flex-1 overflow-auto pb-8 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="relative w-full pb-8">

        {/* ── Header ── */}
        <WorkspaceSectionHeader
          eyebrow="Wallet & payouts"
          title="Track escrow, approvals, and release timing."
          description="Every offer that reaches payment has its money movement tracked here — escrow holds, deliverable reviews, and settled payouts."
          actions={
            <Button
              variant="ghost"
              onClick={handleExportCsv}
              disabled={!payouts.length}
              className="h-9 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
            >
              <Download className="size-4" />
              Export CSV
            </Button>
          }
        />

        {/* ── Summary metrics ── */}
        <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => <MetricSkeleton key={i} />)
          ) : (
            <>
              <WalletMetric
                label="In escrow"
                value={
                  summary
                    ? formatAmount(summary.totalEscrowAmount, primaryCurrency)
                    : "₹0"
                }
                detail={`${summary?.heldCount ?? 0} funded hold${summary?.heldCount !== 1 ? "s" : ""}`}
                icon={ShieldCheck}
              />
              <WalletMetric
                label="Scheduled"
                value={String(summary?.scheduledCount ?? 0)}
                detail="Awaiting brand payment"
                icon={TimerReset}
              />
              <WalletMetric
                label="In review"
                value={String(summary?.reviewCount ?? 0)}
                detail="Creator submitted — pending approval"
                icon={Clock3}
              />
              <WalletMetric
                label="Settled"
                value={String(summary?.paidCount ?? 0)}
                detail="Completed payouts"
                icon={CircleDollarSign}
              />
            </>
          )}
        </section>

        {/* ── Body: payout feed ── */}
        <div className="mt-4">
          {/* Payout feed */}
          <section className="min-w-0 space-y-4">

            {/* Search bar */}
            <div className="relative z-50 rounded-[1rem] border border-slate-200/70 bg-white/75 px-3.5 py-3  dark:border-white/10 dark:bg-white/4">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    Payout feed
                  </p>
                  <h2 className="font-heading mt-1 text-xl font-semibold tracking-[-0.035em] text-slate-950 dark:text-white">
                    {activeFilterMeta.label}
                  </h2>
                  <p className="mt-1 line-clamp-1 max-w-xl text-xs leading-5 text-slate-600 dark:text-slate-300">
                    Offers in payment-relevant stages — from escrow funding
                    through delivery and final settlement.
                  </p>
                </div>
                <div className="flex w-full items-center gap-2 xl:w-[28rem]">
                  <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search by title, creator…"
                      className="h-9 rounded-full border-slate-200/70 bg-white/90 pl-9 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                    />
                  </div>
                  <div className="relative z-50">
                    <Button
                      size="icon"
                      variant="ghost"
                      className={cn(
                        "size-9 rounded-full border border-slate-200/70 bg-white/84 text-slate-600 hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.1] dark:hover:text-white",
                        activeFilter !== "ALL" &&
                          "border-cyan-300/40 bg-cyan-50 text-cyan-700 dark:border-cyan-300/20 dark:bg-cyan-300/10 dark:text-cyan-100",
                      )}
                      aria-label="Filter payouts"
                      aria-expanded={filtersOpen}
                      onClick={() => setFiltersOpen((open) => !open)}
                    >
                      <Filter className="size-4" />
                    </Button>

                    {filtersOpen ? (
                      <div className="absolute right-0 top-11 z-[100] w-72 rounded-[1rem] border border-slate-200/80 bg-white p-2.5 shadow-[0_24px_70px_rgba(2,6,23,0.16)] dark:border-white/10 dark:bg-slate-950">
                        <div className="mb-2 flex items-center justify-between gap-3 px-1">
                          <div>
                            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                              Filters
                            </p>
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                              {payouts.length} payout{payouts.length !== 1 ? "s" : ""} visible
                            </p>
                          </div>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="size-7 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                            aria-label="Close filters"
                            onClick={() => setFiltersOpen(false)}
                          >
                            <X className="size-3.5" />
                          </Button>
                        </div>

                        <div className="space-y-1.5">
                          {FILTERS.map((filter) => {
                            const active = activeFilter === filter.value;

                            return (
                              <button
                                key={filter.value}
                                type="button"
                                aria-pressed={active}
                                onClick={() => {
                                  handleFilterChange(filter.value);
                                  setFiltersOpen(false);
                                }}
                                className={cn(
                                  "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs transition",
                                  active
                                    ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50"
                                    : "border-transparent text-slate-600 hover:border-slate-200/70 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.06] dark:hover:text-white",
                                )}
                              >
                                <span className="truncate font-semibold">
                                  {filter.label}
                                </span>
                                {active ? <Check className="size-4 shrink-0" /> : null}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>

            {/* Cards */}
            <div className="relative z-0 space-y-3">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <CardSkeleton key={i} />
                ))
              ) : isError ? (
                <div className="rounded-[1.5rem] border border-red-200/60 bg-red-50/70 p-8 text-center dark:border-red-300/10 dark:bg-red-300/[0.04]">
                  <BadgeAlert className="mx-auto size-6 text-red-600 dark:text-red-300" />
                  <h2 className="font-heading mt-3 text-xl font-semibold text-slate-950 dark:text-white">
                    Could not load payouts
                  </h2>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-300">
                    Something went wrong fetching your payout data. Please
                    refresh the page or try again shortly.
                  </p>
                </div>
              ) : payouts.length === 0 ? (
                <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/80 p-8 text-center shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
                  <CheckCircle2 className="mx-auto size-6 text-cyan-700 dark:text-cyan-100" />
                  <h2 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    No payouts match.
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {debouncedQuery
                      ? "Try a different search term or clear the filter."
                      : "Offers that reach the payment stage will appear here."}
                  </p>
                </div>
              ) : (
                payouts.map((record) => (
                  <PayoutRecordCard key={record.id} record={record} />
                ))
              )}

              {/* Infinite scroll trigger */}
              {!isLoading && !isError && (
                <div ref={sentinelRef} className="h-1" />
              )}

              {/* Loading more indicator */}
              {isFetching && !isLoading && (
                <div className="space-y-3">
                  <CardSkeleton />
                  <CardSkeleton />
                </div>
              )}

              {/* End of list */}
              {!isLoading && !isError && !hasMore && payouts.length > 0 && (
                <p className="py-4 text-center text-xs text-slate-400 dark:text-slate-500">
                  All payouts loaded
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
