"use client";

import {
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  FileText,
  MessageSquareText,
  Sparkles,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  emptyGlobalSearchResponse,
  type GlobalSearchResult,
  type GlobalSearchType,
  type SearchEntityType,
  useGlobalSearchQuery,
} from "@/redux/features/search/searchApi";

const searchTabs: Array<{
  type: SearchEntityType;
  label: string;
  icon: typeof MessageSquareText;
}> = [
  { type: "posts", label: "Posts", icon: MessageSquareText },
  { type: "creators", label: "Creators", icon: UsersRound },
  { type: "campaigns", label: "Campaigns", icon: BriefcaseBusiness },
  { type: "brands", label: "Brands", icon: Building2 },
];

function normalizeType(value: string | null): SearchEntityType {
  if (value === "people" || value === "creators") return "creators";
  if (value === "campaigns") return "campaigns";
  if (value === "brands") return "brands";
  return "posts";
}

function firstParam(value: string | null) {
  return value?.trim() ?? "";
}

function formatCount(value: number) {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  }

  return String(value);
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function asString(value: unknown) {
  return typeof value === "string" ? value : undefined;
}

function asNumber(value: unknown) {
  return typeof value === "number" ? value : undefined;
}

function asDateLabel(value: unknown) {
  if (!value || typeof value !== "string") return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function resultHref(result: GlobalSearchResult) {
  const entity = result.entity;

  if (result.type === "posts")
    return `/discover/${encodeURIComponent(result.id)}`;
  if (result.type === "campaigns") {
    return `/campaigns/campaign-details/${encodeURIComponent(result.id)}`;
  }

  const username = asString(entity.username);
  return username ? `/profile-new/${encodeURIComponent(username)}` : undefined;
}

function Snippet({ value }: { value?: string | null }) {
  if (!value) return null;

  return (
    <p
      className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-300 [&_mark]:rounded-[0.2rem] [&_mark]:bg-cyan-100 [&_mark]:px-1 [&_mark]:font-semibold [&_mark]:text-cyan-900 dark:[&_mark]:bg-cyan-300/20 dark:[&_mark]:text-cyan-50"
      dangerouslySetInnerHTML={{ __html: value }}
    />
  );
}

function ResultAvatar({ result }: { result: GlobalSearchResult }) {
  const entity = result.entity;
  const author = entity.author as Record<string, unknown> | undefined;
  const avatarUrl =
    asString(entity.avatarUrl) ||
    asString(entity.logoUrl) ||
    asString(author?.avatarUrl) ||
    asString(entity.brandLogoUrl);
  const name =
    asString(entity.companyName) ||
    [asString(entity.firstName), asString(entity.lastName)]
      .filter(Boolean)
      .join(" ") ||
    asString(author?.brandName) ||
    [asString(author?.firstName), asString(author?.lastName)]
      .filter(Boolean)
      .join(" ") ||
    result.title;

  const tone =
    result.type === "brands"
      ? "from-amber-300 via-orange-400 to-yellow-300"
      : result.type === "campaigns"
        ? "from-emerald-300 via-teal-400 to-cyan-300"
        : result.type === "creators"
          ? "from-cyan-300 via-sky-500 to-teal-300"
          : "from-violet-300 via-fuchsia-400 to-sky-300";

  return (
    <Avatar className="size-12 border border-slate-200 dark:border-white/10">
      {avatarUrl ? (
        <AvatarImage src={avatarUrl} alt={`${name} avatar`} />
      ) : null}
      <AvatarFallback
        className={cn("bg-gradient-to-br font-semibold text-slate-950", tone)}
      >
        {getInitials(name || result.title)}
      </AvatarFallback>
    </Avatar>
  );
}

function ResultMeta({ result }: { result: GlobalSearchResult }) {
  const entity = result.entity;

  if (result.type === "posts") {
    const author = entity.author as Record<string, unknown> | undefined;
    const authorName =
      [asString(author?.firstName), asString(author?.lastName)]
        .filter(Boolean)
        .join(" ") ||
      asString(author?.brandName) ||
      asString(author?.username) ||
      "Tierloom member";
    const publishedAt = asDateLabel(entity.publishedAt);

    return (
      <>
        <span>{authorName}</span>
        {publishedAt ? <span>{publishedAt}</span> : null}
        <span>{formatCount(asNumber(entity.likeCount) ?? 0)} likes</span>
      </>
    );
  }

  if (result.type === "creators") {
    return (
      <>
        <span>
          {asString(entity.headline) ||
            asString(entity.tagline) ||
            "Creator profile"}
        </span>
        {[asString(entity.city), asString(entity.country)]
          .filter(Boolean)
          .join(", ") ? (
          <span>
            {[asString(entity.city), asString(entity.country)]
              .filter(Boolean)
              .join(", ")}
          </span>
        ) : null}
        <span>{formatCount(Number(entity.totalFollowers ?? 0))} followers</span>
      </>
    );
  }

  if (result.type === "campaigns") {
    const brand = entity.brand as Record<string, unknown> | undefined;
    return (
      <>
        <span>{asString(brand?.companyName) || "Brand campaign"}</span>
        <span>{asString(entity.status)?.replaceAll("_", " ")}</span>
        {asDateLabel(entity.applicationDeadline) ? (
          <span>Deadline {asDateLabel(entity.applicationDeadline)}</span>
        ) : null}
      </>
    );
  }

  return (
    <>
      <span>{asString(entity.tagline) || "Brand profile"}</span>
      {asString(entity.country) ? (
        <span>{asString(entity.country)}</span>
      ) : null}
      <span>{formatCount(asNumber(entity.totalCampaigns) ?? 0)} campaigns</span>
    </>
  );
}

function ResultCard({ result }: { result: GlobalSearchResult }) {
  const href = resultHref(result);
  const Icon =
    result.type === "posts"
      ? MessageSquareText
      : result.type === "creators"
        ? Sparkles
        : result.type === "campaigns"
          ? CalendarClock
          : BadgeCheck;

  const content = (
    <article className="group rounded-sm border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-cyan-200 hover:shadow-[0_16px_40px_rgba(15,23,42,0.08)] dark:border-white/[0.08] dark:bg-[#0f1a2e] dark:hover:border-cyan-300/20">
      <div className="flex gap-3">
        <ResultAvatar result={result} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-base font-semibold text-slate-950 group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-100">
                  {result.title}
                </h2>
                <Icon className="size-4 shrink-0 text-slate-400" />
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 [&>span:not(:last-child)]:after:ml-2 [&>span:not(:last-child)]:after:content-['·']">
                <ResultMeta result={result} />
              </div>
            </div>
            <Badge
              variant="outline"
              className="h-6 rounded-full border-slate-200 bg-slate-50 px-2 text-[0.68rem] capitalize text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
            >
              {result.type}
            </Badge>
          </div>
          <Snippet value={result.snippet} />
        </div>
      </div>
    </article>
  );

  return href ? (
    <Link
      href={href}
      className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
    >
      {content}
    </Link>
  ) : (
    content
  );
}

function SearchSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="rounded-sm border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/[0.08] dark:bg-[#0f1a2e]"
        >
          <div className="flex gap-3">
            <div className="size-12 rounded-full bg-slate-200 dark:bg-white/10" />
            <div className="flex-1 space-y-3">
              <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-white/10" />
              <div className="h-3 w-2/3 rounded bg-slate-100 dark:bg-white/[0.07]" />
              <div className="h-3 w-4/5 rounded bg-slate-100 dark:bg-white/[0.07]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SearchPage() {
  const searchParams = useSearchParams();
  const query = firstParam(searchParams.get("q") ?? searchParams.get("query"));
  const type = normalizeType(searchParams.get("type"));
  const page = Number(searchParams.get("page") ?? 1);
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const hasQuery = query.length > 0;

  const searchArgs = useMemo(
    () => ({
      q: query,
      type: type as GlobalSearchType,
      page: safePage,
      limit: 20,
    }),
    [query, safePage, type],
  );

  const { data, isFetching, isLoading, error } = useGlobalSearchQuery(
    searchArgs,
    {
      skip: !hasQuery,
      refetchOnMountOrArgChange: true,
    },
  );
  const searchResult = data ?? emptyGlobalSearchResponse;
  const isBusy = hasQuery && (isLoading || isFetching);

  function buildHref(nextType: SearchEntityType, nextPage = 1) {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    params.set("type", nextType);
    if (nextPage > 1) params.set("page", String(nextPage));
    return `/search?${params.toString()}`;
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      <div className="relative mx-auto grid w-full max-w-6xl gap-5 px-4 pb-14 pt-5 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:px-8">
        <aside className="hidden lg:block">
          <div className="sticky top-20 rounded-sm border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/[0.08] dark:bg-[#0f1a2e]">
            <p className="text-sm font-semibold text-slate-950 dark:text-white">
              On this page
            </p>
            <div className="mt-3 space-y-1">
              {searchTabs.map((tab) => {
                const Icon = tab.icon;
                const active = tab.type === type;
                return (
                  <Link
                    key={tab.type}
                    href={buildHref(tab.type)}
                    className={cn(
                      "flex items-center justify-between rounded-md px-2.5 py-2 text-sm transition",
                      active
                        ? "bg-slate-100 text-slate-950 dark:bg-white/[0.06] dark:text-white"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="size-4" />
                      {tab.label}
                    </span>
                    <span className="text-xs text-slate-400">
                      {formatCount(searchResult.counts[tab.type] ?? 0)}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="overflow-x-auto">
            <div className="flex min-w-max gap-2">
              {searchTabs.map((tab) => {
                const Icon = tab.icon;
                const active = tab.type === type;
                return (
                  <Link
                    key={tab.type}
                    href={buildHref(tab.type)}
                    className={cn(
                      "inline-flex h-9 items-center gap-2 rounded-full border px-3 text-sm font-semibold transition",
                      active
                        ? "border-[#0a66c2] bg-[#0a66c2] text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-cyan-200 hover:text-cyan-700 dark:border-white/10 dark:bg-[#0f1a2e] dark:text-slate-200 dark:hover:border-cyan-300/20 dark:hover:text-cyan-100",
                    )}
                  >
                    <Icon className="size-4" />
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[0.68rem]",
                        active
                          ? "bg-white/18 text-white"
                          : "bg-slate-100 text-slate-500 dark:bg-white/8 dark:text-slate-300",
                      )}
                    >
                      {formatCount(searchResult.counts[tab.type] ?? 0)}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-semibold text-slate-950 dark:text-white">
                  {hasQuery
                    ? `${searchTabs.find((tab) => tab.type === type)?.label ?? "Results"} for "${query}"`
                    : "Search Tierloom"}
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {hasQuery
                    ? `${formatCount(searchResult.total)} indexed result${searchResult.total === 1 ? "" : "s"}`
                    : "Find posts first, then switch filters for creators, campaigns, or brands."}
                </p>
              </div>
            </div>

            {error ? (
              <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-5 text-sm text-rose-700 dark:border-rose-300/20 dark:bg-rose-300/10 dark:text-rose-100">
                Search is unavailable right now. Please try again in a moment.
              </div>
            ) : isBusy ? (
              <SearchSkeleton />
            ) : searchResult.results.length > 0 ? (
              <div className="space-y-3">
                {searchResult.results.map((result) => (
                  <ResultCard
                    key={`${result.type}:${result.id}`}
                    result={result}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-sm border border-slate-200/80 bg-white px-4 py-10 text-center shadow-sm dark:border-white/[0.08] dark:bg-[#0f1a2e]">
                <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-300">
                  <FileText className="size-5" />
                </div>
                <h2 className="mt-4 text-base font-semibold text-slate-950 dark:text-white">
                  {hasQuery ? "No results found" : "Start with a keyword"}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                  {hasQuery
                    ? "Try a broader phrase, a brand name, creator skill, campaign category, or post topic."
                    : "Search behaves like LinkedIn: posts are the default result set, and each filter switches to that indexed collection."}
                </p>
              </div>
            )}

            {searchResult.totalPages > 1 ? (
              <div className="mt-5 flex items-center justify-between rounded-sm border border-slate-200/80 bg-white px-4 py-3 text-sm shadow-sm dark:border-white/[0.08] dark:bg-[#0f1a2e]">
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  disabled={safePage <= 1}
                >
                  <Link href={buildHref(type, Math.max(1, safePage - 1))}>
                    Previous
                  </Link>
                </Button>
                <span className="text-slate-500 dark:text-slate-400">
                  Page {safePage} of {searchResult.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  disabled={safePage >= searchResult.totalPages}
                >
                  <Link href={buildHref(type, safePage + 1)}>Next</Link>
                </Button>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}
