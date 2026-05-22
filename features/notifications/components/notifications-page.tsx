"use client";

import {
  Award,
  BadgeCheck,
  BellRing,
  BriefcaseBusiness,
  CheckCheck,
  Clock3,
  Download,
  Eye,
  Heart,
  Lock,
  Megaphone,
  MessageSquareMore,
  Search,
  Sparkles,
  Star,
  ThumbsUp,
  TrendingUp,
  Trophy,
  UserPlus,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { NotificationsSkeleton } from "@/components/skeletons/notifications-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  useListNotificationsQuery,
  useMarkAllNotificationsSeenMutation,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/redux/features/notifications/notificationsApi";
import {
  usePollingInterval,
  useRefetchOnFocus,
} from "@/hooks/use-visibility-polling";
import type { ApiNotification } from "../types";

// "LOCKED" filter is injected dynamically — only appears when locked notifications exist
type NotificationFilter = "ALL" | "UNREAD" | "ACTION" | "LOCKED";

type NotificationTone = "cyan" | "amber" | "emerald" | "violet" | "rose" | "gold";

const toneClasses: Record<
  NotificationTone,
  { icon: string; badge: string; accent: string; unreadRow: string }
> = {
  cyan: {
    icon: "bg-cyan-100 text-cyan-700 dark:bg-cyan-300/12 dark:text-cyan-100",
    badge:
      "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/10 dark:text-cyan-100",
    accent: "bg-cyan-500",
    unreadRow:
      "border-l-cyan-300 bg-cyan-50/45 dark:border-l-cyan-300/50 dark:bg-cyan-300/6",
  },
  amber: {
    icon: "bg-amber-100 text-amber-700 dark:bg-amber-300/12 dark:text-amber-100",
    badge:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/10 dark:text-amber-100",
    accent: "bg-amber-500",
    unreadRow:
      "border-l-amber-300 bg-amber-50/45 dark:border-l-amber-300/50 dark:bg-amber-300/6",
  },
  emerald: {
    icon: "bg-emerald-100 text-emerald-700 dark:bg-emerald-300/12 dark:text-emerald-100",
    badge:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-300/16 dark:bg-emerald-300/10 dark:text-emerald-100",
    accent: "bg-emerald-500",
    unreadRow:
      "border-l-emerald-300 bg-emerald-50/45 dark:border-l-emerald-300/50 dark:bg-emerald-300/6",
  },
  violet: {
    icon: "bg-violet-100 text-violet-700 dark:bg-violet-300/12 dark:text-violet-100",
    badge:
      "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-300/16 dark:bg-violet-300/10 dark:text-violet-100",
    accent: "bg-violet-500",
    unreadRow:
      "border-l-violet-300 bg-violet-50/45 dark:border-l-violet-300/50 dark:bg-violet-300/6",
  },
  rose: {
    icon: "bg-rose-100 text-rose-700 dark:bg-rose-300/12 dark:text-rose-100",
    badge:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-300/16 dark:bg-rose-300/10 dark:text-rose-100",
    accent: "bg-rose-500",
    unreadRow:
      "border-l-rose-300 bg-rose-50/45 dark:border-l-rose-300/50 dark:bg-rose-300/6",
  },
  // Gold — used exclusively for locked premium notifications
  gold: {
    icon: "bg-amber-50 text-amber-500 dark:bg-amber-400/10 dark:text-amber-300",
    badge:
      "border-amber-300/60 bg-amber-50 text-amber-600 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300",
    accent: "bg-amber-400",
    unreadRow:
      "border-l-amber-300 bg-amber-50/30 dark:border-l-amber-400/40 dark:bg-amber-400/5",
  },
};

type NotificationMeta = {
  tone: NotificationTone;
  icon: LucideIcon;
  kindLabel: string;
};

function resolveNotificationMeta(
  type: string,
  locked?: boolean,
): NotificationMeta {
  // Locked notifications always get the gold/lock treatment regardless of type
  if (locked) {
    switch (type) {
      case "PROFILE_VIEW":
        return { tone: "gold", icon: Eye, kindLabel: "Profile View" };
      case "MEDIA_KIT_VIEWED":
        return { tone: "gold", icon: Download, kindLabel: "Media Kit" };
      case "INTENT_SIGNAL":
        return { tone: "gold", icon: TrendingUp, kindLabel: "Intent Signal" };
      case "SEARCH_INSIGHT":
        return { tone: "gold", icon: Search, kindLabel: "Search Insight" };
      default:
        return { tone: "gold", icon: Lock, kindLabel: "Premium" };
    }
  }

  switch (type) {
    // ── Core (FREE) ──────────────────────────────────────────────────────
    case "CAMPAIGN_INVITE":
      return { tone: "rose", icon: Megaphone, kindLabel: "Campaign" };
    case "APPLICATION_UPDATE":
      return { tone: "emerald", icon: Sparkles, kindLabel: "Application" };
    case "NEW_MESSAGE":
      return { tone: "cyan", icon: MessageSquareMore, kindLabel: "Message" };
    case "DEAL_UPDATE":
      return { tone: "amber", icon: BriefcaseBusiness, kindLabel: "Deal" };
    case "PAYMENT_UPDATE":
      return { tone: "violet", icon: Wallet, kindLabel: "Payment" };
    case "CONTRACT_SIGNED":
      return { tone: "emerald", icon: BadgeCheck, kindLabel: "Contract" };
    case "SYSTEM_ALERT":
      return { tone: "amber", icon: BellRing, kindLabel: "System" };
    case "REVIEW_RECEIVED":
      return { tone: "amber", icon: Star, kindLabel: "Review" };
    case "ENDORSEMENT_RECEIVED":
      return { tone: "emerald", icon: ThumbsUp, kindLabel: "Endorsement" };
    case "BADGE_EARNED":
      return { tone: "violet", icon: Award, kindLabel: "Badge" };
    case "TIER_UPGRADED":
      return { tone: "violet", icon: Zap, kindLabel: "Plan" };
    case "ENGAGEMENT":
      return { tone: "cyan", icon: Heart, kindLabel: "Engagement" };
    case "MENTION":
      return { tone: "rose", icon: MessageSquareMore, kindLabel: "Mention" };
    case "MILESTONE":
      return { tone: "emerald", icon: Trophy, kindLabel: "Milestone" };

    // ── Premium (UNLOCKED — user is on PREMIUM) ──────────────────────────
    case "PROFILE_VIEW":
      return { tone: "cyan", icon: Eye, kindLabel: "Profile View" };
    case "MEDIA_KIT_VIEWED":
      return { tone: "violet", icon: Download, kindLabel: "Media Kit" };
    case "INTENT_SIGNAL":
      return { tone: "amber", icon: TrendingUp, kindLabel: "Intent Signal" };
    case "SEARCH_INSIGHT":
      return { tone: "rose", icon: Search, kindLabel: "Search Insight" };
    case "CONTENT_APPROVED":
      return { tone: "emerald", icon: BadgeCheck, kindLabel: "Content" };

    default:
      return { tone: "cyan", icon: UserPlus, kindLabel: "Alert" };
  }
}

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function getDateBucket(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfThatDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffInDays = Math.floor(
    (startOfToday.getTime() - startOfThatDay.getTime()) / 86_400_000,
  );

  if (diffInDays <= 0) return "Today";
  if (diffInDays === 1) return "Yesterday";
  if (diffInDays < 7) return "Earlier this week";
  return "Earlier";
}

function getNotificationErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "data" in error) {
    const data = (error as { data?: unknown }).data;
    if (data && typeof data === "object" && "message" in data) {
      const message = (data as { message?: unknown }).message;
      if (typeof message === "string") return message;
    }
  }

  if (error && typeof error === "object" && "error" in error) {
    const message = (error as { error?: unknown }).error;
    if (typeof message === "string") return message;
  }

  return "We could not open notifications right now.";
}

function buildFeedBreakdown(notifications: ApiNotification[]) {
  const counts = new Map<string, number>();

  for (const notification of notifications) {
    // Locked premium notifications are grouped under "Premium (locked)" in feed mix
    const key = notification.locked
      ? "Premium (locked)"
      : resolveNotificationMeta(notification.type).kindLabel;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([label, count]) => ({ label, count }));
}

function groupNotifications(notifications: ApiNotification[]) {
  const groups: Array<{ label: string; items: ApiNotification[] }> = [];

  for (const notification of notifications) {
    const label = getDateBucket(notification.createdAt);
    const currentGroup = groups.at(-1);

    if (!currentGroup || currentGroup.label !== label) {
      groups.push({ label, items: [notification] });
      continue;
    }

    currentGroup.items.push(notification);
  }

  return groups;
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

function NotificationsStatePage({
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
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-3xl items-center ">
        <section className="w-full rounded-[1.5rem] border border-slate-200/70 bg-white/92 p-8 text-center shadow-[0_24px_64px_rgba(2,6,23,0.12)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-700 dark:bg-cyan-300/12 dark:text-cyan-100">
            <BellRing className="size-5" />
          </div>
          <h1 className="font-heading mt-4 text-3xl font-semibold tracking-[-0.045em] text-slate-950 dark:text-white">
            {title}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            {description}
          </p>
          {actions ? (
            <div className="mt-5 flex justify-center gap-2">{actions}</div>
          ) : null}
        </section>
      </div>
    </main>
  );
}

/**
 * Row for a standard (unlocked) notification.
 */
function NotificationRow({
  item,
  onMarkRead,
}: {
  item: ApiNotification;
  onMarkRead: (id: string) => void;
}) {
  const { tone, icon: Icon, kindLabel } = resolveNotificationMeta(item.type, false);
  const toneClass = toneClasses[tone];
  const handleActivate = () => {
    if (!item.isRead) onMarkRead(item.id);
  };

  const rowContent = (
    <div className="flex min-w-0 gap-3">
      <div
        className={cn(
          "mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-sm",
          toneClass.icon,
        )}
      >
        <Icon className="size-4" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className={cn(
              "rounded-full px-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em]",
              toneClass.badge,
            )}
          >
            {kindLabel}
          </Badge>
          {!item.isRead ? (
            <span className="inline-flex items-center gap-1 text-[0.72rem] font-semibold text-slate-950 dark:text-white">
              <span className={cn("size-1.5 rounded-full", toneClass.accent)} />
              Unread
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <Clock3 className="size-3" />
            {formatRelativeTime(item.createdAt)}
          </span>
        </div>

        <div className="mt-2 min-w-0">
          <div
            className="text-sm font-semibold text-slate-950 dark:text-white"
          >
            {item.title}
          </div>
          {item.body ? (
            <div
              className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300"
            >
              {item.body}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );

  const isPrivacyAction = item.actionUrl?.includes("privacy");

  if (item.actionUrl && !isPrivacyAction) {
    return (
      <Link
        href={item.actionUrl}
        onClick={handleActivate}
        className={cn(
          "block border-l-2 border-l-transparent px-4 py-4 transition-colors hover:bg-slate-50/80 dark:hover:bg-white/3 sm:px-5",
          !item.isRead && toneClass.unreadRow,
        )}
      >
        {rowContent}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={isPrivacyAction ? undefined : handleActivate}
      disabled={isPrivacyAction}
      className={cn(
        "block w-full border-l-2 border-l-transparent px-4 py-4 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.03] sm:px-5",
        !item.isRead && toneClass.unreadRow,
        isPrivacyAction && "cursor-not-allowed opacity-50 hover:bg-transparent dark:hover:bg-transparent pointer-events-none"
      )}
    >
      {rowContent}
    </button>
  );
}

/**
 * Row for a locked premium notification.
 * Shows a teaser with a lock overlay and an upgrade CTA. The actual
 * deanonymized title/body is never sent to the client — the server already
 * replaced it with the anonymised teaser text.
 */
function LockedNotificationRow({ item }: { item: ApiNotification }) {
  const { icon: Icon, kindLabel } = resolveNotificationMeta(item.type, true);

  return (
    <div
      className={cn(
        "relative border-l-2 border-l-amber-300 bg-amber-50/30 px-4 py-4 sm:px-5",
        "dark:border-l-amber-400/40 dark:bg-amber-400/5",
      )}
    >
      {/* Subtle premium shimmer line at top */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/40 to-transparent dark:via-amber-400/20" />

      <div className="flex min-w-0 gap-3">
        {/* Icon with lock overlay */}
        <div className="relative mt-0.5 shrink-0">
          <div className="flex size-10 items-center justify-center rounded-sm bg-amber-50 text-amber-500 dark:bg-amber-400/10 dark:text-amber-300">
            <Icon className="size-4" />
          </div>
          <span className="absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full bg-amber-400 dark:bg-amber-500">
            <Lock className="size-2.5 text-white" />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* PREMIUM badge */}
            <Badge
              variant="outline"
              className="rounded-full border-amber-300/60 bg-amber-50 px-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-amber-600 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300"
            >
              {kindLabel}
            </Badge>
            {/* PREMIUM pill */}
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-white shadow-sm">
              <Sparkles className="size-2.5" />
              Premium
            </span>
            {!item.isRead ? (
              <span className="inline-flex items-center gap-1 text-[0.72rem] font-semibold text-slate-950 dark:text-white">
                <span className="size-1.5 rounded-full bg-amber-400" />
                Unread
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Clock3 className="size-3" />
              {formatRelativeTime(item.createdAt)}
            </span>
          </div>

          <div className="mt-2 min-w-0">
            <div
              className="text-sm font-semibold text-slate-950 dark:text-white"
            >
              {item.title}
            </div>
            {item.body ? (
              <div
                className="mt-1 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400"
              >
                {item.body}
              </div>
            ) : null}
          </div>

          {/* Upgrade CTA */}
          <div className="mt-3">
            <Link
              href="/premium/upgrade"
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-[0.72rem] font-semibold text-white shadow-sm transition-colors hover:bg-amber-500 dark:bg-amber-500 dark:hover:bg-amber-400"
            >
              <Sparkles className="size-3" />
              Unlock with Premium
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Unified row dispatcher — renders the correct row type based on `locked`.
 */
function NotificationRowDispatch({
  item,
  onMarkRead,
}: {
  item: ApiNotification;
  onMarkRead: (id: string) => void;
}) {
  if (item.locked) {
    return <LockedNotificationRow item={item} />;
  }
  return <NotificationRow item={item} onMarkRead={onMarkRead} />;
}

// ─────────────────────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────────────────────

export function NotificationsPage() {
  const notificationsPollingInterval = usePollingInterval(10_000);
  const {
    data: notifications = [],
    error,
    isError,
    isLoading,
    refetch,
  } = useListNotificationsQuery(undefined, {
    pollingInterval: notificationsPollingInterval,
  });
  useRefetchOnFocus(refetch);
  const [markAllNotificationsSeen] = useMarkAllNotificationsSeenMutation();
  const [markNotificationRead] = useMarkNotificationReadMutation();
  const [markAllNotificationsRead, { isLoading: isMarkingAllRead }] =
    useMarkAllNotificationsReadMutation();
  const [activeFilter, setActiveFilter] = useState<NotificationFilter>("ALL");

  // LinkedIn model: visiting the page clears the bell badge (marks all as seen).
  // Individual notifications remain visually unread until the user clicks them.
  useEffect(() => {
    void markAllNotificationsSeen();
  }, [markAllNotificationsSeen]);

  const handleMarkRead = useCallback(
    (id: string) => {
      void markNotificationRead(id);
    },
    [markNotificationRead],
  );

  const handleMarkAllRead = useCallback(() => {
    void markAllNotificationsRead();
  }, [markAllNotificationsRead]);

  if (isLoading) {
    return <NotificationsSkeleton />;
  }

  if (isError) {
    return (
      <NotificationsStatePage
        title="We could not open notifications."
        description={getNotificationErrorMessage(error)}
        actions={
          <Button
            className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            onClick={() => refetch()}
          >
            Try again
          </Button>
        }
      />
    );
  }

  // ── Derived counts ──────────────────────────────────────────────────────────
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const actionCount = notifications.filter((n) => Boolean(n.actionUrl) && !n.locked).length;
  const lockedCount = notifications.filter((n) => n.locked).length;
  const hasLockedNotifications = lockedCount > 0;

  const breakdown = buildFeedBreakdown(notifications);

  // ── Filter options (LOCKED tab only shown when premium notifications exist) ─
  const filterOptions: Array<{ value: NotificationFilter; label: string }> = [
    { value: "ALL", label: "All notifications" },
    { value: "UNREAD", label: "Unread" },
    { value: "ACTION", label: "Needs action" },
    ...(hasLockedNotifications
      ? [{ value: "LOCKED" as const, label: "Locked (Premium)" }]
      : []),
  ];

  const filterCounts: Record<NotificationFilter, number> = {
    ALL: notifications.length,
    UNREAD: unreadCount,
    ACTION: actionCount,
    LOCKED: lockedCount,
  };

  // ── Grouping and filtering ──────────────────────────────────────────────────
  const groupedNotifications = groupNotifications(notifications);
  const filteredGroups = groupedNotifications
    .map((group) => ({
      ...group,
      items: group.items.filter((n) => {
        if (activeFilter === "UNREAD") return !n.isRead;
        if (activeFilter === "ACTION") return Boolean(n.actionUrl) && !n.locked;
        if (activeFilter === "LOCKED") return n.locked;
        return true;
      }),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <main className="app-shell px-3">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute -left-40 top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-16 size-104 rounded-full bg-violet-400/12 blur-3xl pointer-events-none" />

      <div className="relative mx-auto w-full max-w-6xl pb-[68px] pt-[68px] md:pb-12 md:pt-6">
        <section className="grid gap-4 md:grid-cols-[17rem_minmax(0,1fr)] md:items-start">
          {/* ── Mobile controls ── */}
          <section className=" rounded-sm border border-slate-200/70 bg-white/92 p-3 shadow-[0_14px_34px_rgba(2,6,23,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] md:hidden">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                    Triage
                  </p>
                  <Badge
                    variant="outline"
                    className="h-6 rounded-full border-emerald-200 bg-emerald-50 px-2 text-[0.68rem] text-emerald-700 dark:border-emerald-300/16 dark:bg-emerald-300/10 dark:text-emerald-100"
                  >
                    Live
                  </Badge>
                </div>
                <p className="mt-1 text-xl font-semibold leading-none text-slate-950 dark:text-white">
                  {unreadCount} unread
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                className="h-9 shrink-0 rounded-full border-slate-200 bg-white px-3 text-xs text-slate-900 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
                onClick={handleMarkAllRead}
                disabled={!unreadCount || isMarkingAllRead}
              >
                <CheckCheck className="size-3.5" />
                Read all
              </Button>
            </div>

            <div className="mt-3">
              <div className="flex flex-wrap gap-2">
                {filterOptions.map((filter) => (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() => setActiveFilter(filter.value)}
                    className={cn(
                      "inline-flex h-9 items-center gap-2 rounded-full border px-3 text-sm font-medium transition-colors",
                      activeFilter === filter.value
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-slate-200 bg-white text-slate-600 hover:border-cyan-200 hover:text-cyan-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:border-cyan-300/20 dark:hover:text-cyan-100",
                      filter.value === "LOCKED" &&
                      activeFilter !== "LOCKED" &&
                      "border-amber-200 text-amber-600 dark:border-amber-400/20 dark:text-amber-300",
                    )}
                  >
                    {filter.value === "LOCKED" ? (
                      <Lock className="size-3.5 shrink-0" />
                    ) : null}
                    <span>
                      {filter.value === "ALL"
                        ? "All"
                        : filter.value === "ACTION"
                          ? "Action"
                          : filter.value === "LOCKED"
                            ? "Premium"
                            : filter.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-200/70 pt-3 dark:border-white/10">
              {breakdown.length ? (
                breakdown.map((entry) => (
                  <span
                    key={entry.label}
                    className={cn(
                      "inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium",
                      entry.label === "Premium (locked)"
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300"
                        : "bg-slate-100 text-slate-600 dark:bg-white/[0.07] dark:text-slate-300",
                    )}
                  >
                    {entry.label === "Premium (locked)" ? (
                      <Lock className="size-3" />
                    ) : null}
                    {entry.label === "Premium (locked)" ? "Premium" : entry.label}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Feed mix will appear as activity arrives.
                </span>
              )}
            </div>
          </section>

          {/* ── Sidebar ── */}
          <aside className="hidden space-y-4 md:sticky md:top-20 md:block">

            {/* Triage summary */}
            <section className="rounded-sm border border-slate-200/70 bg-white/90 p-4 shadow-[0_18px_48px_rgba(2,6,23,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    Triage
                  </p>
                  <p className="mt-1 text-lg font-semibold text-slate-950 dark:text-white">
                    {unreadCount} unread
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="rounded-full border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-300/16 dark:bg-emerald-300/10 dark:text-emerald-100"
                >
                  Live
                </Badge>
              </div>

              <div className="mt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center rounded-full border-slate-200 bg-white text-slate-900 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
                  onClick={handleMarkAllRead}
                  disabled={!unreadCount || isMarkingAllRead}
                >
                  <CheckCheck className="size-4" />
                  Mark all read
                </Button>
              </div>
            </section>

            {/* Filters */}
            <section className="rounded-sm border border-slate-200/70 bg-white/90 p-4 shadow-[0_18px_48px_rgba(2,6,23,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                Filters
              </p>
              <div className="mt-3 space-y-1.5">
                {filterOptions.map((filter) => (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() => setActiveFilter(filter.value)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-2xl border px-3 py-2.5 text-left transition-colors",
                      activeFilter === filter.value
                        ? "border-slate-300 bg-slate-50 text-slate-950 dark:border-white/14 dark:bg-white/[0.07] dark:text-white"
                        : "border-transparent text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/[0.05]",
                      // Locked filter gets a gold accent
                      filter.value === "LOCKED" &&
                      activeFilter !== "LOCKED" &&
                      "text-amber-600 dark:text-amber-400",
                    )}
                  >
                    <span className="flex items-center gap-2 text-sm font-medium">
                      {filter.value === "LOCKED" && (
                        <Lock className="size-3 shrink-0 text-amber-500" />
                      )}
                      {filter.label}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[0.72rem]",
                        filter.value === "LOCKED"
                          ? "bg-amber-100 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300"
                          : "bg-slate-100 text-slate-500 dark:bg-white/[0.07] dark:text-slate-300",
                      )}
                    >
                      {filterCounts[filter.value]}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Feed mix */}
            <section className="rounded-sm border border-slate-200/70 bg-white/90 p-4 shadow-[0_18px_48px_rgba(2,6,23,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                Feed mix
              </p>
              <div className="mt-3 space-y-3">
                {breakdown.length ? (
                  breakdown.map((entry) => (
                    <div key={entry.label} className="flex items-center justify-between gap-3">
                      <span
                        className={cn(
                          "text-sm",
                          entry.label === "Premium (locked)"
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-slate-600 dark:text-slate-300",
                        )}
                      >
                        {entry.label === "Premium (locked)" ? (
                          <span className="inline-flex items-center gap-1">
                            <Lock className="size-3" />
                            {entry.label}
                          </span>
                        ) : (
                          entry.label
                        )}
                      </span>
                      <span className="text-sm font-semibold text-slate-950 dark:text-white">
                        {entry.count}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    New activity will appear here as the feed fills out.
                  </p>
                )}
              </div>
            </section>

            {/* Premium upsell — only rendered when locked notifications exist */}
            {hasLockedNotifications ? (
              <section className="overflow-hidden rounded-sm border border-amber-200/70 bg-gradient-to-br from-amber-50 to-amber-50/60 p-4 shadow-[0_18px_48px_rgba(2,6,23,0.06)] dark:border-amber-400/15 dark:from-amber-400/8 dark:to-amber-400/4">
                <div className="flex items-start gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300">
                    <Sparkles className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                      {lockedCount} insight{lockedCount !== 1 ? "s" : ""} locked
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-slate-600 dark:text-slate-300">
                      Upgrade to Premium to see exactly who is viewing your profile and media kit.
                    </p>
                  </div>
                </div>
                <Link
                  href="/premium/upgrade"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-500 dark:bg-amber-500 dark:hover:bg-amber-400"
                >
                  <Sparkles className="size-3.5" />
                  Upgrade to Premium
                </Link>
              </section>
            ) : null}
          </aside>

          {/* ── Main feed ── */}
          <div className="space-y-4">
            {filteredGroups.length ? (
              filteredGroups.map((group) => (
                <section
                  key={group.label}
                  className="overflow-hidden rounded-sm border border-slate-200/70 bg-white/92 shadow-[0_18px_48px_rgba(2,6,23,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <div className="border-b border-slate-200/70 px-4 py-3 dark:border-white/10 sm:px-5">
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                      {group.label}
                    </p>
                  </div>
                  <div className="divide-y divide-slate-200/70 dark:divide-white/10">
                    {group.items.map((item) => (
                      <NotificationRowDispatch
                        key={item.id}
                        item={item}
                        onMarkRead={handleMarkRead}
                      />
                    ))}
                  </div>
                </section>
              ))
            ) : (
              <section className="rounded-[1.5rem] border border-slate-200/70 bg-white/92 p-8 text-center shadow-[0_18px_48px_rgba(2,6,23,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
                <div className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-300/12 dark:text-emerald-100">
                  <CheckCheck className="size-5" />
                </div>
                <h2 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  Nothing to triage.
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
                  You are caught up. New campaign, inbox, and workflow updates will land here.
                </p>
              </section>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
