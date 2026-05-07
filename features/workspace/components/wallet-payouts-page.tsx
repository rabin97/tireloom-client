"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  BadgeDollarSign,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Download,
  Filter,
  Landmark,
  ReceiptText,
  Search,
  ShieldCheck,
  TimerReset,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PayoutStatus =
  | "READY"
  | "HELD_IN_ESCROW"
  | "AWAITING_REVIEW"
  | "SCHEDULED"
  | "PAID";
type PayoutFilter = PayoutStatus | "ALL";
type PayoutDirection = "OUTBOUND" | "INBOUND" | "HOLD";

type PayoutRecord = {
  id: string;
  title: string;
  brand: string;
  creator: string;
  status: PayoutStatus;
  direction: PayoutDirection;
  dealValue: string;
  brandTotalCost: string;
  platformFee: string;
  creatorFee: string;
  netPayout: string;
  payoutMethod: string;
  dueDate: string;
  lastUpdate: string;
  nextAction: string;
  note: string;
};

const payoutFilters: { value: PayoutFilter; label: string }[] = [
  { value: "ALL", label: "All payouts" },
  { value: "READY", label: "Ready" },
  { value: "HELD_IN_ESCROW", label: "Escrow" },
  { value: "AWAITING_REVIEW", label: "In review" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "PAID", label: "Paid" },
];

const payoutRecords: PayoutRecord[] = [
  {
    id: "payout-glowlab-anya",
    title: "GlowLab serum launch",
    brand: "GlowLab",
    creator: "Anya Rao",
    status: "HELD_IN_ESCROW",
    direction: "HOLD",
    dealValue: "$2,200",
    brandTotalCost: "$2,310",
    platformFee: "$110",
    creatorFee: "$220",
    netPayout: "$1,980",
    payoutMethod: "Bank transfer",
    dueDate: "May 16",
    lastUpdate: "Today",
    nextAction: "Wait for creator draft upload",
    note: "Funds are secured. Release after brand approval or review window expiry.",
  },
  {
    id: "payout-luma-zara",
    title: "Luma linen try-on",
    brand: "Luma Linen",
    creator: "Zara Benali",
    status: "READY",
    direction: "OUTBOUND",
    dealValue: "$1,800",
    brandTotalCost: "$1,890",
    platformFee: "$90",
    creatorFee: "$180",
    netPayout: "$1,620",
    payoutMethod: "Wise",
    dueDate: "May 10",
    lastUpdate: "Today",
    nextAction: "Release creator payout",
    note: "Brand approved final assets. Creator net payout is ready for release.",
  },
  {
    id: "payout-northline-maya",
    title: "Northline carry-on test",
    brand: "Northline",
    creator: "Maya Stone",
    status: "SCHEDULED",
    direction: "INBOUND",
    dealValue: "$3,000",
    brandTotalCost: "$3,150",
    platformFee: "$150",
    creatorFee: "$300",
    netPayout: "$2,700",
    payoutMethod: "Razorpay",
    dueDate: "May 22",
    lastUpdate: "Yesterday",
    nextAction: "Collect scheduled brand payment",
    note: "Brand has payment scheduled. Work should start only after escrow funding.",
  },
  {
    id: "payout-ledgerly-isha",
    title: "Ledgerly founder workflow",
    brand: "Ledgerly",
    creator: "Isha Menon",
    status: "AWAITING_REVIEW",
    direction: "HOLD",
    dealValue: "$1,500",
    brandTotalCost: "$1,575",
    platformFee: "$75",
    creatorFee: "$150",
    netPayout: "$1,350",
    payoutMethod: "Bank transfer",
    dueDate: "May 29",
    lastUpdate: "Today",
    nextAction: "Confirm deliverables before release",
    note: "Carousel draft is uploaded. Funds stay held until brand review completes.",
  },
  {
    id: "payout-fieldwork-noah",
    title: "Fieldwork pantry test",
    brand: "Fieldwork Pantry",
    creator: "Noah Brooks",
    status: "HELD_IN_ESCROW",
    direction: "HOLD",
    dealValue: "$1,100",
    brandTotalCost: "$1,155",
    platformFee: "$55",
    creatorFee: "$110",
    netPayout: "$990",
    payoutMethod: "Stripe",
    dueDate: "May 12",
    lastUpdate: "May 5",
    nextAction: "Resolve product delay before release",
    note: "Escrow is funded, but product delivery delay makes payout timing risky.",
  },
  {
    id: "payout-kite-leo",
    title: "KiteFlow desk setup recap",
    brand: "KiteFlow",
    creator: "Leo Kim",
    status: "PAID",
    direction: "OUTBOUND",
    dealValue: "$3,600",
    brandTotalCost: "$3,780",
    platformFee: "$180",
    creatorFee: "$360",
    netPayout: "$3,240",
    payoutMethod: "Wise",
    dueDate: "Apr 30",
    lastUpdate: "Apr 30",
    nextAction: "Archive payout receipt",
    note: "Creator payout released and receipt stored for workspace reporting.",
  },
];

const statusLabels: Record<PayoutStatus, string> = {
  READY: "Ready",
  HELD_IN_ESCROW: "Escrow",
  AWAITING_REVIEW: "In review",
  SCHEDULED: "Scheduled",
  PAID: "Paid",
};

const statusClasses: Record<PayoutStatus, string> = {
  READY:
    "border-emerald-300/25 bg-emerald-300/10 text-emerald-700 dark:text-emerald-100",
  HELD_IN_ESCROW:
    "border-amber-300/30 bg-amber-300/14 text-amber-700 dark:text-amber-100",
  AWAITING_REVIEW:
    "border-cyan-300/25 bg-cyan-300/12 text-cyan-700 dark:text-cyan-100",
  SCHEDULED:
    "border-violet-300/25 bg-violet-300/12 text-violet-700 dark:text-violet-100",
  PAID:
    "border-slate-300/60 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300",
};

const directionMeta: Record<
  PayoutDirection,
  { label: string; icon: typeof ArrowUpRight; className: string }
> = {
  OUTBOUND: {
    label: "Creator payout",
    icon: ArrowUpRight,
    className:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-300/10 dark:text-emerald-100",
  },
  INBOUND: {
    label: "Brand payment",
    icon: ArrowDownLeft,
    className:
      "bg-cyan-100 text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-100",
  },
  HOLD: {
    label: "Escrow hold",
    icon: ShieldCheck,
    className:
      "bg-amber-100 text-amber-700 dark:bg-amber-300/10 dark:text-amber-100",
  },
};

function matchesPayout(record: PayoutRecord, filter: PayoutFilter, query: string) {
  if (filter !== "ALL" && record.status !== filter) {
    return false;
  }

  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return true;
  }

  return [
    record.title,
    record.brand,
    record.creator,
    record.status,
    record.payoutMethod,
    record.nextAction,
    record.note,
  ].some((value) => value.toLowerCase().includes(normalizedQuery));
}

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
    <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center justify-between gap-3">
        <span className="flex size-9 items-center justify-center rounded-md bg-slate-100 text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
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

function PayoutRecordCard({ record }: { record: PayoutRecord }) {
  const direction = directionMeta[record.direction];
  const DirectionIcon = direction.icon;

  return (
    <article className="rounded-[1.2rem] border border-slate-200/70 bg-white/86 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex size-8 items-center justify-center rounded-md",
                direction.className,
              )}
            >
              <DirectionIcon className="size-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
                {record.title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {record.brand} | {record.creator} | {direction.label}
              </p>
            </div>
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
                statusClasses[record.status],
              )}
            >
              {statusLabels[record.status]}
            </span>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {record.dealValue}
              </span>
              Deal value
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {record.brandTotalCost}
              </span>
              Brand total
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {record.platformFee}
              </span>
              Brand fee
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {record.creatorFee}
              </span>
              Creator fee
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {record.netPayout}
              </span>
              Net payout
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {record.note}
          </p>
        </div>

        <aside className="w-full rounded-[1rem] border border-slate-200/70 bg-slate-50/78 p-3 dark:border-white/10 dark:bg-white/[0.03] xl:w-72">
          <div className="grid gap-3">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Due date
              </p>
              <p className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-slate-950 dark:text-white">
                <CalendarClock className="size-4" />
                {record.dueDate}
              </p>
            </div>
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Method
              </p>
              <p className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-slate-950 dark:text-white">
                <Landmark className="size-4" />
                {record.payoutMethod}
              </p>
            </div>
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Next action
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                {record.nextAction}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/70 bg-white/70 px-3 py-2 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
              Updated {record.lastUpdate}
            </div>
          </div>
          <Button
            size="sm"
            className="mt-4 h-8 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            Open payout
            <ArrowUpRight className="size-3.5" />
          </Button>
        </aside>
      </div>
    </article>
  );
}

export function WalletPayoutsPage() {
  const [activeFilter, setActiveFilter] = useState<PayoutFilter>("ALL");
  const [query, setQuery] = useState("");

  const visiblePayouts = useMemo(
    () =>
      payoutRecords.filter((record) =>
        matchesPayout(record, activeFilter, query),
      ),
    [activeFilter, query],
  );

  const heldCount = payoutRecords.filter(
    (record) => record.status === "HELD_IN_ESCROW",
  ).length;
  const readyCount = payoutRecords.filter((record) => record.status === "READY").length;
  const reviewCount = payoutRecords.filter(
    (record) => record.status === "AWAITING_REVIEW",
  ).length;

  return (
    <section className="flex min-h-0 flex-1 overflow-auto pb-8 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="relative w-full pb-8">
        <section className="rounded-[1.4rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/18 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-50">
                <Wallet className="size-3.5" />
                Wallet & payouts
              </div>
              <h1 className="font-heading mt-4 text-3xl font-semibold tracking-[-0.045em] text-slate-950 dark:text-white sm:text-4xl">
                Track escrow, fees, and release timing.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                See brand total cost, creator net payout, platform fees, escrow
                holds, and payout actions before any money moves.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="ghost"
                className="h-9 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
              >
                <Download className="size-4" />
                Export CSV
              </Button>
              <Button className="h-9 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100">
                <BadgeDollarSign className="size-4" />
                Release payout
              </Button>
            </div>
          </div>
        </section>

        <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <WalletMetric
            label="Escrow"
            value="$5.5k"
            detail={`${heldCount} funded holds`}
            icon={ShieldCheck}
          />
          <WalletMetric
            label="Ready"
            value={`${readyCount}`}
            detail="Payouts ready to release"
            icon={CheckCircle2}
          />
          <WalletMetric
            label="Review"
            value={`${reviewCount}`}
            detail="Awaiting brand approval"
            icon={TimerReset}
          />
          <WalletMetric
            label="Fees"
            value="$660"
            detail="Platform fees in this view"
            icon={CircleDollarSign}
          />
        </section>

        <div className="mt-4 grid gap-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
          <aside className="rounded-[1rem] border border-slate-200/70 bg-white/80 p-2.5 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] lg:sticky lg:top-20">
            <div className="mb-2 flex items-center justify-between gap-3 px-1">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                  Views
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                  {visiblePayouts.length} payouts
                </p>
              </div>
              <span className="flex size-8 items-center justify-center rounded-md border border-cyan-200/70 bg-cyan-50 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/10 dark:text-cyan-100">
                <Filter className="size-4" />
              </span>
            </div>
            <div className="space-y-1.5">
              {payoutFilters.map((filter) => {
                const active = activeFilter === filter.value;
                return (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() => setActiveFilter(filter.value)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs transition",
                      active
                        ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50"
                        : "border-transparent text-slate-600 hover:border-slate-200/70 hover:bg-white/70 hover:text-slate-950 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.06] dark:hover:text-white",
                    )}
                  >
                    <span className="font-semibold">{filter.label}</span>
                    <span className="rounded-full bg-white/80 px-2 py-0.5 text-[0.65rem] text-slate-500 dark:bg-white/[0.08] dark:text-slate-300">
                      {
                        payoutRecords.filter((record) =>
                          filter.value === "ALL"
                            ? true
                            : record.status === filter.value,
                        ).length
                      }
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          <section className="min-w-0 space-y-4">
            <div className="rounded-[1rem] border border-slate-200/70 bg-white/75 px-3.5 py-3 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    Payout feed
                  </p>
                  <h2 className="font-heading mt-1 text-xl font-semibold tracking-[-0.035em] text-slate-950 dark:text-white">
                    Money movement queue
                  </h2>
                  <p className="mt-1 line-clamp-1 max-w-xl text-xs leading-5 text-slate-600 dark:text-slate-300">
                    Dummy payout records for the future wallet and escrow API.
                  </p>
                </div>
                <div className="relative w-full xl:w-80">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search payouts"
                    className="h-9 rounded-full border-slate-200/70 bg-white/90 pl-9 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {visiblePayouts.length ? (
                visiblePayouts.map((record) => (
                  <PayoutRecordCard key={record.id} record={record} />
                ))
              ) : (
                <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/80 p-8 text-center shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
                  <Clock3 className="mx-auto size-6 text-cyan-700 dark:text-cyan-100" />
                  <h2 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    No payouts match.
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
                    Try another status or search term.
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-[1rem] border border-slate-200/70 bg-white/75 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">
                    Payout clarity
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                    Cards show brand total cost, brand fee, creator fee, and creator net payout before release.
                  </p>
                </div>
                <Button
                  variant="ghost"
                  className="h-9 rounded-full border border-emerald-300/25 bg-emerald-300/10 px-3 text-xs text-emerald-700 hover:bg-emerald-300/14 dark:text-emerald-100"
                >
                  <ReceiptText className="size-4" />
                  Ledger ready
                </Button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
