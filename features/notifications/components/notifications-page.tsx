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
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import type { AuthSession, CurrentUser, SystemRole } from "@/features/auth/types";
import { cn } from "@/lib/utils";

type NotificationsState =
  | { status: "loading" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

type NotificationTone = "cyan" | "amber" | "emerald" | "violet" | "rose";
type NotificationKind = "campaign" | "message" | "profile" | "workspace" | "payment";
type NotificationFilter = "ALL" | "UNREAD" | "ACTION";

type NotificationItem = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  actionLabel?: string;
  href?: string;
  actor: string;
  tone: NotificationTone;
  icon: LucideIcon;
};

const filterOptions: Array<{ value: NotificationFilter; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "UNREAD", label: "Unread" },
  { value: "ACTION", label: "Needs action" },
];

const toneClasses: Record<NotificationTone, { icon: string; badge: string; card: string }> = {
  cyan: {
    icon: "bg-cyan-100 text-cyan-700 dark:bg-cyan-300/12 dark:text-cyan-100",
    badge: "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/10 dark:text-cyan-100",
    card: "hover:border-cyan-200/80 dark:hover:border-cyan-300/18",
  },
  amber: {
    icon: "bg-amber-100 text-amber-700 dark:bg-amber-300/12 dark:text-amber-100",
    badge: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/10 dark:text-amber-100",
    card: "hover:border-amber-200/80 dark:hover:border-amber-300/18",
  },
  emerald: {
    icon: "bg-emerald-100 text-emerald-700 dark:bg-emerald-300/12 dark:text-emerald-100",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-300/16 dark:bg-emerald-300/10 dark:text-emerald-100",
    card: "hover:border-emerald-200/80 dark:hover:border-emerald-300/18",
  },
  violet: {
    icon: "bg-violet-100 text-violet-700 dark:bg-violet-300/12 dark:text-violet-100",
    badge: "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-300/16 dark:bg-violet-300/10 dark:text-violet-100",
    card: "hover:border-violet-200/80 dark:hover:border-violet-300/18",
  },
  rose: {
    icon: "bg-rose-100 text-rose-700 dark:bg-rose-300/12 dark:text-rose-100",
    badge: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-300/16 dark:bg-rose-300/10 dark:text-rose-100",
    card: "hover:border-rose-200/80 dark:hover:border-rose-300/18",
  },
};

function roleLabel(role: SystemRole) {
  if (role === "BRAND") return "Brand";
  if (role === "AGENCY") return "Agency";
  return "Creator";
}

function buildNotifications(user: CurrentUser): NotificationItem[] {
  const common: NotificationItem[] = [
    {
      id: "message-priya",
      kind: "message",
      title: "Priya replied in Inbox",
      body: "She asked for your latest rates and a quick availability window.",
      time: "8m ago",
      unread: true,
      actionLabel: "Open inbox",
      href: "/inbox",
      actor: "Priya Shah",
      tone: "cyan",
      icon: MessageSquareMore,
    },
    {
      id: "profile-proof",
      kind: "profile",
      title: "Profile proof score moved up",
      body: "Your verified signals and showcase updates improved discovery readiness.",
      time: "42m ago",
      unread: true,
      actionLabel: "Review profile",
      href: "/profile-new",
      actor: "Tierloom trust",
      tone: "emerald",
      icon: BadgeCheck,
    },
    {
      id: "payment-rules",
      kind: "payment",
      title: "Payment checkpoint ready",
      body: "A payout workflow is prepared for campaigns that move into delivery.",
      time: "Yesterday",
      unread: false,
      actor: "Finance layer",
      tone: "violet",
      icon: Wallet,
    },
  ];

  if (user.systemRole === "CREATOR") {
    return [
      {
        id: "campaign-match",
        kind: "campaign",
        title: "New campaign match closes soon",
        body: "Story of a digital Products is looking for 2 creators. Send interest while the window is open.",
        time: "Now",
        unread: true,
        actionLabel: "View campaign",
        href: "/campaigns",
        actor: "RK PVT LTD",
        tone: "rose",
        icon: Megaphone,
      },
      ...common,
      {
        id: "creator-shortlist",
        kind: "campaign",
        title: "You were added to a shortlist",
        body: "A skincare brand saved your profile for a UGC review brief.",
        time: "2d ago",
        unread: false,
        actionLabel: "See campaigns",
        href: "/campaigns",
        actor: "GlowLab",
        tone: "amber",
        icon: Sparkles,
      },
    ];
  }

  return [
    {
      id: "workspace-approval",
      kind: "workspace",
      title: "Campaign draft needs review",
      body: "A live campaign is waiting for final budget and targeting approval.",
      time: "Now",
      unread: true,
      actionLabel: "Open workspace",
      href: "/workspace",
      actor: roleLabel(user.systemRole),
      tone: "amber",
      icon: BriefcaseBusiness,
    },
    {
      id: "creator-interest",
      kind: "campaign",
      title: "New creator interest received",
      body: "A verified creator sent interest with a strong content-style fit.",
      time: "19m ago",
      unread: true,
      actionLabel: "Review workspace",
      href: "/workspace",
      actor: "Creator marketplace",
      tone: "cyan",
      icon: UserPlus,
    },
    ...common,
  ];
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
          {actions ? <div className="mt-5 flex justify-center gap-2">{actions}</div> : null}
        </section>
      </div>
    </main>
  );
}

function NotificationCard({
  item,
  onMarkRead,
}: {
  item: NotificationItem;
  onMarkRead: (id: string) => void;
}) {
  const tone = toneClasses[item.tone];
  const Icon = item.icon;

  return (
    <article
      className={cn(
        "group rounded-[1.2rem] border border-slate-200/70 bg-white/86 p-3.5 shadow-[0_14px_38px_rgba(2,6,23,0.07)] transition hover:-translate-y-0.5 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.06]",
        tone.card,
        item.unread && "border-slate-300 bg-white dark:border-white/16",
      )}
    >
      <div className="flex gap-3">
        <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-2xl", tone.icon)}>
          <Icon className="size-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={cn("rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.13em]", tone.badge)}>
              {item.kind}
            </span>
            {item.unread ? (
              <span className="rounded-full bg-slate-950 px-2 py-0.5 text-[0.65rem] font-semibold text-white dark:bg-white dark:text-slate-950">
                New
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Clock3 className="size-3" />
              {item.time}
            </span>
          </div>

          <h2 className="mt-2 text-sm font-semibold text-slate-950 dark:text-white">
            {item.title}
          </h2>
          <p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-600 dark:text-slate-300">
            {item.body}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              From <span className="text-slate-800 dark:text-slate-200">{item.actor}</span>
            </p>

            <div className="flex gap-2">
              {item.unread ? (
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
              {item.href && item.actionLabel ? (
                <Button
                  asChild
                  size="sm"
                  className="h-8 rounded-full bg-slate-950 px-3 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                >
                  <Link href={item.href}>
                    {item.actionLabel}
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

export function NotificationsPage() {
  const router = useRouter();
  const [state, setState] = useState<NotificationsState>({ status: "loading" });
  const [activeFilter, setActiveFilter] = useState<NotificationFilter>("ALL");
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const current = await resolveCurrentUserSession();

        if (!current) {
          if (active) {
            setState({ status: "unauthenticated" });
          }
          return;
        }

        if (active) {
          setState({
            status: "ready",
            session: current.session,
            user: current.user,
          });
        }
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

    void bootstrap();

    return () => {
      active = false;
    };
  }, []);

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

  const notifications = buildNotifications(state.user).map((item) => ({
    ...item,
    unread: item.unread && !readIds.has(item.id),
  }));
  const unreadCount = notifications.filter((item) => item.unread).length;
  const actionCount = notifications.filter((item) => item.href && item.actionLabel).length;
  const filteredNotifications = notifications.filter((item) => {
    if (activeFilter === "UNREAD") return item.unread;
    if (activeFilter === "ACTION") return Boolean(item.href && item.actionLabel);
    return true;
  });
  const filterCounts: Record<NotificationFilter, number> = {
    ALL: notifications.length,
    UNREAD: unreadCount,
    ACTION: actionCount,
  };

  function markRead(id: string) {
    startTransition(() => {
      setReadIds((current) => new Set(current).add(id));
    });
  }

  function markAllRead() {
    startTransition(() => {
      setReadIds(new Set(notifications.map((item) => item.id)));
    });
  }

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
                Campaign movement, replies, trust signals, and workflow updates for{" "}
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
              onClick={markAllRead}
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
            {filteredNotifications.length ? (
              filteredNotifications.map((item) => (
                <NotificationCard
                  key={item.id}
                  item={item}
                  onMarkRead={markRead}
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
                  This filter is clear. New campaign, inbox, and workflow updates will land here.
                </p>
              </section>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
