"use client";

import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  FileSignature,
  Filter,
  ReceiptText,
  Search,
  ShieldCheck,
  Sparkles,
  TimerReset,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type ContractStatus =
  | "ACTIVE"
  | "DRAFTING"
  | "AWAITING_PAYMENT"
  | "IN_REVIEW"
  | "COMPLETED";
type ContractFilter = ContractStatus | "ALL";
type ContractRisk = "Low" | "Medium" | "High";

type WorkspaceContract = {
  id: string;
  title: string;
  brand: string;
  creator: string;
  status: ContractStatus;
  risk: ContractRisk;
  amount: string;
  brandTotalCost: string;
  netPayout: string;
  dueDate: string;
  lastUpdate: string;
  deliverables: string[];
  nextAction: string;
  paymentState: string;
  milestone: string;
};

const contractFilters: { value: ContractFilter; label: string }[] = [
  { value: "ALL", label: "All contracts" },
  { value: "ACTIVE", label: "Active" },
  { value: "DRAFTING", label: "Drafting" },
  { value: "AWAITING_PAYMENT", label: "Awaiting payment" },
  { value: "IN_REVIEW", label: "In review" },
  { value: "COMPLETED", label: "Completed" },
];

const contracts: WorkspaceContract[] = [
  {
    id: "contract-glowlab-anya",
    title: "GlowLab serum launch",
    brand: "GlowLab",
    creator: "Anya Rao",
    status: "ACTIVE",
    risk: "Low",
    amount: "$2,200",
    brandTotalCost: "$2,310",
    netPayout: "$1,980",
    dueDate: "May 16",
    lastUpdate: "Today",
    deliverables: ["2 reels", "3 stories", "Raw usage"],
    nextAction: "Creator uploads first reel draft",
    paymentState: "Escrow funded",
    milestone: "Draft due in 4 days",
  },
  {
    id: "contract-northline-maya",
    title: "Northline carry-on test",
    brand: "Northline",
    creator: "Maya Stone",
    status: "AWAITING_PAYMENT",
    risk: "Medium",
    amount: "$3,000",
    brandTotalCost: "$3,150",
    netPayout: "$2,700",
    dueDate: "May 22",
    lastUpdate: "Yesterday",
    deliverables: ["1 TikTok", "1 voiceover cut", "Whitelisted edit"],
    nextAction: "Brand funds escrow before work starts",
    paymentState: "Payment pending",
    milestone: "Waiting on brand",
  },
  {
    id: "contract-ledgerly-isha",
    title: "Ledgerly founder workflow",
    brand: "Ledgerly",
    creator: "Isha Menon",
    status: "DRAFTING",
    risk: "Low",
    amount: "$1,500",
    brandTotalCost: "$1,575",
    netPayout: "$1,350",
    dueDate: "May 29",
    lastUpdate: "Today",
    deliverables: ["LinkedIn post", "Carousel", "Founder interview"],
    nextAction: "Confirm interview talking points",
    paymentState: "Not funded",
    milestone: "Terms being drafted",
  },
  {
    id: "contract-luma-zara",
    title: "Luma linen try-on",
    brand: "Luma Linen",
    creator: "Zara Benali",
    status: "IN_REVIEW",
    risk: "Low",
    amount: "$1,800",
    brandTotalCost: "$1,890",
    netPayout: "$1,620",
    dueDate: "May 10",
    lastUpdate: "Today",
    deliverables: ["1 reel", "1 carousel", "Story link"],
    nextAction: "Brand approves final carousel",
    paymentState: "Escrow funded",
    milestone: "Review window open",
  },
  {
    id: "contract-fieldwork-noah",
    title: "Fieldwork pantry test",
    brand: "Fieldwork Pantry",
    creator: "Noah Brooks",
    status: "ACTIVE",
    risk: "High",
    amount: "$1,100",
    brandTotalCost: "$1,155",
    netPayout: "$990",
    dueDate: "May 12",
    lastUpdate: "May 5",
    deliverables: ["Recipe video", "Usage edits"],
    nextAction: "Recover delayed product delivery",
    paymentState: "Escrow funded",
    milestone: "Product delay risk",
  },
  {
    id: "contract-archive-kite",
    title: "KiteFlow desk setup recap",
    brand: "KiteFlow",
    creator: "Leo Kim",
    status: "COMPLETED",
    risk: "Low",
    amount: "$3,600",
    brandTotalCost: "$3,780",
    netPayout: "$3,240",
    dueDate: "Apr 28",
    lastUpdate: "Apr 30",
    deliverables: ["YouTube short", "Review clip", "Raw footage"],
    nextAction: "Archive performance notes",
    paymentState: "Released",
    milestone: "Complete",
  },
];

const statusLabels: Record<ContractStatus, string> = {
  ACTIVE: "Active",
  DRAFTING: "Drafting",
  AWAITING_PAYMENT: "Awaiting payment",
  IN_REVIEW: "In review",
  COMPLETED: "Completed",
};

const statusClasses: Record<ContractStatus, string> = {
  ACTIVE:
    "border-cyan-300/25 bg-cyan-300/12 text-cyan-700 dark:text-cyan-100",
  DRAFTING:
    "border-violet-300/25 bg-violet-300/12 text-violet-700 dark:text-violet-100",
  AWAITING_PAYMENT:
    "border-amber-300/30 bg-amber-300/14 text-amber-700 dark:text-amber-100",
  IN_REVIEW:
    "border-emerald-300/25 bg-emerald-300/10 text-emerald-700 dark:text-emerald-100",
  COMPLETED:
    "border-slate-300/60 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300",
};

const riskClasses: Record<ContractRisk, string> = {
  Low: "text-emerald-700 dark:text-emerald-100",
  Medium: "text-amber-700 dark:text-amber-100",
  High: "text-rose-700 dark:text-rose-100",
};

function matchesContract(
  contract: WorkspaceContract,
  filter: ContractFilter,
  query: string,
) {
  if (filter !== "ALL" && contract.status !== filter) {
    return false;
  }

  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return true;
  }

  return [
    contract.title,
    contract.brand,
    contract.creator,
    contract.nextAction,
    contract.paymentState,
    ...contract.deliverables,
  ].some((value) => value.toLowerCase().includes(normalizedQuery));
}

function ContractMetric({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof FileSignature;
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

function ContractCard({ contract }: { contract: WorkspaceContract }) {
  return (
    <article className="rounded-[1.2rem] border border-slate-200/70 bg-white/86 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
              {contract.title}
            </h3>
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
                statusClasses[contract.status],
              )}
            >
              {statusLabels[contract.status]}
            </span>
            <span
              className={cn(
                "rounded-full border border-slate-200/70 bg-slate-50 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] dark:border-white/10 dark:bg-white/[0.05]",
                riskClasses[contract.risk],
              )}
            >
              {contract.risk} risk
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {contract.brand} | {contract.creator} | updated {contract.lastUpdate}
          </p>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {contract.amount}
              </span>
              Deal value
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {contract.brandTotalCost}
              </span>
              Brand total cost
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {contract.netPayout}
              </span>
              Creator net payout
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {contract.deliverables.map((deliverable) => (
              <span
                key={deliverable}
                className="rounded-full border border-slate-200/70 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300"
              >
                {deliverable}
              </span>
            ))}
          </div>
        </div>

        <aside className="w-full rounded-[1rem] border border-slate-200/70 bg-slate-50/78 p-3 dark:border-white/10 dark:bg-white/[0.03] xl:w-72">
          <div className="grid gap-3">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Due date
              </p>
              <p className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-slate-950 dark:text-white">
                <CalendarClock className="size-4" />
                {contract.dueDate}
              </p>
            </div>
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Payment
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                {contract.paymentState}
              </p>
            </div>
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Next action
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                {contract.nextAction}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/70 bg-white/70 px-3 py-2 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
              {contract.milestone}
            </div>
          </div>
          <Button
            size="sm"
            className="mt-4 h-8 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            Open contract
            <ArrowUpRight className="size-3.5" />
          </Button>
        </aside>
      </div>
    </article>
  );
}

export function ContractsPage() {
  const [activeFilter, setActiveFilter] = useState<ContractFilter>("ALL");
  const [query, setQuery] = useState("");

  const visibleContracts = useMemo(
    () =>
      contracts.filter((contract) =>
        matchesContract(contract, activeFilter, query),
      ),
    [activeFilter, query],
  );

  const activeCount = contracts.filter((contract) => contract.status === "ACTIVE").length;
  const paymentPending = contracts.filter(
    (contract) => contract.status === "AWAITING_PAYMENT",
  ).length;
  const reviewCount = contracts.filter((contract) => contract.status === "IN_REVIEW").length;

  return (
    <section className="flex min-h-0 flex-1 overflow-auto pb-8 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="relative w-full pb-8">
        <section className="rounded-[1.4rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/18 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-50">
                <FileSignature className="size-3.5" />
                Contracts
              </div>
              <h1 className="font-heading mt-4 text-3xl font-semibold tracking-[-0.045em] text-slate-950 dark:text-white sm:text-4xl">
                Keep every deal moving from draft to payout.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                Review contract status, payment state, due dates, deliverables,
                brand total cost, and creator net payout in one operational view.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="ghost"
                className="h-9 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
              >
                <ReceiptText className="size-4" />
                Export ledger
              </Button>
              <Button className="h-9 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100">
                <Sparkles className="size-4" />
                New contract
              </Button>
            </div>
          </div>
        </section>

        <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <ContractMetric
            label="Contracts"
            value={`${contracts.length}`}
            detail={`${activeCount} active deals`}
            icon={FileSignature}
          />
          <ContractMetric
            label="Payment"
            value={`${paymentPending}`}
            detail="Awaiting brand funding"
            icon={CircleDollarSign}
          />
          <ContractMetric
            label="Review"
            value={`${reviewCount}`}
            detail="Brand approval windows"
            icon={ShieldCheck}
          />
          <ContractMetric
            label="Due soon"
            value="2"
            detail="Need attention this week"
            icon={TimerReset}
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
                  {visibleContracts.length} contracts
                </p>
              </div>
              <span className="flex size-8 items-center justify-center rounded-md border border-cyan-200/70 bg-cyan-50 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/10 dark:text-cyan-100">
                <Filter className="size-4" />
              </span>
            </div>
            <div className="space-y-1.5">
              {contractFilters.map((filter) => {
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
                        contracts.filter((contract) =>
                          filter.value === "ALL"
                            ? true
                            : contract.status === filter.value,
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
                    Contract feed
                  </p>
                  <h2 className="font-heading mt-1 text-xl font-semibold tracking-[-0.035em] text-slate-950 dark:text-white">
                    Deal operations
                  </h2>
                  <p className="mt-1 line-clamp-1 max-w-xl text-xs leading-5 text-slate-600 dark:text-slate-300">
                    Dummy lifecycle records for the future contracts API.
                  </p>
                </div>
                <div className="relative w-full xl:w-80">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search contracts"
                    className="h-9 rounded-full border-slate-200/70 bg-white/90 pl-9 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {visibleContracts.length ? (
                visibleContracts.map((contract) => (
                  <ContractCard key={contract.id} contract={contract} />
                ))
              ) : (
                <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/80 p-8 text-center shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
                  <Clock3 className="mx-auto size-6 text-cyan-700 dark:text-cyan-100" />
                  <h2 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    No contracts match.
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
                    Fee clarity check
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                    Every contract card shows brand total cost and creator net payout before checkout.
                  </p>
                </div>
                <Button
                  variant="ghost"
                  className="h-9 rounded-full border border-emerald-300/25 bg-emerald-300/10 px-3 text-xs text-emerald-700 hover:bg-emerald-300/14 dark:text-emerald-100"
                >
                  <CheckCircle2 className="size-4" />
                  Fees visible
                </Button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
