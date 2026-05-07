"use client";

import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  Filter,
  Mail,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type BrandRecordStatus = "ACTIVE" | "WARM" | "AT_RISK" | "PAUSED";
type BrandRecordFilter = BrandRecordStatus | "ALL";

type BrandRecord = {
  id: string;
  name: string;
  handle: string;
  category: string;
  market: string;
  status: BrandRecordStatus;
  owner: string;
  contactEmail: string;
  activeCampaigns: number;
  activeCreators: number;
  lifetimeSpend: string;
  trustScore: number;
  renewalWindow: string;
  nextAction: string;
  note: string;
  tags: string[];
};

const brandFilters: { value: BrandRecordFilter; label: string }[] = [
  { value: "ALL", label: "All brands" },
  { value: "ACTIVE", label: "Active" },
  { value: "WARM", label: "Warm" },
  { value: "AT_RISK", label: "At risk" },
  { value: "PAUSED", label: "Paused" },
];

const brandRecords: BrandRecord[] = [
  {
    id: "brand-glowlab",
    name: "GlowLab",
    handle: "glowlab",
    category: "Beauty",
    market: "India",
    status: "ACTIVE",
    owner: "Priya Shah",
    contactEmail: "partnerships@glowlab.co",
    activeCampaigns: 3,
    activeCreators: 18,
    lifetimeSpend: "$74k",
    trustScore: 92,
    renewalWindow: "Renews Jun 18",
    nextAction: "Approve shortlist for serum launch",
    note: "High-fit beauty brand with recurring product drops and fast creator approvals.",
    tags: ["Skincare", "Fast approvals", "Premium"],
  },
  {
    id: "brand-northline",
    name: "Northline",
    handle: "northline",
    category: "Travel gear",
    market: "US and Canada",
    status: "ACTIVE",
    owner: "Maya Chen",
    contactEmail: "creators@northline.com",
    activeCampaigns: 2,
    activeCreators: 11,
    lifetimeSpend: "$58k",
    trustScore: 88,
    renewalWindow: "Renews Jul 04",
    nextAction: "Confirm creator usage rights",
    note: "Strong creative standards. Needs clear proof points before increasing campaign volume.",
    tags: ["Travel", "UGC", "Usage rights"],
  },
  {
    id: "brand-ledgerly",
    name: "Ledgerly",
    handle: "ledgerly",
    category: "SaaS",
    market: "Global",
    status: "WARM",
    owner: "Arjun Mehta",
    contactEmail: "growth@ledgerly.com",
    activeCampaigns: 1,
    activeCreators: 5,
    lifetimeSpend: "$21k",
    trustScore: 81,
    renewalWindow: "Review May 28",
    nextAction: "Send B2B creator package",
    note: "Wants education creators and founders, not broad lifestyle reach.",
    tags: ["Finance", "LinkedIn", "B2B"],
  },
  {
    id: "brand-fieldwork",
    name: "Fieldwork Pantry",
    handle: "fieldwork",
    category: "Food",
    market: "Canada",
    status: "AT_RISK",
    owner: "Noah Grant",
    contactEmail: "brand@fieldworkpantry.ca",
    activeCampaigns: 1,
    activeCreators: 3,
    lifetimeSpend: "$17k",
    trustScore: 69,
    renewalWindow: "Review May 12",
    nextAction: "Recover delayed feedback loop",
    note: "Creator feedback is slow. Keep next campaign small until response time improves.",
    tags: ["Food", "Feedback slow", "Needs care"],
  },
  {
    id: "brand-luma",
    name: "Luma Linen",
    handle: "lumalinen",
    category: "Fashion",
    market: "UK",
    status: "PAUSED",
    owner: "Ellis Brown",
    contactEmail: "studio@lumalinen.co",
    activeCampaigns: 0,
    activeCreators: 0,
    lifetimeSpend: "$33k",
    trustScore: 84,
    renewalWindow: "Paused until Q3",
    nextAction: "Wait for autumn collection brief",
    note: "Great brand fit, currently between seasonal drops.",
    tags: ["Fashion", "Seasonal", "Editorial"],
  },
];

const statusLabels: Record<BrandRecordStatus, string> = {
  ACTIVE: "Active",
  WARM: "Warm",
  AT_RISK: "At risk",
  PAUSED: "Paused",
};

const statusClasses: Record<BrandRecordStatus, string> = {
  ACTIVE:
    "border-emerald-300/25 bg-emerald-300/10 text-emerald-700 dark:text-emerald-100",
  WARM:
    "border-cyan-300/25 bg-cyan-300/12 text-cyan-700 dark:text-cyan-100",
  AT_RISK:
    "border-rose-300/25 bg-rose-300/12 text-rose-700 dark:text-rose-100",
  PAUSED:
    "border-slate-300/60 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300",
};

function getInitials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function matchesBrand(record: BrandRecord, filter: BrandRecordFilter, query: string) {
  if (filter !== "ALL" && record.status !== filter) {
    return false;
  }

  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return true;
  }

  return [
    record.name,
    record.handle,
    record.category,
    record.market,
    record.owner,
    record.note,
    ...record.tags,
  ].some((value) => value.toLowerCase().includes(normalizedQuery));
}

function BrandMetric({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof Building2;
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

function TrustBar({ value }: { value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600 dark:text-slate-300">
          Trust score
        </span>
        <span className="font-semibold text-slate-950 dark:text-white">
          {value}%
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
        <div
          className="h-full rounded-full bg-emerald-500 dark:bg-emerald-300"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function BrandRecordCard({ record }: { record: BrandRecord }) {
  return (
    <article className="rounded-[1.2rem] border border-slate-200/70 bg-white/86 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex gap-3">
            <Avatar className="size-12 border border-slate-200/70 bg-white text-slate-950 dark:border-white/10 dark:bg-white/[0.08] dark:text-white">
              <AvatarFallback className="bg-cyan-50 text-sm font-semibold text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-100">
                {getInitials(record.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                  {record.name}
                </h3>
                <span
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
                    statusClasses[record.status],
                  )}
                >
                  {statusLabels[record.status]}
                </span>
                {record.trustScore >= 85 ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/25 bg-emerald-300/10 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-100">
                    <BadgeCheck className="size-3" />
                    Trusted
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                @{record.handle} | {record.category} | {record.market}
              </p>
              <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-600 dark:text-slate-300">
                {record.note}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {record.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200/70 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {record.activeCampaigns}
              </span>
              Campaigns
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {record.activeCreators}
              </span>
              Creators
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {record.lifetimeSpend}
              </span>
              Spend
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {record.renewalWindow}
              </span>
              Window
            </div>
          </div>
        </div>

        <aside className="w-full rounded-[1rem] border border-slate-200/70 bg-slate-50/78 p-3 dark:border-white/10 dark:bg-white/[0.03] xl:w-72">
          <TrustBar value={record.trustScore} />
          <div className="mt-4 space-y-3">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Owner
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                {record.owner}
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
                <Mail className="size-3.5" />
                {record.contactEmail}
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
          </div>
          <Button
            size="sm"
            className="mt-4 h-8 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            Open record
            <ArrowUpRight className="size-3.5" />
          </Button>
        </aside>
      </div>
    </article>
  );
}

export function BrandRecordsPage() {
  const [activeFilter, setActiveFilter] = useState<BrandRecordFilter>("ALL");
  const [query, setQuery] = useState("");

  const visibleRecords = useMemo(
    () =>
      brandRecords.filter((record) =>
        matchesBrand(record, activeFilter, query),
      ),
    [activeFilter, query],
  );

  const activeBrands = brandRecords.filter((record) => record.status === "ACTIVE").length;
  const totalCreators = brandRecords.reduce(
    (sum, record) => sum + record.activeCreators,
    0,
  );
  const avgTrust = Math.round(
    brandRecords.reduce((sum, record) => sum + record.trustScore, 0) /
      brandRecords.length,
  );

  return (
    <section className="flex min-h-0 flex-1 overflow-auto pb-8 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="relative w-full pb-8">
        <section className="rounded-[1.4rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/18 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-50">
                <Building2 className="size-3.5" />
                Brand records
              </div>
              <h1 className="font-heading mt-4 text-3xl font-semibold tracking-[-0.045em] text-slate-950 dark:text-white sm:text-4xl">
                Keep every brand relationship readable.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                Track brand health, owners, creator load, renewal windows, and
                the next action needed to keep campaigns moving.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="ghost"
                className="h-9 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
              >
                <CalendarClock className="size-4" />
                Renewal view
              </Button>
              <Button className="h-9 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100">
                <Sparkles className="size-4" />
                Add brand
              </Button>
            </div>
          </div>
        </section>

        <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <BrandMetric
            label="Brands"
            value={`${brandRecords.length}`}
            detail={`${activeBrands} active accounts`}
            icon={Building2}
          />
          <BrandMetric
            label="Creators"
            value={`${totalCreators}`}
            detail="Live creator relationships"
            icon={UsersRound}
          />
          <BrandMetric
            label="Avg trust"
            value={`${avgTrust}%`}
            detail="Health across records"
            icon={ShieldCheck}
          />
          <BrandMetric
            label="Risk"
            value="1"
            detail="Brand needs attention"
            icon={TrendingUp}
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
                  {visibleRecords.length} records
                </p>
              </div>
              <span className="flex size-8 items-center justify-center rounded-md border border-cyan-200/70 bg-cyan-50 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/10 dark:text-cyan-100">
                <Filter className="size-4" />
              </span>
            </div>
            <div className="space-y-1.5">
              {brandFilters.map((filter) => {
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
                        brandRecords.filter((record) =>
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
                    Record feed
                  </p>
                  <h2 className="font-heading mt-1 text-xl font-semibold tracking-[-0.035em] text-slate-950 dark:text-white">
                    Brand health board
                  </h2>
                  <p className="mt-1 line-clamp-1 max-w-xl text-xs leading-5 text-slate-600 dark:text-slate-300">
                    Dummy relationship records for the future brand CRM API.
                  </p>
                </div>
                <div className="relative w-full xl:w-80">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search brands"
                    className="h-9 rounded-full border-slate-200/70 bg-white/90 pl-9 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {visibleRecords.length ? (
                visibleRecords.map((record) => (
                  <BrandRecordCard key={record.id} record={record} />
                ))
              ) : (
                <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/80 p-8 text-center shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
                  <MapPin className="mx-auto size-6 text-cyan-700 dark:text-cyan-100" />
                  <h2 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    No brand records match.
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
                    Try another status or search term.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
