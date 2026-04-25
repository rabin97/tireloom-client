"use client";

import {
  Archive,
  ChevronLeft,
  LogOut,
  MessageSquareMore,
  Search,
  Send,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  memo,
  startTransition,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useReducer,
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
import { getOnboardingHref, hasCompletedOnboarding } from "@/features/auth/utils";
import {
  buildInboxExperience,
  formatConversationTime,
  formatMessageTime,
  type InboxConversation,
  type InboxExperience,
  type InboxMessage,
} from "@/features/inbox/data";
import { clearTokens } from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";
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
  { id: "ARCHIVED", label: "Archived" },
] as const;

type InboxFilter = (typeof filters)[number]["id"];

type InboxStoreState = {
  activeConversationId: string;
  conversations: InboxConversation[];
};

type InboxAction =
  | { type: "select"; conversationId: string }
  | { type: "send"; conversationId: string; message: InboxMessage }
  | { type: "receive"; conversationId: string; message: InboxMessage }
  | { type: "toggleMute"; conversationId: string }
  | { type: "toggleArchive"; conversationId: string };

const CHAT_ROW_HEIGHT = 108;
const CHAT_OVERSCAN = 5;
const MESSAGE_INPUT_MAX_LINES = 6;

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

function inboxReducer(state: InboxStoreState, action: InboxAction): InboxStoreState {
  if (action.type === "select") {
    return {
      ...state,
      activeConversationId: action.conversationId,
      conversations: state.conversations.map((conversation) =>
        conversation.id === action.conversationId
          ? { ...conversation, unreadCount: 0 }
          : conversation,
      ),
    };
  }

  if (action.type === "toggleMute") {
    return {
      ...state,
      conversations: state.conversations.map((conversation) =>
        conversation.id === action.conversationId
          ? { ...conversation, isMuted: !conversation.isMuted }
          : conversation,
      ),
    };
  }

  if (action.type === "toggleArchive") {
    return {
      ...state,
      conversations: state.conversations.map((conversation) =>
        conversation.id === action.conversationId
          ? {
              ...conversation,
              isArchived: !conversation.isArchived,
              unreadCount:
                conversation.id === state.activeConversationId ? 0 : conversation.unreadCount,
            }
          : conversation,
      ),
    };
  }

  if (action.type === "send" || action.type === "receive") {
    const isIncoming = action.type === "receive";

    return {
      ...state,
      conversations: state.conversations.map((conversation) => {
        if (conversation.id !== action.conversationId) {
          return conversation;
        }

        return {
          ...conversation,
          isArchived: false,
          lastActivityAt: action.message.sentAt,
          preview: action.message.body,
          needsReply: isIncoming,
          unreadCount:
            isIncoming && conversation.id !== state.activeConversationId
              ? conversation.unreadCount + 1
              : 0,
          messages: [...conversation.messages, action.message],
        };
      }),
    };
  }

  return state;
}

function matchFilter(conversation: InboxConversation, filter: InboxFilter) {
  if (filter === "UNREAD") {
    return conversation.unreadCount > 0 && !conversation.isArchived;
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

  const haystack = [conversation.participant.name, conversation.participant.handle]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query.toLowerCase());
}

function sortConversations(conversations: InboxConversation[]) {
  return [...conversations].sort((left, right) => right.lastActivityAt - left.lastActivityAt);
}

function buildSimulatedIncomingMessage(conversation: InboxConversation, turn: number): InboxMessage {
  const signal = conversation.sharedSignals[turn % Math.max(1, conversation.sharedSignals.length)];
  const topic = signal ? signal.toLowerCase() : "the next step";
  let body = `Quick update on ${topic}. I can share the next detail shortly.`;

  if (conversation.participant.role === "BRAND") {
    body = `Thanks for the quick turnaround. We are reviewing ${topic} now and should have a tighter answer soon.`;
  } else if (conversation.participant.role === "AGENCY") {
    body = `I am lining this up against ${topic} and will send the cleanest next step in a bit.`;
  } else if (conversation.participant.role === "CREATOR") {
    body = `Saw this. I am adjusting around ${topic} and will send the update back soon.`;
  }

  return {
    id: createMessageId(),
    sender: "THEM",
    body,
    sentAt: Date.now(),
  };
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
      <div className="relative mx-auto flex min-h-[calc(100dvh-56px)] w-full max-w-6xl items-center px-6 py-12 lg:px-8">
        <div className="grid w-full max-w-7xl gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center ">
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
                label: "Fast handoff",
                title: "The inbox stays readable even when thread count climbs.",
              },
              {
                label: "Context first",
                title: "Identity, timing, and message history stay visible in one place.",
              },
              {
                label: "Composer fixed",
                title: "Single-line input by default, then grows only when it needs to.",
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

const MessageBubble = memo(function MessageBubble({
  message,
}: {
  message: InboxMessage;
}) {
  const mine = message.sender === "ME";

  return (
    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl border px-4 py-3 text-sm sm:max-w-[72%]",
          mine
            ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950"
            : "border-slate-200 bg-white text-slate-900 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100",
        )}
      >
        <p className="whitespace-pre-wrap leading-6">{message.body}</p>
        <div
          className={cn(
            "mt-2 flex items-center gap-2 text-[0.72rem]",
            mine ? "text-white/70 dark:text-slate-600" : "text-slate-500 dark:text-slate-400",
          )}
        >
          <span>{formatMessageTime(message.sentAt)}</span>
          {mine && message.delivery ? <span className="capitalize">{message.delivery}</span> : null}
        </div>
      </div>
    </div>
  );
});

function ChatAvatar({ conversation }: { conversation: InboxConversation }) {
  return (
    <Avatar size="lg" className="border border-slate-200 dark:border-white/10">
      <AvatarFallback className="font-semibold text-slate-900 dark:text-white">
        {getInitials(conversation.participant.name)}
      </AvatarFallback>
    </Avatar>
  );
}

const ChatItem = memo(function ChatItem({
  conversation,
  active,
  onSelect,
}: {
  conversation: InboxConversation;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex h-[100px] w-full items-start gap-3 border-b border-slate-200 px-4 py-3 text-left transition last:border-b-0 dark:border-white/10",
        active
          ? "bg-slate-100/90 dark:bg-white/[0.06]"
          : "bg-white hover:bg-slate-50 dark:bg-slate-950 dark:hover:bg-white/[0.03]",
      )}
    >
      <Avatar size="default" className="border border-slate-200 dark:border-white/10">
        <AvatarFallback className="font-semibold text-slate-900 dark:text-white">
          {getInitials(conversation.participant.name)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
              {conversation.participant.name}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {conversation.participant.handle}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-[0.68rem] text-slate-500 dark:text-slate-400">
              {formatConversationTime(conversation.lastActivityAt)}
            </span>
            {conversation.unreadCount > 0 ? (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-slate-900 px-1.5 py-0.5 text-[0.65rem] font-semibold text-white dark:bg-white dark:text-slate-950">
                {conversation.unreadCount}
              </span>
            ) : null}
          </div>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-600 dark:text-slate-300">
          {conversation.preview}
        </p>
      </div>
    </button>
  );
});

function ChatList({
  conversations,
  activeConversationId,
  onSelectConversation,
}: {
  conversations: InboxConversation[];
  activeConversationId: string;
  onSelectConversation: (conversationId: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [scrollTop, setScrollTop] = useState(0);

  useEffect(() => {
    const element = containerRef.current;

    if (!element) {
      return;
    }

    const measure = () => setViewportHeight(element.clientHeight);
    measure();

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(element);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  const totalHeight = conversations.length * CHAT_ROW_HEIGHT;
  const visibleCount = Math.max(1, Math.ceil(viewportHeight / CHAT_ROW_HEIGHT));
  const startIndex = Math.max(0, Math.floor(scrollTop / CHAT_ROW_HEIGHT) - CHAT_OVERSCAN);
  const endIndex = Math.min(
    conversations.length,
    startIndex + visibleCount + CHAT_OVERSCAN * 2,
  );
  const visibleConversations = conversations.slice(startIndex, endIndex);

  return (
    <div
      ref={containerRef}
      className="min-h-0 flex-1 overflow-y-auto bg-white dark:bg-slate-950"
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
    >
      <div style={{ height: totalHeight || 0, position: "relative" }}>
        {visibleConversations.map((conversation, index) => {
          const rowIndex = startIndex + index;

          return (
            <div
              key={conversation.id}
              className="absolute inset-x-0"
              style={{
                top: rowIndex * CHAT_ROW_HEIGHT,
                height: CHAT_ROW_HEIGHT,
              }}
            >
              <ChatItem
                conversation={conversation}
                active={conversation.id === activeConversationId}
                onSelect={() => onSelectConversation(conversation.id)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MessageInput({
  value,
  onChange,
  onSend,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  placeholder: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const resizeComposer = useEffectEvent(() => {
    const element = textareaRef.current;

    if (!element) {
      return;
    }

    const lineHeight = Number.parseFloat(window.getComputedStyle(element).lineHeight) || 24;
    const maxHeight = lineHeight * MESSAGE_INPUT_MAX_LINES;

    element.style.height = "0px";
    element.style.height = `${Math.min(element.scrollHeight, maxHeight)}px`;
    element.style.overflowY = element.scrollHeight > maxHeight ? "auto" : "hidden";
  });

  useEffect(() => {
    resizeComposer();
  }, [resizeComposer, value]);

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  }

  return (
    <div className="mt-auto border-t border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-950">
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-slate-900">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="block max-h-[9rem] w-full resize-none bg-transparent text-sm leading-6 text-slate-950 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-[0.75rem] text-slate-500 dark:text-slate-400">
            Enter to send · Shift+Enter for new line
          </p>
          <Button type="button" size="sm" onClick={onSend} disabled={!value.trim()}>
            <Send className="size-4" />
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}

function ChatWindow({
  conversation,
  draft,
  onDraftChange,
  onSend,
  onBack,
  onToggleMute,
  onToggleArchive,
}: {
  conversation: InboxConversation | null;
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: () => void;
  onBack: () => void;
  onToggleMute: () => void;
  onToggleArchive: () => void;
}) {
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const wasNearBottomRef = useRef(true);
  const lastConversationIdRef = useRef<string | null>(null);
  const lastMessageCountRef = useRef(0);

  const scrollToBottom = useEffectEvent((behavior: ScrollBehavior) => {
    const element = messagesRef.current;

    if (!element) {
      return;
    }

    element.scrollTo({
      top: element.scrollHeight,
      behavior,
    });
  });

  useEffect(() => {
    const element = messagesRef.current;

    if (!element) {
      return;
    }

    const handleScroll = () => {
      const distanceFromBottom =
        element.scrollHeight - element.scrollTop - element.clientHeight;
      wasNearBottomRef.current = distanceFromBottom < 96;
    };

    handleScroll();
    element.addEventListener("scroll", handleScroll);

    return () => {
      element.removeEventListener("scroll", handleScroll);
    };
  }, [conversation?.id]);

  useEffect(() => {
    if (!conversation) {
      lastConversationIdRef.current = null;
      lastMessageCountRef.current = 0;
      return;
    }

    const previousConversationId = lastConversationIdRef.current;
    const previousMessageCount = lastMessageCountRef.current;
    const messageCount = conversation.messages.length;
    const conversationChanged = previousConversationId !== conversation.id;

    if (conversationChanged) {
      scrollToBottom("auto");
    } else if (messageCount > previousMessageCount && wasNearBottomRef.current) {
      scrollToBottom("smooth");
    }

    lastConversationIdRef.current = conversation.id;
    lastMessageCountRef.current = messageCount;
  }, [conversation, scrollToBottom]);

  if (!conversation) {
    return (
      <section className="flex h-full min-h-[420px] flex-1 items-center justify-center bg-white dark:bg-slate-950">
        <div className="max-w-sm px-6 text-center">
          <p className="text-lg font-semibold text-slate-950 dark:text-white">
            Select a conversation
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Pick a thread from the left to open the active chat view.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="flex h-full min-h-[420px] min-w-0 flex-1 flex-col overflow-hidden bg-white dark:bg-slate-950">
      <header className="border-b border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-950">
        <div className="flex items-start gap-3">
          <Button type="button" size="icon-sm" variant="ghost" className="lg:hidden" onClick={onBack}>
            <ChevronLeft className="size-4" />
          </Button>

          <ChatAvatar conversation={conversation} />

          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-semibold text-slate-950 dark:text-white">
              {conversation.participant.name}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>{conversation.participant.handle}</span>
              <span>{conversation.participant.location}</span>
              <span>{conversation.participant.responseLabel}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button type="button" size="sm" variant="outline" onClick={onToggleMute}>
              {conversation.isMuted ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
              {conversation.isMuted ? "Unmute" : "Mute"}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={onToggleArchive}>
              <Archive className="size-4" />
              {conversation.isArchived ? "Restore" : "Archive"}
            </Button>
          </div>
        </div>
      </header>

      <div ref={messagesRef} className="min-h-0 flex-1 overflow-y-auto bg-slate-50/70 p-4 dark:bg-slate-950">
        <div className="space-y-4">
          {conversation.messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
        </div>
      </div>

      <MessageInput
        value={draft}
        onChange={onDraftChange}
        onSend={onSend}
        placeholder="Write a message"
      />
    </section>
  );
}

function InboxLayout({ experience }: { experience: InboxExperience }) {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<InboxFilter>("ALL");
  const [draft, setDraft] = useState("");
  const [showThreadOnMobile, setShowThreadOnMobile] = useState(false);
  const deferredQuery = useDeferredValue(query.trim());
  const [store, dispatch] = useReducer(inboxReducer, {
    activeConversationId: experience.conversations[0]?.id ?? "",
    conversations: experience.conversations,
  });
  const realtimeTickRef = useRef(0);
  const pendingReplyTimeoutsRef = useRef<number[]>([]);

  const orderedConversations = sortConversations(store.conversations);
  const filteredConversations = orderedConversations.filter(
    (conversation) =>
      matchFilter(conversation, activeFilter) && matchQuery(conversation, deferredQuery),
  );
  const activeConversation =
    orderedConversations.find((conversation) => conversation.id === store.activeConversationId) ?? null;

  useEffect(() => {
    if (!filteredConversations.length || filteredConversations.some((chat) => chat.id === store.activeConversationId)) {
      return;
    }

    dispatch({ type: "select", conversationId: filteredConversations[0].id });
  }, [filteredConversations, store.activeConversationId]);

  const scheduleSimulatedReply = useEffectEvent((conversationId: string) => {
    const timeout = window.setTimeout(() => {
      const conversation = store.conversations.find((item) => item.id === conversationId);

      if (!conversation || conversation.isArchived) {
        return;
      }

      dispatch({
        type: "receive",
        conversationId,
        message: buildSimulatedIncomingMessage(conversation, realtimeTickRef.current++),
      });
    }, 1400);

    pendingReplyTimeoutsRef.current.push(timeout);
  });

  useEffect(() => {
    const interval = window.setInterval(() => {
      const candidates = sortConversations(store.conversations).filter(
        (conversation) => !conversation.isArchived && conversation.id !== store.activeConversationId,
      );

      if (!candidates.length) {
        return;
      }

      const conversation = candidates[realtimeTickRef.current % candidates.length];
      realtimeTickRef.current += 1;

      dispatch({
        type: "receive",
        conversationId: conversation.id,
        message: buildSimulatedIncomingMessage(conversation, realtimeTickRef.current),
      });
    }, 18000);

    return () => {
      window.clearInterval(interval);
    };
  }, [store.activeConversationId, store.conversations]);

  useEffect(() => {
    return () => {
      pendingReplyTimeoutsRef.current.forEach((timeout) => window.clearTimeout(timeout));
    };
  }, []);

  function openConversation(conversationId: string) {
    startTransition(() => {
      dispatch({ type: "select", conversationId });
      setShowThreadOnMobile(true);
      setDraft("");
    });
  }

  function sendMessage() {
    if (!activeConversation) {
      return;
    }

    const body = draft.trim();

    if (!body) {
      return;
    }

    dispatch({
      type: "send",
      conversationId: activeConversation.id,
      message: {
        id: createMessageId(),
        sender: "ME",
        body,
        sentAt: Date.now(),
        delivery: "sent",
      },
    });
    setDraft("");
    scheduleSimulatedReply(activeConversation.id);
  }

  return (
    <main
      className="app-shell"
      style={{ minHeight: 0, height: "calc(100dvh - 40px)", background: "transparent" , overflow: "hidden" }}
    >
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      <div className="relative h-full overflow-hidden p-3 sm:p-4">
        <div className="mx-auto flex h-full max-w-7xl min-w-0">
          <div className="grid min-h-0 min-w-0 flex-1 overflow-hidden rounded-t-sm border border-slate-200 bg-white shadow-[0_18px_48px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-slate-950 dark:shadow-[0_24px_64px_rgba(2,6,23,0.28)] lg:grid-cols-[minmax(320px,0.92fr)_minmax(0,2.08fr)]">
            <aside
              className={cn(
                "min-h-0 min-w-0 overflow-hidden bg-white dark:bg-slate-950",
                showThreadOnMobile ? "hidden lg:flex" : "flex",
                "flex-col",
              )}
            >
              <div className="border-b border-slate-200 p-4 dark:border-white/10">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                      {experience.roleLabel}
                    </p>
                    <h1 className="mt-1 text-xl font-semibold text-slate-950 dark:text-white">
                      Inbox
                    </h1>
                  </div>
                  <span className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                    {orderedConversations.filter((conversation) => !conversation.isArchived).length} active
                  </span>
                </div>

                <label className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 dark:border-white/10">
                  <Search className="size-4 text-slate-500 dark:text-slate-400" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by name or username"
                    className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
                  />
                </label>

                <div className="mt-3 flex gap-2 overflow-x-auto">
                  {filters.map((filter) => (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setActiveFilter(filter.id)}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-sm transition",
                        activeFilter === filter.id
                          ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950"
                          : "border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300",
                      )}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredConversations.length ? (
                <ChatList
                  conversations={filteredConversations}
                  activeConversationId={activeConversation?.id ?? ""}
                  onSelectConversation={openConversation}
                />
              ) : (
                <div className="flex flex-1 items-center justify-center p-6 text-center">
                  <div>
                    <p className="text-base font-semibold text-slate-950 dark:text-white">
                      {experience.emptyStateTitle}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {experience.emptyStateBody}
                    </p>
                  </div>
                </div>
              )}
            </aside>

            <div
              className={cn(
                "min-h-0 min-w-0 bg-white lg:border-l lg:border-slate-200 dark:bg-slate-950 dark:lg:border-white/10",
                !showThreadOnMobile ? "hidden lg:block" : "block",
              )}
            >
              <ChatWindow
                conversation={activeConversation}
                draft={draft}
                onDraftChange={setDraft}
                onSend={sendMessage}
                onBack={() => setShowThreadOnMobile(false)}
                onToggleMute={() =>
                  activeConversation &&
                  dispatch({ type: "toggleMute", conversationId: activeConversation.id })
                }
                onToggleArchive={() =>
                  activeConversation &&
                  dispatch({ type: "toggleArchive", conversationId: activeConversation.id })
                }
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function InboxRoom({ experience }: { experience: InboxExperience }) {
  return <InboxLayout experience={experience} />;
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

        let message = "We couldn't open the inbox right now. Please try again in a moment.";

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
          <Button type="button">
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
          <Button asChild>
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
            <Button asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild variant="outline">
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
            <Button type="button" onClick={() => router.refresh()}>
              Try again
            </Button>
            <Button type="button" variant="outline" onClick={handleSignOut}>
              <LogOut className="size-4" />
              Sign out
            </Button>
          </>
        }
      />
    );
  }

  return <InboxRoom experience={buildInboxExperience(state.user)} />;
}
