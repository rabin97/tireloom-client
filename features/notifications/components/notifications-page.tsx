"use client";

import {
  ArrowRight,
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
import { useRouter } from "next/navigation";
import {
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import { cn } from "@/lib/utils";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../api";
import type { ApiNotification } from "../types";
import { disconnectNotificationSocket, getNotificationSocket, onNotification } from "../ws";

type PageState =
  | { status: "loading" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

type NotificationFilter = "ALL" | "UNREAD" | "ACTION";

const filterOptions: Array<{ value: NotificationFilter; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "UNREAD", label: "Unread" },
  { value: "ACTION", label: "Needs action" },
];

// ── Notification type → icon / tone mapping ──────────────────────

type NotificationTone = "cyan" | "amber" | "emerald" | "violet" | "rose";

const toneClasses: Record<
  NotificationTone,
  { icon: string; badge: string; card: string }
> = {
  cyan: {
    icon: "bg-cyan-100 text-cyan-700 dark:bg-cyan-300/12 dark:text-cyan-100",
    badge:
      "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/10 dark:text-cyan-100",
    card: "hover:border-cyan-200/80 dark:hover:border-cyan-300/18",
  },
  amber: {
    icon: "bg-amber-100 text-amber-700 dark:bg-amber-300/12 dark:text-amber-100",
    badge:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/10 dark:text-amber-100",
    card: "hover:border-amber-200/80 dark:hover:border-amber-300/18",
  },
  emerald: {
    icon: "bg-emerald-100 text-emerald-700 dark:bg-emerald-300/12 dark:text-emerald-100",
    badge:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-300/16 dark:bg-emerald-300/10 dark:text-emerald-100",
    card: "hover:border-emerald-200/80 dark:hover:border-emerald-300/18",
  },
  violet: {
    icon: "bg-violet-100 text-violet-700 dark:bg-violet-300/12 dark:text-violet-100",
    badge:
      "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-300/16 dark:bg-violet-300/10 dark:text-violet-100",
    card: "hover:border-violet-200/80 dark:hover:border-violet-300/18",
  },
  rose: {
    icon: "bg-rose-100 text-rose-700 dark:bg-rose-300/12 dark:text-rose-100",
    badge:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-300/16 dark:bg-rose-300/10 dark:text-rose-100",
    card: "hover:border-rose-200/80 dark:hover:border-rose-300/18",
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
      return { tone: "rose", icon: Megaphone, kindLabel: "campaign" };
    case "APPLICATION_UPDATE":
      return { tone: "emerald", icon: Sparkles, kindLabel: "campaign" };
    case "NEW_MESSAGE":
      return { tone: "cyan", icon: MessageSquareMore, kindLabel: "message" };
    case "DEAL_UPDATE":
      return { tone: "amber", icon: BriefcaseBusiness, kindLabel: "deal" };
    case "PAYMENT_UPDATE":
      return { tone: "violet", icon: Wallet, kindLabel: "payment" };
    case "PROFILE_VIEW":
      return { tone: "cyan", icon: UserPlus, kindLabel: "profile" };
    case "CONTRACT_SIGNED":
      return { tone: "emerald", icon: BadgeCheck, kindLabel: "deal" };
    case "SYSTEM_ALERT":
      return { tone: "amber", icon: BellRing, kindLabel: "system" };
    default:
      return { tone: "cyan", icon: BellRing, kindLabel: "alert" };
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
  return `${days}d ago`;
}

// ── State page ───────────────────────────────────────────────────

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
      <div className="relative mx-auto flex min-h-screen w-full max-w-4xl items-center px-6 py-12">
        <section className="w-full rounded-[1.7rem] border border-slate-200/70 bg-white/84 p-8 text-center shadow-[0_28px_80px_rgba(2,6,23,0.16)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-700 dark:bg-cyan-300/12 dark:text-cyan-100">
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

// ── Notification card ────────────────────────────────────────────

function NotificationCard({
  item,
  onMarkRead,
}: {
  item: ApiNotification;
  onMarkRead: (id: string) => void;
}) {
  const { tone, icon: Icon, kindLabel } = resolveNotificationMeta(item.type);
  const tc = toneClasses[tone];

  return (
    <article
      className={cn(
        "group rounded-[1.2rem] border border-slate-200/70 bg-white/86 p-3.5 shadow-[0_14px_38px_rgba(2,6,23,0.07)] transition hover:-translate-y-0.5 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.06]",
        tc.card,
        !item.isRead && "border-slate-300 bg-white dark:border-white/16",
      )}
    >
      <div className="flex gap-3">
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-2xl",
            tc.icon,
          )}
        >
          <Icon className="size-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.13em]",
                tc.badge,
              )}
            >
              {kindLabel}
            </span>
            {!item.isRead ? (
              <span className="rounded-full bg-slate-950 px-2 py-0.5 text-[0.65rem] font-semibold text-white dark:bg-white dark:text-slate-950">
                New
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Clock3 className="size-3" />
              {formatRelativeTime(item.createdAt)}
            </span>
          </div>

          <h2 className="mt-2 text-sm font-semibold text-slate-950 dark:text-white">
            {item.title}
          </h2>
          {item.body ? (
            <p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-600 dark:text-slate-300">
              {item.body}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
            <div className="flex gap-2">
              {!item.isRead ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-8 rounded-full border border-slate-200/70 bg-white/80 px-3 text-xs text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
                  onClick={() => onMarkRead(item.id)}
                >
                  Mark read
                </Button>
              ) : null}
              {item.actionUrl ? (
                <Button
                  asChild
                  size="sm"
                  className="h-8 rounded-full bg-slate-950 px-3 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                >
                  <Link href={item.actionUrl}>
                    View
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

// ── Main page ────────────────────────────────────────────────────

export function NotificationsPage() {
  const router = useRouter();
  const [state, setState] = useState<PageState>({ status: "loading" });
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [activeFilter, setActiveFilter] = useState<NotificationFilter>("ALL");
  const tokenRef = useRef<string | null>(null);

  const handleMarkRead = useCallback(
    async (id: string) => {
      if (!tokenRef.current) return;
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n,
        ),
      );
      await markNotificationRead(tokenRef.current, id).catch(() => null);
    },
    [],
  );

  const handleMarkAllRead = useCallback(async () => {
    if (!tokenRef.current) return;
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, isRead: true, readAt: new Date().toISOString() })),
    );
    await markAllNotificationsRead(tokenRef.current).catch(() => null);
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const current = await resolveCurrentUserSession();

        if (!current) {
          if (active) setState({ status: "unauthenticated" });
          return;
        }

        tokenRef.current = current.session.accessToken;

        const data = await listNotifications(current.session.accessToken);

        if (!active) return;

        setState({
          status: "ready",
          session: current.session,
          user: current.user,
        });
        setNotifications(data);

        // Real-time: prepend new notifications as they arrive
        const sock = getNotificationSocket(current.session.accessToken);
        const unsub = onNotification(sock, (n) => {
          if (!active) return;
          setNotifications((prev) => [n, ...prev]);
        });

        return () => {
          active = false;
          unsub();
          disconnectNotificationSocket();
        };
      } catch (error) {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "We could not open notifications right now.",
          });
        }
      }
    }

    const cleanup = bootstrap();

    return () => {
      active = false;
      cleanup.then((fn) => fn?.());
    };
  }, []);

  // ── Loading / error states ───────────────────────────────────

  if (state.status === "loading") {
    return (
      <NotificationsStatePage
        title="Opening notifications..."
        description="We are loading your role-aware alerts and action queue."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <NotificationsStatePage
        title="Notifications open after sign-in."
        description="Alerts depend on your role, workspace, and campaign context."
        actions={
          <Button
            className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            onClick={() => router.push("/login")}
          >
            Sign in
          </Button>
        }
      />
    );
  }

  if (state.status === "error") {
    return (
      <NotificationsStatePage
        title="We could not open notifications."
        description={state.message}
        actions={
          <Button
            className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            onClick={() => window.location.reload()}
          >
            Try again
          </Button>
        }
      />
    );
  }

  // ── Ready ────────────────────────────────────────────────────

  function roleLabel(role: string) {
    if (role === "BRAND") return "Brand";
    if (role === "AGENCY") return "Agency";
    return "Creator";
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const actionCount = notifications.filter((n) => Boolean(n.actionUrl)).length;

  const filtered = notifications.filter((n) => {
    if (activeFilter === "UNREAD") return !n.isRead;
    if (activeFilter === "ACTION") return Boolean(n.actionUrl);
    return true;
  });

  const filterCounts: Record<NotificationFilter, number> = {
    ALL: notifications.length,
    UNREAD: unreadCount,
    ACTION: actionCount,
  };

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-violet-400/12 blur-3xl" />

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-14 pt-5 sm:px-6 lg:px-8">
        <section className="rounded-[1.6rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_20px_56px_rgba(2,6,23,0.1)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                Notification center
              </p>
              <h1 className="font-heading mt-2 text-3xl font-semibold tracking-[-0.045em] text-slate-950 dark:text-white sm:text-4xl">
                Alerts that need your attention.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                Campaign movement, replies, trust signals, and workflow updates
                for{" "}
                <span className="font-semibold text-slate-950 dark:text-white">
                  {roleLabel(state.user.systemRole)}
                </span>
                .
              </p>
            </div>

            <Button
              type="button"
              variant="ghost"
              className="h-9 rounded-full border border-slate-200/70 bg-white/84 px-3 text-sm text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
              onClick={handleMarkAllRead}
              disabled={!unreadCount}
            >
              <CheckCheck className="size-4" />
              Mark all read
            </Button>
          </div>
        </section>

        <section className="mt-4 grid gap-4 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
          <aside className="rounded-[1.2rem] border border-slate-200/70 bg-white/80 p-3 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] lg:sticky lg:top-20">
            <div className="mb-3">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                Filters
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                {unreadCount} unread
              </p>
            </div>
            <div className="space-y-1.5">
              {filterOptions.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setActiveFilter(filter.value)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition",
                    activeFilter === filter.value
                      ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50"
                      : "border-transparent text-slate-600 hover:border-slate-200/70 hover:bg-white/70 hover:text-slate-950 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.06] dark:hover:text-white",
                  )}
                >
                  <span className="font-semibold">{filter.label}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[0.68rem] text-slate-500 dark:bg-white/[0.07] dark:text-slate-300">
                    {filterCounts[filter.value]}
                  </span>
                </button>
              ))}
            </div>
          </aside>

          <div className="space-y-3">
            {filtered.length ? (
              filtered.map((item) => (
                <NotificationCard
                  key={item.id}
                  item={item}
                  onMarkRead={handleMarkRead}
                />
              ))
            ) : (
              <section className="rounded-[1.5rem] border border-slate-200/70 bg-white/80 p-8 text-center shadow-[0_20px_56px_rgba(2,6,23,0.1)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
                <div className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-300/12 dark:text-emerald-100">
                  <CheckCheck className="size-5" />
                </div>
                <h2 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  Nothing here right now.
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
                  This filter is clear. New campaign, inbox, and workflow
                  updates will land here.
                </p>
              </section>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
