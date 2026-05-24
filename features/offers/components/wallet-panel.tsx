"use client";

import {
  ArrowDownUp,
  ArrowUpRight,
  BadgeAlert,
  CalendarClock,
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
  ArrowDownLeft,
  ArrowUp,
  Loader2,
  RefreshCw,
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
import { cn } from "@/lib/utils";
import { useGetMyWalletQuery } from "@/redux/features/offers/offerApi";
import type { HoldRecord, PaymentRecord, WithdrawalRecord } from "@/redux/features/offers/offerTypes";
import { formatCurrency, formatDate } from "../data";
import { WithdrawModal } from "./withdraw-modal";

// ─── Constants ────────────────────────────────────────────────────────────────

type ActiveFilter = "ALL" | "PENDING_PAYMENT" | "ESCROW" | "IN_REVIEW" | "SETTLED" | "WITHDRAWALS";
type FeedSort = "recent" | "amount";

const FILTERS: { value: ActiveFilter; label: string }[] = [
  { value: "ALL", label: "All transactions" },
  { value: "PENDING_PAYMENT", label: "Pending payment" },
  { value: "ESCROW", label: "Escrow" },
  { value: "IN_REVIEW", label: "In review" },
  { value: "SETTLED", label: "Settled" },
  { value: "WITHDRAWALS", label: "Withdrawals" },
];

const SORT_OPTIONS: { value: FeedSort; label: string }[] = [
  { value: "recent", label: "Recently updated" },
  { value: "amount", label: "Amount" },
];

const PAGE_SIZE_OPTIONS = [8, 12, 20];

// ─── Status display config ────────────────────────────────────────────────────

const STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: "Pending payment",
  ESCROW: "Escrow",
  IN_REVIEW: "In review",
  SETTLED: "Settled",
  WITHDRAWALS: "Withdrawal",
};

const STATUS_CLASSES: Record<string, string> = {
  PENDING_PAYMENT: "border-violet-300/25 bg-violet-300/12 text-violet-700 dark:text-violet-100",
  ESCROW: "border-amber-300/30 bg-amber-300/14 text-amber-700 dark:text-amber-100",
  IN_REVIEW: "border-cyan-300/25 bg-cyan-300/12 text-cyan-700 dark:text-cyan-100",
  SETTLED: "border-emerald-300/25 bg-emerald-300/12 text-emerald-700 dark:text-emerald-100",
  WITHDRAWALS: "border-indigo-300/25 bg-indigo-300/12 text-indigo-700 dark:text-indigo-100",
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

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

// ─── Unified Feed Builder ─────────────────────────────────────────────────────

type FeedRecord = {
  id: string;
  title: string;
  amount: number;
  currency: string;
  date: string;
  status: Exclude<ActiveFilter, "ALL">;
  type: "HOLD" | "PAYMENT" | "WITHDRAWAL";
  offerId?: string;
  isInbound?: boolean;
  isRefund?: boolean;
  withdrawalStatus?: string;
  original: any;
};

function buildFeed(
  holds: HoldRecord[],
  payments: PaymentRecord[],
  withdrawals: WithdrawalRecord[],
  myId?: string
): FeedRecord[] {
  const feed: FeedRecord[] = [];

  for (const h of holds) {
    let feedStatus: Exclude<ActiveFilter, "ALL"> = "ESCROW";
    if (h.status !== "ACTIVE") {
      feedStatus = "SETTLED";
    } else if (
      h.offer?.status === "UNDER_REVIEW" ||
      h.offer?.status === "REVISION_REQUESTED" ||
      h.offer?.status === "DISPUTED"
    ) {
      feedStatus = "IN_REVIEW";
    } else if (h.offer?.status === "PAYMENT_PENDING") {
      feedStatus = "PENDING_PAYMENT";
    }

    feed.push({
      id: h.id,
      title: h.offer?.description ?? `Offer ${h.offerId.slice(0, 8)}`,
      amount: h.amount,
      currency: h.currency,
      date: h.heldAt,
      status: feedStatus,
      type: "HOLD",
      offerId: h.offerId,
      original: h,
    });
  }

  for (const p of payments) {
    const isInbound = p.toUserId === myId;
    const isRefund = p.type === "REFUND";
    feed.push({
      id: p.id,
      title: isRefund ? `Refund for Offer ${p.offerId.slice(0, 8)}` : `Payment for Offer ${p.offerId.slice(0, 8)}`,
      amount: isInbound ? p.netPayout : p.brandTotalCost,
      currency: "INR",
      date: p.createdAt,
      status: "SETTLED",
      type: "PAYMENT",
      offerId: p.offerId,
      isInbound,
      isRefund,
      original: p,
    });
  }

  for (const w of withdrawals) {
    feed.push({
      id: w.id,
      title: `Withdrawal to ••••${w.accountNumber.slice(-4)}`,
      amount: w.amount,
      currency: w.currency,
      date: w.createdAt,
      status: "WITHDRAWALS",
      type: "WITHDRAWAL",
      withdrawalStatus: w.status,
      original: w,
    });
  }

  return feed;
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
    <div className="h-full rounded-sm border border-slate-200/70 bg-white/82 p-3.5 shadow-[0_20px_60px_rgba(2,6,23,0.1)] backdrop-blur-xl dark:border-white/10 dark:bg-white/4 sm:p-4">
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

// ─── Main component ─────────────────────────────────────────────────────────────

interface WalletPanelProps {
  myId?: string;
}

export function WalletPanel({ myId }: WalletPanelProps) {
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("ALL");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useState<FeedSort>("recent");
  const [pageSize, setPageSize] = useState(8);
  const [pageIndex, setPageIndex] = useState(0);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const { data: wallet, isLoading, isError, refetch } = useGetMyWalletQuery();

  // Debounce search query
  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedQuery(query);
      setPageIndex(0);
    }, 300);
    return () => clearTimeout(id);
  }, [query]);

  const handleFilterChange = useCallback((v: ActiveFilter) => {
    setActiveFilter(v);
    setPageIndex(0);
  }, []);

  const handleSortChange = useCallback((v: FeedSort) => {
    setSort(v);
    setPageIndex(0);
  }, []);

  const activeHolds = wallet?.holds?.filter((h) => h.status === "ACTIVE") ?? [];
  
  const allFeed = useMemo(() => {
    if (!wallet) return [];
    return buildFeed(wallet.holds ?? [], wallet.recentPayments ?? [], wallet.recentWithdrawals ?? [], myId);
  }, [wallet, myId]);

  const filteredFeed = useMemo(() => {
    return allFeed.filter((item) => {
      if (activeFilter !== "ALL" && item.status !== activeFilter) return false;
      if (debouncedQuery) {
        const query = debouncedQuery.toLowerCase();
        const titleMatch = item.title ? String(item.title).toLowerCase().includes(query) : false;
        const txIdMatch = item.id ? String(item.id).toLowerCase().includes(query) : false;
        const offerIdMatch = item.offerId ? String(item.offerId).toLowerCase().includes(query) : false;
        return titleMatch || txIdMatch || offerIdMatch;
      }
      return true;
    });
  }, [allFeed, activeFilter, debouncedQuery]);

  const sortedFeed = useMemo(() => {
    return [...filteredFeed].sort((a, b) => {
      if (sort === "amount") {
        return b.amount - a.amount;
      }
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [filteredFeed, sort]);

  const loadedPageCount = Math.max(1, Math.ceil(sortedFeed.length / pageSize));
  const pageStart = pageIndex * pageSize;
  const paginatedFeed = sortedFeed.slice(pageStart, pageStart + pageSize);
  const canGoPrevious = pageIndex > 0;
  const canGoNext = pageIndex + 1 < loadedPageCount;

  // Counts for summary
  const summary = useMemo(() => {
    return allFeed.reduce(
      (acc, item) => {
        if (item.status === "ESCROW") acc.escrow++;
        if (item.status === "PENDING_PAYMENT") acc.pending++;
        if (item.status === "IN_REVIEW") acc.review++;
        if (item.status === "SETTLED") acc.settled++;
        return acc;
      },
      { escrow: 0, pending: 0, review: 0, settled: 0 }
    );
  }, [allFeed]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (isError || !wallet) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-sm border border-slate-200/70 p-8 text-center bg-white/80 dark:border-white/10 dark:bg-white/[0.04]">
        <p className="text-sm text-slate-500">Failed to load wallet data.</p>
        <button
          onClick={() => refetch()}
          className="text-xs text-cyan-600 hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  const primaryCurrency = wallet.currency || "INR";
  const activeFilterMeta = FILTERS.find((filter) => filter.value === activeFilter) ?? FILTERS[0];

  return (
    <>
      <WithdrawModal
        open={showWithdraw}
        onClose={() => setShowWithdraw(false)}
        availableBalance={wallet.balance}
        currency={wallet.currency}
      />
      <div className="flex flex-col gap-6">
        
        {/* ── Balance Card ── */}
        <div className="flex items-center justify-between rounded-sm border border-cyan-200/70 bg-gradient-to-r from-cyan-500/10 to-teal-500/10 p-6 shadow-sm dark:border-cyan-500/20 dark:from-cyan-500/5 dark:to-teal-500/5 backdrop-blur-xl">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-800 dark:text-cyan-400">
              Available Balance
            </p>
            <p className="mt-1 text-4xl font-extrabold text-slate-900 dark:text-white">
              {formatCurrency(wallet.balance, wallet.currency)}
            </p>
          </div>
          <Button
            size="lg"
            onClick={() => setShowWithdraw(true)}
            disabled={wallet.balance < 100}
            className="rounded-full shadow-md bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-600 text-white"
          >
            Withdraw Funds
          </Button>
        </div>

        {/* ── Summary metrics ── */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <WalletMetric
            label="In escrow"
            value={formatCurrency(wallet.heldAmount, primaryCurrency)}
            detail={`${summary.escrow} funded hold${summary.escrow !== 1 ? "s" : ""}`}
            icon={ShieldCheck}
          />
          <WalletMetric
            label="Pending payment"
            value={String(summary.pending)}
            detail="Awaiting brand payment"
            icon={TimerReset}
          />
          <WalletMetric
            label="In review"
            value={String(summary.review)}
            detail="Pending brand approval"
            icon={Clock3}
          />
          <WalletMetric
            label="Settled"
            value={String(summary.settled)}
            detail="Completed payouts"
            icon={CircleDollarSign}
          />
        </section>

        {/* ── Feed Section ── */}
        <div className="mt-2 min-w-0">
          <div className="relative z-50 rounded-sm border border-slate-200/70 bg-white/80 pb-5 shadow-[0_40px_120px_rgba(2,6,23,0.15)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
            <div className="px-4 py-4">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-400">
                    Transaction History
                  </p>
                  <h2 className="font-heading mt-1 text-xl font-semibold tracking-[-0.035em] text-slate-950 dark:text-white">
                    {activeFilterMeta.label}
                  </h2>
                </div>
                <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center xl:w-[44rem]">
                  <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search transactions..."
                      className="h-9 rounded-full border-slate-200/70 bg-white/90 pl-9 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                    />
                  </div>
                  <div className="relative sm:w-52">
                    <ArrowDownUp className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <select
                      value={sort}
                      onChange={(event) => handleSortChange(event.target.value as FeedSort)}
                      className="h-9 w-full appearance-none rounded-full border border-slate-200/70 bg-white/90 pl-9 pr-8 text-sm font-medium text-slate-700 outline-none transition focus:border-slate-300 focus:ring-2 focus:ring-slate-200/70 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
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
                        "size-9 rounded-full border border-slate-200/70 bg-white/84 text-slate-600 hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300",
                        activeFilter !== "ALL" &&
                          "border-cyan-300/40 bg-cyan-50 text-cyan-700 dark:border-cyan-300/20 dark:bg-cyan-300/10 dark:text-cyan-100"
                      )}
                      onClick={() => setFiltersOpen((open) => !open)}
                    >
                      <Filter className="size-4" />
                    </Button>

                    {filtersOpen && (
                      <div className="absolute right-0 top-11 z-[100] w-64 rounded-sm border border-slate-200/80 bg-white p-2.5 shadow-[0_24px_70px_rgba(2,6,23,0.16)] dark:border-white/10 dark:bg-slate-950">
                        <div className="mb-2 flex items-center justify-between gap-3 px-1">
                          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                            Filters
                          </p>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="size-7 rounded-full text-slate-500"
                            onClick={() => setFiltersOpen(false)}
                          >
                            <X className="size-3.5" />
                          </Button>
                        </div>
                        <div className="space-y-1.5">
                          {FILTERS.map((filter) => (
                            <button
                              key={filter.value}
                              type="button"
                              onClick={() => handleFilterChange(filter.value)}
                              className={cn(
                                "flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition",
                                activeFilter === filter.value
                                  ? "bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-100"
                                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                              )}
                            >
                              {filter.label}
                              {activeFilter === filter.value && <CheckCircle2 className="size-4 text-cyan-600 dark:text-cyan-400" />}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200/70 dark:border-white/10">
              {paginatedFeed.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No transactions found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left">
                    <thead className="bg-slate-50/90 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:bg-white/[0.04] dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3">Transaction</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Amount</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                      {paginatedFeed.map((record) => {
                        const statusClass = STATUS_CLASSES[record.status] || STATUS_CLASSES["SETTLED"];
                        const statusLabel = STATUS_LABELS[record.status] || record.status;
                        
                        let Icon = ShieldCheck;
                        let iconClass = "bg-amber-100 text-amber-700 dark:bg-amber-300/10 dark:text-amber-100";
                        if (record.type === "PAYMENT") {
                          Icon = record.isRefund ? RefreshCw : (record.isInbound ? ArrowDownLeft : ArrowUpRight);
                          iconClass = record.isRefund 
                            ? "bg-blue-100 text-blue-700 dark:bg-blue-900/20" 
                            : (record.isInbound ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20" : "bg-slate-100 text-slate-700");
                        } else if (record.type === "WITHDRAWAL") {
                          Icon = ArrowUp;
                          iconClass = "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/20";
                        }

                        return (
                          <tr key={record.id} className="align-middle transition hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                            <td className="max-w-[19rem] px-4 py-3">
                              <div className="flex min-w-0 items-start gap-2.5">
                                <span className={cn("mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md", iconClass)}>
                                  <Icon className="size-4" />
                                </span>
                                <div className="min-w-0">
                                  <p className="line-clamp-1 text-sm font-semibold text-slate-950 dark:text-white">
                                    {record.title}
                                  </p>
                                  <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                                    {record.type === "WITHDRAWAL" && record.withdrawalStatus 
                                      ? `Withdrawal Status: ${record.withdrawalStatus}` 
                                      : record.type}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]", statusClass)}>
                                {statusLabel}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right text-sm font-semibold text-slate-950 dark:text-white">
                              {record.type === "WITHDRAWAL" || (record.type === "PAYMENT" && !record.isInbound && !record.isRefund) ? "-" : "+"}
                              {formatCurrency(record.amount, record.currency)}
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-slate-900 dark:text-white">
                              <span className="inline-flex items-center gap-1.5">
                                <CalendarClock className="size-4 text-slate-500 dark:text-slate-400" />
                                {formatDate(record.date)}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              {record.offerId ? (
                                <Button size="sm" asChild className="h-8 rounded-full px-3 text-xs bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100">
                                  <Link href={`/offers/${record.offerId}`}>
                                    Open offer
                                    <ArrowUpRight className="size-3.5" />
                                  </Link>
                                </Button>
                              ) : (
                                <span className="text-xs text-slate-400">-</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {loadedPageCount > 1 && (
              <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-200/70 px-4 py-3 dark:border-white/10 sm:flex-row">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Showing <span className="font-medium text-slate-900 dark:text-white">{pageStart + 1}</span> to{" "}
                  <span className="font-medium text-slate-900 dark:text-white">
                    {Math.min(pageStart + pageSize, sortedFeed.length)}
                  </span>{" "}
                  of <span className="font-medium text-slate-900 dark:text-white">{sortedFeed.length}</span> results
                </div>
                <Pagination className="mx-0 w-auto">
                  <PaginationContent>
                    <PaginationItem>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1 pl-2.5 text-xs"
                        onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                        disabled={!canGoPrevious}
                      >
                        <PaginationPrevious className="size-3.5" />
                        Previous
                      </Button>
                    </PaginationItem>
                    <PaginationItem>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1 pr-2.5 text-xs"
                        onClick={() => setPageIndex((p) => Math.min(loadedPageCount - 1, p + 1))}
                        disabled={!canGoNext}
                      >
                        Next
                        <PaginationNext className="size-3.5" />
                      </Button>
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
