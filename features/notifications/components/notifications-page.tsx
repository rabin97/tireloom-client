"use client";

import {
  BadgeCheck,
  BellRing,
  BriefcaseBusiness,
  CheckCheck,
  Clock3,
  Megaphone,
  MessageSquareMore,
  Sparkles,
  UserPlus,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AuthUser } from "@/features/auth/types";
import { cn } from "@/lib/utils";
import {
  NotificationsApi,
  useListNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/redux/features/notifications/notificationsApi";
import { useAppDispatch } from "@/redux/hooks";
import type { ApiNotification } from "../types";
import {
  disconnectNotificationSocket,
  getNotificationSocket,
  onNotification,
} from "../ws";

type NotificationSession = {
  accessToken: string;
  user: AuthUser;
};

type NotificationFilter = "ALL" | "UNREAD" | "ACTION";

const filterOptions: Array<{ value: NotificationFilter; label: string }> = [
  { value: "ALL", label: "All notifications" },
  { value: "UNREAD", label: "Unread" },
  { value: "ACTION", label: "Needs action" },
];

type NotificationTone = "cyan" | "amber" | "emerald" | "violet" | "rose";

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
};

type NotificationMeta = {
  tone: NotificationTone;
  icon: LucideIcon;
  kindLabel: string;
};

function resolveNotificationMeta(type: string): NotificationMeta {
  switch (type) {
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
    case "PROFILE_VIEW":
      return { tone: "cyan", icon: UserPlus, kindLabel: "Profile" };
    case "CONTRACT_SIGNED":
      return { tone: "emerald", icon: BadgeCheck, kindLabel: "Contract" };
    case "SYSTEM_ALERT":
      return { tone: "amber", icon: BellRing, kindLabel: "System" };
    default:
      return { tone: "cyan", icon: BellRing, kindLabel: "Alert" };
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
    const key = resolveNotificationMeta(notification.type).kindLabel;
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

function NotificationRow({
  item,
  onMarkRead,
}: {
  item: ApiNotification;
  onMarkRead: (id: string) => void;
}) {
  const { tone, icon: Icon, kindLabel } = resolveNotificationMeta(item.type);
  const toneClass = toneClasses[tone];
  const handleActivate = () => {
    if (!item.isRead) {
      onMarkRead(item.id);
    }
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
          <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
            {item.title}
          </h2>
          {item.body ? (
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              {item.body}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );

  if (item.actionUrl) {
    return (
      <Link
        href={item.actionUrl}
        onClick={handleActivate}
        className={cn(
          "block border-l-2 border-l-transparent px-4 py-4 transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.03] sm:px-5",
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
      onClick={handleActivate}
      className={cn(
        "block w-full border-l-2 border-l-transparent px-4 py-4 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.03] sm:px-5",
        !item.isRead && toneClass.unreadRow,
      )}
    >
      {rowContent}
    </button>
  );
}

export function NotificationsPage({
  session,
}: {
  session: NotificationSession;
}) {
  const dispatch = useAppDispatch();
  const {
    data: notifications = [],
    error,
    isError,
    isLoading,
    refetch,
  } = useListNotificationsQuery();
  const [markNotificationRead] = useMarkNotificationReadMutation();
  const [markAllNotificationsRead, { isLoading: isMarkingAllRead }] =
    useMarkAllNotificationsReadMutation();
  const [activeFilter, setActiveFilter] = useState<NotificationFilter>("ALL");

  const handleMarkRead = useCallback(
    (id: string) => {
      void markNotificationRead(id);
    },
    [markNotificationRead],
  );

  const handleMarkAllRead = useCallback(() => {
    void markAllNotificationsRead();
  }, [markAllNotificationsRead]);

  useEffect(() => {
    let active = true;

    const sock = getNotificationSocket(session.accessToken);
    const unsub = onNotification(sock, (notification) => {
      if (!active) return;

      dispatch(
        NotificationsApi.util.updateQueryData(
          "listNotifications",
          undefined,
          (draft) => {
            if (draft.some((item) => item.id === notification.id)) return;
            draft.unshift(notification);
          },
        ),
      );

      if (!notification.isRead) {
        dispatch(
          NotificationsApi.util.updateQueryData(
            "getUnreadNotificationCount",
            undefined,
            (draft) => draft + 1,
          ),
        );
      }
    });

    return () => {
      active = false;
      unsub();
      disconnectNotificationSocket();
    };
  }, [dispatch, session.accessToken]);

  if (isLoading) {
    return (
      <NotificationsStatePage
        title="Opening notifications..."
        description="We are loading your role-aware alerts and action queue."
        actions={null}
      />
    );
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

  const unreadCount = notifications.filter((notification) => !notification.isRead).length;
  const actionCount = notifications.filter((notification) => Boolean(notification.actionUrl)).length;
  const breakdown = buildFeedBreakdown(notifications);
  const groupedNotifications = groupNotifications(notifications);
  const filteredGroups = groupedNotifications
    .map((group) => ({
      ...group,
      items: group.items.filter((notification) => {
        if (activeFilter === "UNREAD") return !notification.isRead;
        if (activeFilter === "ACTION") return Boolean(notification.actionUrl);
        return true;
      }),
    }))
    .filter((group) => group.items.length > 0);

  const filterCounts: Record<NotificationFilter, number> = {
    ALL: notifications.length,
    UNREAD: unreadCount,
    ACTION: actionCount,
  };

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      <div className="relative mx-auto w-full max-w-6xl  pb-12 pt-6 ">
        <section className="grid gap-4 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
          <aside className="space-y-4 lg:sticky lg:top-20">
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
                    )}
                  >
                    <span className="text-sm font-medium">{filter.label}</span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[0.72rem] text-slate-500 dark:bg-white/[0.07] dark:text-slate-300">
                      {filterCounts[filter.value]}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-sm border border-slate-200/70 bg-white/90 p-4 shadow-[0_18px_48px_rgba(2,6,23,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                Feed mix
              </p>
              <div className="mt-3 space-y-3">
                {breakdown.length ? (
                  breakdown.map((entry) => (
                    <div key={entry.label} className="flex items-center justify-between gap-3">
                      <span className="text-sm text-slate-600 dark:text-slate-300">{entry.label}</span>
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
          </aside>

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
                      <NotificationRow key={item.id} item={item} onMarkRead={handleMarkRead} />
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
