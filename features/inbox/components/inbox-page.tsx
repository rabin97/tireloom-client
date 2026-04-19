"use client";

import {
  Archive,
  Bell,
  ChevronLeft,
  LogOut,
  MessageSquareMore,
  Search,
  Send,
  ShieldCheck,
  Volume2,
  VolumeX,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/features/auth/api";
import { resolveCurrentUserSession, signOutEverywhere } from "@/features/auth/client-session";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import { clearTokens } from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";
import { getOnboardingHref, hasCompletedOnboarding } from "@/features/auth/utils";
import {
  buildInboxExperience,
  buildInboxMetrics,
  formatConversationTime,
  formatMessageTime,
  type InboxConversation,
  type InboxExperience,
  type InboxMessage,
} from "@/features/inbox/data";
import { cn } from "@/lib/utils";

type InboxState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

const filters = [
  { id: "ALL", label: "All" },
  { id: "UNREAD", label: "Unread" },
  { id: "ACTIVE", label: "Deal-linked" },
  { id: "NEEDS_REPLY", label: "Needs reply" },
  { id: "ARCHIVED", label: "Archived" },
] as const;

type InboxFilter = (typeof filters)[number]["id"];

const toneStyles = {
  cyan: {
    badge:
      "border-cyan-300/30 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/18 dark:bg-cyan-300/12 dark:text-cyan-50",
    soft:
      "border-cyan-200/70 bg-cyan-50/80 text-cyan-700 dark:border-cyan-300/14 dark:bg-cyan-300/10 dark:text-cyan-50",
    bubble:
      "border-cyan-200/70 bg-cyan-50/80 text-slate-900 dark:border-cyan-300/14 dark:bg-cyan-300/10 dark:text-white",
    icon:
      "bg-cyan-50 text-cyan-700 ring-cyan-200/70 dark:bg-cyan-300/12 dark:text-cyan-50 dark:ring-cyan-300/14",
    card:
      "border-cyan-200/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(236,254,255,0.92))] dark:border-cyan-300/14 dark:bg-[linear-gradient(180deg,rgba(5,24,33,0.82),rgba(4,15,26,0.9))]",
  },
  amber: {
    badge:
      "border-amber-300/30 bg-amber-300/10 text-amber-700 dark:border-amber-300/18 dark:bg-amber-300/12 dark:text-amber-50",
    soft:
      "border-amber-200/70 bg-amber-50/80 text-amber-700 dark:border-amber-300/14 dark:bg-amber-300/10 dark:text-amber-50",
    bubble:
      "border-amber-200/70 bg-amber-50/80 text-slate-900 dark:border-amber-300/14 dark:bg-amber-300/10 dark:text-white",
    icon:
      "bg-amber-50 text-amber-700 ring-amber-200/70 dark:bg-amber-300/12 dark:text-amber-50 dark:ring-amber-300/14",
    card:
      "border-amber-200/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,251,235,0.92))] dark:border-amber-300/14 dark:bg-[linear-gradient(180deg,rgba(34,24,8,0.82),rgba(24,16,6,0.9))]",
  },
  emerald: {
    badge:
      "border-emerald-300/30 bg-emerald-300/10 text-emerald-700 dark:border-emerald-300/18 dark:bg-emerald-300/12 dark:text-emerald-50",
    soft:
      "border-emerald-200/70 bg-emerald-50/80 text-emerald-700 dark:border-emerald-300/14 dark:bg-emerald-300/10 dark:text-emerald-50",
    bubble:
      "border-emerald-200/70 bg-emerald-50/80 text-slate-900 dark:border-emerald-300/14 dark:bg-emerald-300/10 dark:text-white",
    icon:
      "bg-emerald-50 text-emerald-700 ring-emerald-200/70 dark:bg-emerald-300/12 dark:text-emerald-50 dark:ring-emerald-300/14",
    card:
      "border-emerald-200/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(236,253,245,0.92))] dark:border-emerald-300/14 dark:bg-[linear-gradient(180deg,rgba(5,29,20,0.82),rgba(4,18,13,0.9))]",
  },
  violet: {
    badge:
      "border-violet-300/30 bg-violet-300/10 text-violet-700 dark:border-violet-300/18 dark:bg-violet-300/12 dark:text-violet-50",
    soft:
      "border-violet-200/70 bg-violet-50/80 text-violet-700 dark:border-violet-300/14 dark:bg-violet-300/10 dark:text-violet-50",
    bubble:
      "border-violet-200/70 bg-violet-50/80 text-slate-900 dark:border-violet-300/14 dark:bg-violet-300/10 dark:text-white",
    icon:
      "bg-violet-50 text-violet-700 ring-violet-200/70 dark:bg-violet-300/12 dark:text-violet-50 dark:ring-violet-300/14",
    card:
      "border-violet-200/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(245,243,255,0.92))] dark:border-violet-300/14 dark:bg-[linear-gradient(180deg,rgba(23,14,39,0.82),rgba(14,10,28,0.9))]",
  },
  rose: {
    badge:
      "border-rose-300/30 bg-rose-300/10 text-rose-700 dark:border-rose-300/18 dark:bg-rose-300/12 dark:text-rose-50",
    soft:
      "border-rose-200/70 bg-rose-50/80 text-rose-700 dark:border-rose-300/14 dark:bg-rose-300/10 dark:text-rose-50",
    bubble:
      "border-rose-200/70 bg-rose-50/80 text-slate-900 dark:border-rose-300/14 dark:bg-rose-300/10 dark:text-white",
    icon:
      "bg-rose-50 text-rose-700 ring-rose-200/70 dark:bg-rose-300/12 dark:text-rose-50 dark:ring-rose-300/14",
    card:
      "border-rose-200/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,241,242,0.92))] dark:border-rose-300/14 dark:bg-[linear-gradient(180deg,rgba(38,14,24,0.82),rgba(24,10,16,0.9))]",
  },
} as const;

const roleIcons = {
  CREATOR: MessageSquareMore,
  BRAND: ShieldCheck,
  AGENCY: Bell,
} as const;

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function createMessageId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `message-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function StatePage({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-[calc(100vh-56px)] w-full max-w-6xl items-center px-6 py-12 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <section className="space-y-6">
            <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
              {eyebrow}
            </div>
            <div className="space-y-4">
              <h1 className="font-heading max-w-3xl text-5xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-6xl">
                {title}
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                {description}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">{actions}</div>
          </section>

          <section className="grid gap-4 rounded-[2.3rem] border border-slate-200/70 bg-white/80 p-5 shadow-[0_40px_120px_rgba(2,6,23,0.14)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] sm:grid-cols-2">
            {[
              {
                label: "Direct only",
                title: "Every message room stays one-to-one so ownership never gets fuzzy.",
              },
              {
                label: "Trust aware",
                title: "Profiles, response habits, and active deal context stay visible while you talk.",
              },
              {
                label: "Role ready",
                title: "Creators, brands, and agencies all get the same room shape but different operating gravity.",
              },
              {
                label: "Inbox first",
                title: "This is where relationship momentum lives between discovery and delivery.",
              },
            ].map((item) => (
              <article key={item.label} className="rounded-[1.7rem] app-deep-card p-5">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  {item.label}
                </p>
                <p className="mt-3 font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  {item.title}
                </p>
              </article>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
  tone: keyof typeof toneStyles;
}) {
  return (
    <article className={cn("rounded-[1.6rem] border p-4 shadow-[0_18px_48px_rgba(15,23,42,0.08)]", toneStyles[tone].card)}>
      <div className="flex items-center justify-between gap-3">
        <span className={cn("inline-flex size-10 items-center justify-center rounded-2xl ring-1", toneStyles[tone].icon)}>
          <Icon className="size-4" />
        </span>
        <span className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
          {label}
        </span>
      </div>
      <p className="mt-4 font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
        {value}
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{detail}</p>
    </article>
  );
}

function RoleChip({
  label,
  tone,
}: {
  label: string;
  tone: keyof typeof toneStyles;
}) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold tracking-[0.14em] uppercase", toneStyles[tone].badge)}>
      {label}
    </span>
  );
}

function ThreadChip({
  label,
  tone,
}: {
  label: string;
  tone: keyof typeof toneStyles;
}) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-[0.72rem] font-medium", toneStyles[tone].soft)}>
      {label}
    </span>
  );
}

function ParticipantAvatar({
  name,
  tone,
  role,
  size = "default",
}: {
  name: string;
  tone: keyof typeof toneStyles;
  role: keyof typeof roleIcons;
  size?: "sm" | "default" | "lg";
}) {
  const Icon = roleIcons[role];

  return (
    <Avatar size={size} className={cn("ring-2 ring-white/80 dark:ring-slate-900/80", toneStyles[tone].icon)}>
      <AvatarFallback className="relative font-semibold text-slate-950 dark:text-white">
        {getInitials(name)}
        <span className="absolute -bottom-0.5 -right-0.5 inline-flex size-4 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm dark:bg-slate-950 dark:text-slate-200">
          <Icon className="size-2.5" />
        </span>
      </AvatarFallback>
    </Avatar>
  );
}

function MessageBubble({
  message,
  tone,
}: {
  message: InboxMessage;
  tone: keyof typeof toneStyles;
}) {
  const mine = message.sender === "ME";

  return (
    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-[1.6rem] border px-4 py-3 shadow-[0_16px_40px_rgba(15,23,42,0.08)] sm:max-w-[75%]",
          mine
            ? "border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950"
            : toneStyles[tone].bubble,
        )}
      >
        {message.artifactLabel ? (
          <span
            className={cn(
              "mb-2 inline-flex rounded-full border px-2.5 py-1 text-[0.68rem] font-medium",
              mine
                ? "border-white/20 bg-white/10 text-white/80 dark:border-slate-300/40 dark:bg-slate-200/70 dark:text-slate-700"
                : toneStyles[tone].soft,
            )}
          >
            {message.artifactLabel}
          </span>
        ) : null}
        <p className="text-sm leading-6">{message.body}</p>
        <div
          className={cn(
            "mt-3 flex items-center gap-2 text-[0.7rem]",
            mine ? "text-white/70 dark:text-slate-600" : "text-slate-500 dark:text-slate-400",
          )}
        >
          <span>{formatMessageTime(message.sentAt)}</span>
          {mine && message.delivery ? <span className="capitalize">{message.delivery}</span> : null}
        </div>
      </div>
    </div>
  );
}

function ConversationCard({
  conversation,
  active,
  onSelect,
}: {
  conversation: InboxConversation;
  active: boolean;
  onSelect: () => void;
}) {
  const tone = conversation.participant.tone;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "w-full rounded-[1.75rem] border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/40",
        active
          ? "border-slate-900 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.12)] dark:border-white dark:bg-white/[0.06]"
          : "border-slate-200/70 bg-white/72 hover:border-slate-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.05]",
      )}
    >
      <div className="flex items-start gap-3">
        <ParticipantAvatar
          name={conversation.participant.name}
          role={conversation.participant.role}
          tone={tone}
          size="default"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                  {conversation.participant.name}
                </p>
                {conversation.unreadCount > 0 ? (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-slate-950 px-1.5 py-0.5 text-[0.68rem] font-semibold text-white dark:bg-white dark:text-slate-950">
                    {conversation.unreadCount}
                  </span>
                ) : null}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <RoleChip label={conversation.participant.roleLabel} tone={tone} />
                <ThreadChip label={conversation.stageLabel} tone={conversation.stageTone} />
                {conversation.isMuted ? <ThreadChip label="Muted" tone="rose" /> : null}
              </div>
            </div>

            <span className="shrink-0 text-[0.72rem] font-medium text-slate-400 dark:text-slate-500">
              {formatConversationTime(conversation.lastActivityAt)}
            </span>
          </div>

          <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {conversation.preview}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {conversation.contextBadges.slice(0, 3).map((badge) => (
              <span
                key={badge}
                className="inline-flex rounded-full border border-slate-200/70 bg-slate-50/80 px-2.5 py-1 text-[0.72rem] text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>
    </button>
  );
}

function matchFilter(conversation: InboxConversation, filter: InboxFilter) {
  if (filter === "UNREAD") {
    return conversation.unreadCount > 0 && !conversation.isArchived;
  }

  if (filter === "ACTIVE") {
    return conversation.hasActiveDeal && !conversation.isArchived;
  }

  if (filter === "NEEDS_REPLY") {
    return conversation.needsReply && !conversation.isArchived;
  }

  if (filter === "ARCHIVED") {
    return conversation.isArchived;
  }

  return !conversation.isArchived;
}

function matchQuery(conversation: InboxConversation, query: string) {
  if (!query) {
    return true;
  }

  const haystack = [
    conversation.participant.name,
    conversation.participant.handle,
    conversation.participant.tagline,
    conversation.preview,
    conversation.stageLabel,
    ...conversation.contextBadges,
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query.toLowerCase());
}

function InboxRoom({
  user,
  experience,
}: {
  user: CurrentUser;
  experience: InboxExperience;
}) {
  const [conversations, setConversations] = useState<InboxConversation[]>(experience.conversations);
  const [activeFilter, setActiveFilter] = useState<InboxFilter>("ALL");
  const [query, setQuery] = useState("");
  const [selectedConversationId, setSelectedConversationId] = useState(
    experience.conversations[0]?.id ?? "",
  );
  const [draft, setDraft] = useState("");
  const [showThreadOnMobile, setShowThreadOnMobile] = useState(false);
  const deferredQuery = useDeferredValue(query.trim());
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);

  const orderedConversations = [...conversations].sort(
    (left, right) => right.lastActivityAt - left.lastActivityAt,
  );
  const filteredConversations = orderedConversations.filter(
    (conversation) =>
      matchFilter(conversation, activeFilter) && matchQuery(conversation, deferredQuery),
  );
  const isFiltering = activeFilter !== "ALL" || Boolean(deferredQuery);

  const activeConversation = isFiltering
    ? filteredConversations.find((conversation) => conversation.id === selectedConversationId) ??
      filteredConversations[0] ??
      null
    : orderedConversations.find((conversation) => conversation.id === selectedConversationId) ??
      orderedConversations[0] ??
      null;

  const metrics = buildInboxMetrics(user.systemRole, conversations);
  const activeConversationId = activeConversation?.id;
  const activeMessageCount = activeConversation?.messages.length ?? 0;

  const scrollThreadToEnd = useEffectEvent(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  });

  useEffect(() => {
    if (!activeConversationId) {
      return;
    }

    scrollThreadToEnd();
  }, [activeConversationId, activeMessageCount]);

  function patchConversation(
    conversationId: string,
    updater: (conversation: InboxConversation) => InboxConversation,
  ) {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === conversationId ? updater(conversation) : conversation,
      ),
    );
  }

  function openConversation(conversationId: string) {
    startTransition(() => {
      setSelectedConversationId(conversationId);
      setShowThreadOnMobile(true);
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId ? { ...conversation, unreadCount: 0 } : conversation,
        ),
      );
    });
  }

  function toggleArchive() {
    if (!activeConversation) {
      return;
    }

    patchConversation(activeConversation.id, (conversation) => ({
      ...conversation,
      isArchived: !conversation.isArchived,
      unreadCount: conversation.isArchived ? conversation.unreadCount : 0,
    }));
  }

  function toggleMute() {
    if (!activeConversation) {
      return;
    }

    patchConversation(activeConversation.id, (conversation) => ({
      ...conversation,
      isMuted: !conversation.isMuted,
    }));
  }

  function applyQuickReply(value: string) {
    setDraft(value);
    composerRef.current?.focus();
  }

  function sendMessage() {
    if (!activeConversation) {
      return;
    }

    const content = draft.trim();

    if (!content) {
      return;
    }

    const sentAt = Date.now();
    const nextMessage: InboxMessage = {
      id: createMessageId(),
      sender: "ME",
      body: content,
      sentAt,
      delivery: "sent",
    };

    setDraft("");

    startTransition(() => {
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === activeConversation.id
            ? {
                ...conversation,
                isArchived: false,
                needsReply: false,
                unreadCount: 0,
                preview: content,
                lastActivityAt: sentAt,
                messages: [...conversation.messages, nextMessage],
              }
            : conversation,
        ),
      );
      setSelectedConversationId(activeConversation.id);
    });
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      <div className="relative px-4 pb-10 pt-6 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
          <section className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_360px]">
            <div className="rounded-[2.4rem] app-panel p-6 sm:p-7">
              <div className="flex flex-col gap-6">
                <div className="space-y-4">
                  <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
                    {experience.kicker}
                  </div>
                  <div className="space-y-3">
                    <h1 className="max-w-4xl font-heading text-4xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-5xl">
                      {experience.title}
                    </h1>
                    <p className="max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-lg">
                      {experience.description}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  {metrics.map((metric) => (
                    <MetricCard
                      key={metric.label}
                      icon={metric.icon}
                      label={metric.label}
                      value={metric.value}
                      detail={metric.detail}
                      tone={metric.tone}
                    />
                  ))}
                </div>
              </div>
            </div>

            <aside className="rounded-[2.4rem] app-panel p-6 sm:p-7">
              <div className="space-y-4">
                <div className="inline-flex rounded-full border border-slate-200/70 bg-white/80 px-4 py-2 text-sm text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                  Messaging rule
                </div>
                <h2 className="font-heading text-3xl font-semibold tracking-[-0.045em] text-slate-950 dark:text-white">
                  One room, one counterpart.
                </h2>
                <p className="text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
                  This inbox is intentionally direct-only. Creators, brands, and agencies can message
                  each other one-to-one, with identity and deal context visible beside the thread.
                </p>
              </div>

              <div className="mt-6 grid gap-3">
                {[
                  "Keep the relationship layer clean and accountable.",
                  "Preserve trust context while timing, proof, and approvals move.",
                  "Make every reply feel like product work, not generic chat.",
                ].map((item) => (
                  <div
                    key={item}
                    className="rounded-[1.5rem] border border-slate-200/70 bg-white/76 p-4 text-sm leading-6 text-slate-600 shadow-[0_18px_44px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </aside>
          </section>

          <section className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)_320px]">
            <aside
              className={cn(
                "rounded-[2.2rem] app-panel p-5 xl:block",
                showThreadOnMobile ? "hidden" : "block",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                    {experience.roleLabel}
                  </p>
                  <p className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    Inbox
                  </p>
                </div>
                <div className="rounded-full border border-slate-200/70 bg-white/80 px-3 py-1.5 text-[0.72rem] text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400">
                  {orderedConversations.filter((conversation) => !conversation.isArchived).length} active
                </div>
              </div>

              <label className="app-search mt-5 flex h-11 items-center gap-3 rounded-full px-4 transition">
                <Search className="app-search-icon size-4" />
                <input
                  className="app-search-input"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search people, brands, agencies…"
                />
              </label>

              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {filters.map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setActiveFilter(filter.id)}
                    className={cn(
                      "shrink-0 rounded-full border px-3 py-2 text-sm transition",
                      activeFilter === filter.id
                        ? "border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950"
                        : "border-slate-200/70 bg-white/76 text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:text-white",
                    )}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              <div className="mt-5 space-y-3">
                {filteredConversations.length ? (
                  filteredConversations.map((conversation) => (
                    <ConversationCard
                      key={conversation.id}
                      conversation={conversation}
                      active={conversation.id === activeConversation?.id}
                      onSelect={() => openConversation(conversation.id)}
                    />
                  ))
                ) : (
                  <div className="rounded-[1.8rem] border border-dashed border-slate-300/80 bg-white/60 px-5 py-10 text-center dark:border-white/15 dark:bg-white/[0.03]">
                    <p className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {experience.emptyStateTitle}
                    </p>
                    <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                      {experience.emptyStateBody}
                    </p>
                  </div>
                )}
              </div>
            </aside>

            <section
              className={cn(
                "flex min-h-[720px] flex-col rounded-[2.2rem] app-panel",
                !showThreadOnMobile ? "hidden xl:flex" : "flex",
              )}
            >
              {activeConversation ? (
                <>
                  <header className="border-b border-slate-200/70 px-4 py-4 dark:border-white/10 sm:px-6">
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        className="rounded-full xl:hidden"
                        onClick={() => setShowThreadOnMobile(false)}
                      >
                        <ChevronLeft className="size-4" />
                      </Button>

                      <ParticipantAvatar
                        name={activeConversation.participant.name}
                        role={activeConversation.participant.role}
                        tone={activeConversation.participant.tone}
                        size="lg"
                      />

                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold text-slate-950 dark:text-white">
                          {activeConversation.participant.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.78rem] text-slate-500 dark:text-slate-400">
                          <span>{activeConversation.participant.handle}</span>
                          <span>{activeConversation.participant.location}</span>
                          <span>{activeConversation.participant.responseLabel}</span>
                        </div>
                      </div>

                      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
                        <ThreadChip
                          label={activeConversation.stageLabel}
                          tone={activeConversation.stageTone}
                        />
                        {activeConversation.hasActiveDeal ? (
                          <ThreadChip label="Deal linked" tone="emerald" />
                        ) : null}
                        {activeConversation.isMuted ? (
                          <ThreadChip label="Muted" tone="rose" />
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <RoleChip
                        label={activeConversation.participant.roleLabel}
                        tone={activeConversation.participant.tone}
                      />
                      {activeConversation.contextBadges.slice(0, 3).map((badge) => (
                        <span
                          key={badge}
                          className="inline-flex rounded-full border border-slate-200/70 bg-white/80 px-2.5 py-1 text-[0.72rem] text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400"
                        >
                          {badge}
                        </span>
                      ))}
                      <div className="ml-auto flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="rounded-full border border-slate-200/70 bg-white/78 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08]"
                          onClick={toggleMute}
                        >
                          {activeConversation.isMuted ? (
                            <Volume2 className="size-4" />
                          ) : (
                            <VolumeX className="size-4" />
                          )}
                          {activeConversation.isMuted ? "Unmute" : "Mute"}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="rounded-full border border-slate-200/70 bg-white/78 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08]"
                          onClick={toggleArchive}
                        >
                          <Archive className="size-4" />
                          {activeConversation.isArchived ? "Restore" : "Archive"}
                        </Button>
                      </div>
                    </div>
                  </header>

                  <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
                    <div className="mx-auto max-w-3xl space-y-4">
                      <div className="flex justify-center">
                        <div className="rounded-full border border-slate-200/70 bg-white/80 px-4 py-2 text-[0.72rem] text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400">
                          One-to-one room with {activeConversation.participant.name}
                        </div>
                      </div>

                      {activeConversation.messages.map((message) => (
                        <MessageBubble
                          key={message.id}
                          message={message}
                          tone={activeConversation.participant.tone}
                        />
                      ))}

                      <div ref={threadEndRef} />
                    </div>
                  </div>

                  <footer className="border-t border-slate-200/70 px-4 py-4 dark:border-white/10 sm:px-6">
                    <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
                      {activeConversation.quickReplies.map((reply) => (
                        <button
                          key={reply}
                          type="button"
                          onClick={() => applyQuickReply(reply)}
                          className={cn(
                            "shrink-0 rounded-full border px-3 py-2 text-sm transition",
                            toneStyles[activeConversation.participant.tone].soft,
                          )}
                        >
                          {reply}
                        </button>
                      ))}
                    </div>

                    <div className="rounded-[1.8rem] border border-slate-200/70 bg-white/88 p-3 shadow-[0_16px_44px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-white/[0.04]">
                      <textarea
                        ref={composerRef}
                        className="min-h-28 w-full resize-none bg-transparent text-sm leading-6 text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onKeyDown={handleComposerKeyDown}
                        placeholder={experience.composerHint}
                      />

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-[0.75rem] text-slate-500 dark:text-slate-400">
                          Enter to send, Shift + Enter for a new line.
                        </p>
                        <Button
                          type="button"
                          className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                          onClick={sendMessage}
                          disabled={!draft.trim()}
                        >
                          <Send className="size-4" />
                          Send
                        </Button>
                      </div>
                    </div>
                  </footer>
                </>
              ) : (
                <div className="flex flex-1 items-center justify-center px-6 py-20">
                  <div className="max-w-md text-center">
                    <p className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {experience.emptyStateTitle}
                    </p>
                    <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
                      {experience.emptyStateBody}
                    </p>
                  </div>
                </div>
              )}
            </section>

            <aside className="space-y-4">
              {activeConversation ? (
                <>
                  <div className="rounded-[2.2rem] app-panel p-5">
                    <div className="flex items-start gap-3">
                      <ParticipantAvatar
                        name={activeConversation.participant.name}
                        role={activeConversation.participant.role}
                        tone={activeConversation.participant.tone}
                        size="lg"
                      />
                      <div className="min-w-0">
                        <p className="text-lg font-semibold text-slate-950 dark:text-white">
                          {activeConversation.participant.name}
                        </p>
                        <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                          {activeConversation.participant.tagline}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 rounded-[1.7rem] border border-slate-200/70 bg-white/80 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                        Relationship pulse
                      </p>
                      <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                        {activeConversation.participant.trustNote}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {activeConversation.sharedSignals.map((signal) => (
                        <span
                          key={signal}
                          className="inline-flex rounded-full border border-slate-200/70 bg-white/76 px-2.5 py-1 text-[0.72rem] text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400"
                        >
                          {signal}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[2.2rem] app-panel p-5">
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                      Context rail
                    </p>
                    <div className="mt-4 space-y-3">
                      {activeConversation.contextCards.map((card) => {
                        const Icon = card.icon;

                        return (
                          <article
                            key={card.id}
                            className={cn(
                              "rounded-[1.6rem] border p-4 shadow-[0_16px_40px_rgba(15,23,42,0.08)]",
                              toneStyles[card.tone].card,
                            )}
                          >
                            <div className="flex items-start gap-3">
                              <span
                                className={cn(
                                  "inline-flex size-10 shrink-0 items-center justify-center rounded-2xl ring-1",
                                  toneStyles[card.tone].icon,
                                )}
                              >
                                <Icon className="size-4" />
                              </span>
                              <div className="min-w-0">
                                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                                  {card.label}
                                </p>
                                <p className="mt-2 font-heading text-xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
                                  {card.title}
                                </p>
                                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                                  {card.body}
                                </p>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-[2.2rem] app-panel p-6">
                  <p className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    Pick a thread to see relationship context.
                  </p>
                  <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                    The right rail is where trust, proof, and deal notes stay visible while the
                    conversation moves.
                  </p>
                </div>
              )}
            </aside>
          </section>
        </div>
      </div>
    </main>
  );
}

export function InboxPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [state, setState] = useState<InboxState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const next = await resolveCurrentUserSession();

        if (!active) {
          return;
        }

        if (!next) {
          setState({ status: "unauthenticated" });
          return;
        }

        if (!hasCompletedOnboarding(next.user, next.session.user.systemRole)) {
          setState({ status: "redirecting" });
          startTransition(() => {
            router.replace(getOnboardingHref(next.session.user.systemRole));
          });
          return;
        }

        setState({ status: "ready", session: next.session, user: next.user });
      } catch (error) {
        if (!active) {
          return;
        }

        let message =
          "We couldn't open the inbox right now. Please try again in a moment.";

        if (error instanceof ApiError) {
          message = error.message;
        } else if (error instanceof Error) {
          message = error.message;
        }

        setState({ status: "error", message });
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [router]);

  async function handleSignOut() {
    dispatch(clearTokens());
    await signOutEverywhere();
    router.replace("/login");
  }

  if (state.status === "loading") {
    return (
      <StatePage
        eyebrow="Inbox"
        title="Opening your relationship room."
        description="Loading your direct threads, trust context, and live deal motion."
        actions={
          <Button
            type="button"
            className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            <MessageSquareMore className="size-4" />
            Syncing inbox
          </Button>
        }
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <StatePage
        eyebrow="Inbox"
        title="Finishing your account setup before messages unlock."
        description="Tierloom keeps messaging tied to identity and trust, so onboarding needs to complete first."
        actions={
          <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100">
            <Link href="/pulse">Back to product home</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <StatePage
        eyebrow="Inbox"
        title="Sign in to open your direct message room."
        description="Creators, brands, and agencies can message each other here, but every room stays one-to-one and identity-aware."
        actions={
          <>
            <Button asChild className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/register">Create account</Link>
            </Button>
          </>
        }
      />
    );
  }

  if (state.status === "error") {
    return (
      <StatePage
        eyebrow="Inbox"
        title="The message room hit a snag."
        description={state.message}
        actions={
          <>
            <Button
              type="button"
              className="rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
              onClick={() => router.refresh()}
            >
              Try again
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={handleSignOut}
            >
              <LogOut className="size-4" />
              Sign out
            </Button>
          </>
        }
      />
    );
  }

  return <InboxRoom user={state.user} experience={buildInboxExperience(state.user)} />;
}
