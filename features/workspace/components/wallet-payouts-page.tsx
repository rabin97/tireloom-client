"use client";

import {
  ArrowDownUp,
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
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { WorkspaceSectionHeader } from "@/features/workspace/components/workspace-section-header";
import { cn } from "@/lib/utils";
import { useGetWorkspacePayoutsQuery } from "@/redux/features/offers/offerApi";
import type {
  WorkspacePayoutRecord,
  WorkspacePayoutStatus,
} from "@/redux/features/offers/offerTypes";

// ─── Constants ────────────────────────────────────────────────────────────────

type ActiveFilter = WorkspacePayoutStatus;
type PayoutSort = "recent" | "dueDate" | "brandTotal" | "creatorNet";

const FILTERS: { value: ActiveFilter; label: string }[] = [
  { value: "ALL", label: "All payouts" },
  { value: "SCHEDULED", label: "Pending payment" },
  { value: "HELD_IN_ESCROW", label: "Escrow" },
  { value: "AWAITING_REVIEW", label: "In review" },
  { value: "PAID", label: "Paid" },
];

const SORT_OPTIONS: { value: PayoutSort; label: string }[] = [
  { value: "recent", label: "Recently updated" },
  { value: "dueDate", label: "Due date" },
  { value: "brandTotal", label: "Highest payment" },
  { value: "creatorNet", label: "Creator payout" },
];

const PAGE_SIZE_OPTIONS = [8, 12, 20];

// ─── Status display config ────────────────────────────────────────────────────

const STATUS_LABELS: Record<Exclude<WorkspacePayoutStatus, "ALL">, string> = {
  SCHEDULED: "Pending payment",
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

function sortPayouts(records: WorkspacePayoutRecord[], sort: PayoutSort) {
  return [...records].sort((left, right) => {
    if (sort === "dueDate") {
      const leftDue = left.dueDate ? new Date(left.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
      const rightDue = right.dueDate ? new Date(right.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
      return leftDue - rightDue;
    }

    if (sort === "brandTotal") {
      return right.brandTotalCost - left.brandTotalCost;
    }

    if (sort === "creatorNet") {
      return right.netPayout - left.netPayout;
    }

    return new Date(right.lastUpdatedAt).getTime() - new Date(left.lastUpdatedAt).getTime();
  });
}

function getPayoutAction(record: WorkspacePayoutRecord) {
  if (record.status === "SCHEDULED") {
    return {
      label: "Complete payment",
      className:
        "bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100",
    };
  }

  if (record.status === "AWAITING_REVIEW") {
    return {
      label: "Review deliverable",
      className:
        "bg-cyan-700 text-white hover:bg-cyan-800 dark:bg-cyan-100 dark:text-cyan-950 dark:hover:bg-cyan-200",
    };
  }

  if (record.status === "HELD_IN_ESCROW") {
    return {
      label: "View escrow",
      className:
        "bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-200 dark:text-amber-950 dark:hover:bg-amber-300",
    };
  }

  return {
    label: "Open offer",
    className:
      "bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100",
  };
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function CardSkeleton() {
  return (
    <div className="animate-pulse rounded-[1.2rem] border border-slate-200/70 bg-white/86 p-4 dark:border-white/10 dark:bg-white/[0.04]">
      <div className="space-y-3">
        <div className="flex items-start gap-2.5">
          <div className="size-9 shrink-0 rounded-md bg-slate-200 dark:bg-white/10" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="h-3.5 w-4/5 rounded bg-slate-200 dark:bg-white/10" />
            <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-white/10" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-12 rounded-xl bg-slate-100 dark:bg-white/[0.07]"
            />
          ))}
        </div>
        <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-white/10" />
        <div className="h-9 rounded-full bg-slate-100 dark:bg-white/[0.07]" />
      </div>
    </div>
  );
}

function MetricSkeleton() {
  return (
    <div className="animate-pulse rounded-[1rem] border border-slate-200/70 bg-white/82 p-3.5 dark:border-white/10 dark:bg-white/[0.04] sm:p-4">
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
    <div className="h-full rounded-[1rem] border border-slate-200/70 bg-white/82 p-3.5 dark:border-white/10 dark:bg-white/4 sm:p-4">
      <div className="flex items-start gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          <Icon className="size-4" />
        </span>
        <p className="min-w-0 pt-1 text-[0.66rem] font-semibold uppercase leading-4 tracking-[0.16em] text-slate-500 dark:text-slate-400 sm:text-[0.68rem] sm:tracking-[0.18em]">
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
  const action = getPayoutAction(record);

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
    <article className="flex h-full min-w-0 flex-col rounded-[1.2rem] border border-slate-200/70 bg-white/86 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/4">
      <div className="flex min-w-0 items-start gap-2.5">
        <span
          className={cn(
            "inline-flex size-9 shrink-0 items-center justify-center rounded-md",
            directionCfg.className,
          )}
        >
          <ShieldCheck className="size-4" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-slate-950 dark:text-white">
                {record.title}
              </h3>
              <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                {record.creatorName}
                {record.creatorHandle ? (
                  <span className="ml-1 opacity-60">{record.creatorHandle}</span>
                ) : null}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
              {record.isDisputed ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-red-300/30 bg-red-300/10 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-red-700 dark:text-red-200">
                  <BadgeAlert className="size-3" />
                  Disputed
                </span>
              ) : null}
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
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="min-w-0 rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          <span className="block truncate font-semibold text-slate-950 dark:text-white">
            {formatAmount(record.dealValue, record.currency)}
          </span>
          Deal value
        </div>
        <div className="min-w-0 rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          <span className="block truncate font-semibold text-slate-950 dark:text-white">
            {hasFees
              ? formatAmount(record.brandTotalCost, record.currency)
              : "-"}
          </span>
          You pay
        </div>
        <div className="min-w-0 rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          <span className="block truncate font-semibold text-slate-950 dark:text-white">
            {hasFees
              ? formatAmount(record.netPayout, record.currency)
              : "-"}
          </span>
          Creator gets
        </div>
        <div className="min-w-0 rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          <span className="block truncate font-semibold text-slate-950 dark:text-white">
            {directionCfg.label}
          </span>
          Money stage
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
        {record.nextAction}
      </p>

      <div className="mt-auto pt-4">
        <div className="grid gap-2 rounded-[1rem] border border-slate-200/70 bg-slate-50/78 p-3 dark:border-white/10 dark:bg-white/[0.03] sm:grid-cols-2">
          <div className="min-w-0">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Due date
            </p>
            <p className="mt-1 inline-flex min-w-0 items-center gap-2 text-sm font-semibold text-slate-950 dark:text-white">
              <CalendarClock className="size-4 shrink-0" />
              <span className="truncate">{formatDueDate(record.dueDate)}</span>
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Method
            </p>
            <p className="mt-1 inline-flex min-w-0 items-center gap-2 text-sm font-semibold text-slate-950 dark:text-white">
              <Landmark className="size-4 shrink-0" />
              <span className="truncate">Razorpay</span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/70 bg-white/70 px-3 py-2 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 sm:col-span-2">
            Updated {formatRelative(record.lastUpdatedAt)}
          </div>
        </div>

        <Button
          size="sm"
          asChild
          className={cn("mt-3 h-8 w-full rounded-full px-3 text-xs", action.className)}
        >
          <Link href={record.offerUrl}>
            {action.label}
            <ArrowUpRight className="size-3.5" />
          </Link>
        </Button>
      </div>
    </article>
  );
}

function PayoutTable({ records }: { records: WorkspacePayoutRecord[] }) {
  return (
    <div className="hidden border-t border-slate-200/70 dark:border-white/10 lg:block">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead className="bg-slate-50/90 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:bg-white/[0.04] dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Offer</th>
              <th className="px-4 py-3">Creator</th>
              <th className="px-4 py-3 text-right">Deal</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Due</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
            {records.map((record) => {
              const action = getPayoutAction(record);
              const statusLabel = STATUS_LABELS[record.status];

              return (
                <tr
                  key={record.id}
                  className="align-middle transition hover:bg-slate-50/70 dark:hover:bg-white/[0.03]"
                >
                  <td className="max-w-[19rem] px-4 py-3">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-300/10 dark:text-emerald-100">
                        <ShieldCheck className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="line-clamp-1 text-sm font-semibold text-slate-950 dark:text-white">
                          {record.title}
                        </p>
                        <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                          {record.nextAction}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {record.creatorName}
                    </p>
                    {record.creatorHandle ? (
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {record.creatorHandle}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-semibold text-slate-950 dark:text-white">
                    {formatAmount(record.dealValue, record.currency)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {record.isDisputed ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-red-300/30 bg-red-300/10 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-red-700 dark:text-red-200">
                          <BadgeAlert className="size-3" />
                          Disputed
                        </span>
                      ) : null}
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
                          STATUS_CLASSES[record.status],
                        )}
                      >
                        {statusLabel}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-slate-900 dark:text-white">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarClock className="size-4 text-slate-500 dark:text-slate-400" />
                      {formatDueDate(record.dueDate)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      asChild
                      className={cn("h-8 rounded-full px-3 text-xs", action.className)}
                    >
                      <Link href={record.offerUrl}>
                        {action.label}
                        <ArrowUpRight className="size-3.5" />
                      </Link>
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PayoutTableSkeleton() {
  return (
    <div className="hidden border-t border-slate-200/70 dark:border-white/10 lg:block">
      <div className="animate-pulse overflow-x-auto">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-[2fr_1.2fr_0.8fr_1fr_0.8fr_1fr] gap-4 bg-slate-50/90 px-4 py-3 dark:bg-white/[0.04]">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-3 rounded bg-slate-200 dark:bg-white/10" />
            ))}
          </div>
          {Array.from({ length: 5 }).map((_, row) => (
            <div
              key={row}
              className="grid grid-cols-[2fr_1.2fr_0.8fr_1fr_0.8fr_1fr] gap-4 border-t border-slate-200/70 px-4 py-4 dark:border-white/10"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-4 rounded bg-slate-100 dark:bg-white/[0.07]" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
// ─── Main page ────────────────────────────────────────────────────────────────

export function WalletPayoutsPage() {
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("ALL");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useState<PayoutSort>("recent");
  const [pageSize, setPageSize] = useState(8);
  const [pageIndex, setPageIndex] = useState(0);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [cursor, setCursor] = useState<string | undefined>(undefined);

  // Debounce search query (300 ms)
  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedQuery(query);
      setCursor(undefined); // reset pagination on new search
      setPageIndex(0);
    }, 300);
    return () => clearTimeout(id);
  }, [query]);

  // Reset cursor when filter changes
  const handleFilterChange = useCallback((v: ActiveFilter) => {
    setActiveFilter(v);
    setCursor(undefined);
    setPageIndex(0);
  }, []);

  const handleSortChange = useCallback((v: PayoutSort) => {
    setSort(v);
    setPageIndex(0);
  }, []);

  const handlePageSizeChange = useCallback((v: number) => {
    setPageSize(v);
    setCursor(undefined);
    setPageIndex(0);
  }, []);

  const { data, isLoading, isError, isFetching } = useGetWorkspacePayoutsQuery({
    status: activeFilter,
    q: debouncedQuery || undefined,
    cursor,
    limit: pageSize,
  });

  const payouts = useMemo(() => data?.payouts ?? [], [data?.payouts]);
  const sortedPayouts = useMemo(() => sortPayouts(payouts, sort), [payouts, sort]);
  const summary = data?.summary;
  const hasMore = data?.hasMore ?? false;
  const nextCursor = data?.nextCursor ?? null;
  const loadedPageCount = Math.max(1, Math.ceil(sortedPayouts.length / pageSize));
  const pageStart = pageIndex * pageSize;
  const paginatedPayouts = sortedPayouts.slice(pageStart, pageStart + pageSize);
  const canGoPrevious = pageIndex > 0;
  const canGoNext = pageIndex + 1 < loadedPageCount || Boolean(hasMore && nextCursor);
  const visibleStart = sortedPayouts.length ? pageStart + 1 : 0;
  const visibleEnd = Math.min(pageStart + paginatedPayouts.length, sortedPayouts.length);

  const handlePreviousPage = useCallback(() => {
    setPageIndex((current) => Math.max(0, current - 1));
  }, []);

  const handleCurrentPage = useCallback(() => {
    setPageIndex((current) => current);
  }, []);

  const handleNextPage = useCallback(() => {
    if (pageIndex + 1 < loadedPageCount) {
      setPageIndex((current) => current + 1);
      return;
    }

    if (hasMore && nextCursor) {
      setCursor(nextCursor);
      setPageIndex((current) => current + 1);
    }
  }, [hasMore, loadedPageCount, nextCursor, pageIndex]);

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
    <section className="flex min-h-0 flex-1 overflow-auto pb-12 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="relative w-full pb-12">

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
        <section className="mt-4 grid grid-cols-2 gap-3">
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
                label="Pending payment"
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
        <div className="mt-4 pb-4">
          {/* Payout feed */}
          <section className="min-w-0">

            {/* Table controls, content, and pagination */}
            <div className="relative z-50 rounded-[1rem] border border-slate-200/70 bg-white/75 pb-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="px-3.5 py-3">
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
                  <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center xl:w-[44rem]">
                    <div className="relative min-w-0 flex-1">
                      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search by title, creator…"
                        className="h-9 rounded-full border-slate-200/70 bg-white/90 pl-9 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                      />
                    </div>
                    <div className="relative sm:w-52">
                      <ArrowDownUp className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                      <select
                        value={sort}
                        onChange={(event) => handleSortChange(event.target.value as PayoutSort)}
                        aria-label="Sort payouts"
                        className="h-9 w-full appearance-none rounded-full border border-slate-200/70 bg-white/90 pl-9 pr-8 text-sm font-medium text-slate-700 outline-none transition focus:border-slate-300 focus:ring-2 focus:ring-slate-200/70 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:focus:border-white/20 dark:focus:ring-white/10"
                      >
                        {SORT_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <span className="pointer-events-none absolute right-3 top-1/2 size-2 -translate-y-1/2 rotate-45 border-b border-r border-slate-500 dark:border-slate-300" />
                    </div>
                    <div className="relative z-50 self-end sm:self-auto">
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

              <div className="relative z-0">
                {isLoading ? (
                  <>
                    <PayoutTableSkeleton />
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,26rem),1fr))] gap-3 px-3.5 py-3 lg:hidden">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <CardSkeleton key={i} />
                      ))}
                    </div>
                  </>
                ) : isError ? (
                  <div className="border-t border-slate-200/70 p-8 text-center dark:border-white/10">
                    <BadgeAlert className="mx-auto size-6 text-red-600 dark:text-red-300" />
                    <h2 className="font-heading mt-3 text-xl font-semibold text-slate-950 dark:text-white">
                      Could not load payouts
                    </h2>
                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-300">
                      Something went wrong fetching your payout data. Please
                      refresh the page or try again shortly.
                    </p>
                  </div>
                ) : sortedPayouts.length === 0 ? (
                  <div className="border-t border-slate-200/70 p-8 text-center dark:border-white/10">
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
                  <>
                    <PayoutTable records={paginatedPayouts} />
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,26rem),1fr))] gap-3 px-3.5 py-3 lg:hidden">
                      {paginatedPayouts.map((record) => (
                        <PayoutRecordCard key={record.id} record={record} />
                      ))}
                    </div>
                  </>
                )}

                {/* Loading more indicator */}
                {isFetching && !isLoading && (
                  <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,26rem),1fr))] gap-3 px-3.5 py-3 lg:hidden">
                    <CardSkeleton />
                    <CardSkeleton />
                  </div>
                )}

                {!isLoading && !isError && sortedPayouts.length > 0 && (
                  <div className="flex flex-col gap-3 border-t border-slate-200/70 px-3.5 pb-2 pt-4 dark:border-white/10 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        Showing {visibleStart}-{visibleEnd} of {sortedPayouts.length} loaded
                        {hasMore ? " · more available" : ""}
                      </span>
                      <label className="inline-flex items-center gap-2">
                        <span>Rows</span>
                        <select
                          value={pageSize}
                          onChange={(event) => handlePageSizeChange(Number(event.target.value))}
                          className="h-8 rounded-full border border-slate-200/70 bg-white px-3 text-xs font-medium text-slate-700 outline-none transition focus:border-slate-300 focus:ring-2 focus:ring-slate-200/70 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:focus:border-white/20 dark:focus:ring-white/10"
                          aria-label="Rows per page"
                        >
                          {PAGE_SIZE_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <Pagination className="mx-0 w-auto justify-start lg:justify-end">
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious
                            href="#"
                            aria-disabled={!canGoPrevious}
                            className={cn(
                              !canGoPrevious && "pointer-events-none opacity-50",
                            )}
                            onClick={(event) => {
                              event.preventDefault();
                              if (canGoPrevious) handlePreviousPage();
                            }}
                          />
                        </PaginationItem>
                        {pageIndex > 0 ? (
                          <PaginationItem>
                            <PaginationLink
                              href="#"
                              onClick={(event) => {
                                event.preventDefault();
                                handlePreviousPage();
                              }}
                            >
                              {pageIndex}
                            </PaginationLink>
                          </PaginationItem>
                        ) : null}
                        <PaginationItem>
                          <PaginationLink
                            href="#"
                            isActive
                            onClick={(event) => {
                              event.preventDefault();
                              handleCurrentPage();
                            }}
                          >
                            {pageIndex + 1}
                          </PaginationLink>
                        </PaginationItem>
                        {canGoNext ? (
                          <PaginationItem>
                            <PaginationLink
                              href="#"
                              onClick={(event) => {
                                event.preventDefault();
                                handleNextPage();
                              }}
                            >
                              {pageIndex + 2}
                            </PaginationLink>
                          </PaginationItem>
                        ) : null}
                        <PaginationItem>
                          <PaginationNext
                            href="#"
                            aria-disabled={!canGoNext || isFetching}
                            className={cn(
                              (!canGoNext || isFetching) && "pointer-events-none opacity-50",
                            )}
                            onClick={(event) => {
                              event.preventDefault();
                              if (canGoNext && !isFetching) handleNextPage();
                            }}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
