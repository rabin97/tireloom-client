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
import type { Socket } from "socket.io-client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/features/auth/api";
import { resolveCurrentUserSession, signOutEverywhere } from "@/features/auth/client-session";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import { getOnboardingHref, hasCompletedOnboarding } from "@/features/auth/utils";
import {
  archiveConversation,
  createOrGetConversation,
  getMessages,
  listMessageableUsers,
  listConversations,
  markReadHttp,
  muteConversation,
  sendMessageHttp,
  type ApiConversation,
  type ApiMessage,
  type ApiMessageableUser,
  type ApiUser,
} from "@/features/inbox/api";
import {
  disconnectInboxSocket,
  emitMarkRead,
  emitTypingStop,
  getInboxSocket,
  joinConversation,
  leaveConversation,
  onNewMessage,
} from "@/features/inbox/ws";
import {
  formatConversationTime,
  formatMessageTime,
} from "@/features/inbox/data";
import { clearTokens } from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";
import { cn } from "@/lib/utils";

// ── Types ───────────────────────────────────────────────────────

type InboxState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      session: AuthSession;
      user: CurrentUser;
      conversations: ApiConversation[];
      people: ApiMessageableUser[];
    };

const filters = [
  { id: "ALL", label: "All" },
  { id: "UNREAD", label: "Unread" },
  { id: "ARCHIVED", label: "Archived" },
] as const;

type InboxFilter = (typeof filters)[number]["id"];

export type InboxMessage = {
  id: string;
  sender: "ME" | "THEM";
  body: string;
  sentAt: number;
  delivery?: "sent" | "delivered" | "read";
};

export type InboxConversation = {
  id: string;
  receiverId: string;
  participantName: string;
  participantHandle: string;
  participantRole: string;
  preview: string;
  lastActivityAt: number;
  unreadCount: number;
  isArchived: boolean;
  isMuted: boolean;
  messages: InboxMessage[];
  messagesLoaded: boolean;
};

type InboxDirectoryPerson = {
  id: string;
  name: string;
  handle: string;
  role: string;
  tagline: string;
};

type InboxStoreState = {
  activeConversationId: string;
  conversations: InboxConversation[];
};

type InboxAction =
  | { type: "select"; conversationId: string }
  | { type: "upsert_conversation"; conversation: InboxConversation }
  | { type: "remove_message"; conversationId: string; messageId: string }
  | { type: "send"; conversationId: string; message: InboxMessage }
  | { type: "receive"; conversationId: string; message: InboxMessage }
  | { type: "set_messages"; conversationId: string; messages: InboxMessage[] }
  | { type: "set_archived"; conversationId: string; archived: boolean }
  | { type: "set_muted"; conversationId: string; muted: boolean };

// ── Constants ───────────────────────────────────────────────────

const CHAT_ROW_HEIGHT = 108;
const CHAT_OVERSCAN = 5;
const MESSAGE_INPUT_MAX_LINES = 6;

// ── Helpers ─────────────────────────────────────────────────────

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function createLocalId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `msg-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getParticipantName(user: ApiUser): string {
  if (user.systemRole === "BRAND") {
    return user.brandProfile?.companyName ?? `${user.firstName} ${user.lastName}`;
  }
  if (user.systemRole === "AGENCY") {
    return user.agencyProfile?.agencyName ?? `${user.firstName} ${user.lastName}`;
  }
  return `${user.firstName} ${user.lastName}`;
}

function getParticipantTagline(user: ApiUser): string {
  if (user.systemRole === "BRAND") {
    return user.brandProfile?.tagline ?? "Brand team on Tierloom";
  }
  if (user.systemRole === "AGENCY") {
    return user.agencyProfile?.tagline ?? "Agency team on Tierloom";
  }
  return user.creatorProfile?.tagline ?? "Creator on Tierloom";
}

function mapDirectoryUser(user: ApiMessageableUser): InboxDirectoryPerson {
  return {
    id: user.id,
    name: getParticipantName(user),
    handle: `@${user.username}`,
    role: user.systemRole,
    tagline: getParticipantTagline(user),
  };
}

function mapApiConversation(
  conv: ApiConversation,
  currentUserId: string,
  fallbackPerson?: InboxDirectoryPerson,
): InboxConversation {
  const otherParticipant = conv.participants?.find((p) => p.userId !== currentUserId);
  const otherUser = otherParticipant?.user;

  const name = otherUser
    ? getParticipantName(otherUser)
    : fallbackPerson?.name ?? "Unknown";
  const handle = otherUser
    ? `@${otherUser.username}`
    : fallbackPerson?.handle ?? "@unknown";
  const role = otherUser?.systemRole ?? fallbackPerson?.role ?? "CREATOR";

  const lastMsg = conv.messages?.[0];
  const preview = lastMsg?.content ?? "";
  const lastActivityAt = conv.lastMessageAt
    ? new Date(conv.lastMessageAt).getTime()
    : conv.createdAt
      ? new Date(conv.createdAt).getTime()
      : Date.now();

  return {
    id: conv.id,
    receiverId: otherParticipant?.userId ?? fallbackPerson?.id ?? "",
    participantName: name,
    participantHandle: handle,
    participantRole: role,
    preview,
    lastActivityAt,
    unreadCount: conv.unreadCount ?? 0,
    isArchived: conv.isArchived ?? false,
    isMuted: conv.isMuted ?? false,
    messages: [],
    messagesLoaded: false,
  };
}

function mapApiMessage(msg: ApiMessage, currentUserId: string): InboxMessage {
  return {
    id: msg.id,
    sender: msg.senderId === currentUserId ? "ME" : "THEM",
    body: msg.content,
    sentAt: new Date(msg.createdAt).getTime(),
    delivery: msg.senderId === currentUserId ? (msg.isRead ? "read" : "sent") : undefined,
  };
}

// ── Reducer ─────────────────────────────────────────────────────

function inboxReducer(
  state: InboxStoreState,
  action: InboxAction,
): InboxStoreState {
  switch (action.type) {
    case "select":
      return {
        ...state,
        activeConversationId: action.conversationId,
        conversations: state.conversations.map((c) =>
          c.id === action.conversationId ? { ...c, unreadCount: 0 } : c,
        ),
      };

    case "upsert_conversation": {
      const remaining = state.conversations.filter(
        (conversation) => conversation.id !== action.conversation.id,
      );

      return {
        ...state,
        conversations: [action.conversation, ...remaining],
      };
    }

    case "remove_message":
      return {
        ...state,
        conversations: state.conversations.map((conversation) => {
          if (conversation.id !== action.conversationId) {
            return conversation;
          }

          const nextMessages = conversation.messages.filter(
            (message) => message.id !== action.messageId,
          );
          const lastMessage = nextMessages[nextMessages.length - 1];

          return {
            ...conversation,
            messages: nextMessages,
            preview: lastMessage?.body ?? "",
            lastActivityAt: lastMessage?.sentAt ?? conversation.lastActivityAt,
          };
        }),
      };

    case "set_messages":
      return {
        ...state,
        conversations: state.conversations.map((c) =>
          c.id === action.conversationId
            ? { ...c, messages: action.messages, messagesLoaded: true }
            : c,
        ),
      };

    case "send": {
      return {
        ...state,
        conversations: state.conversations.map((c) => {
          if (c.id !== action.conversationId) return c;
          return {
            ...c,
            isArchived: false,
            lastActivityAt: action.message.sentAt,
            preview: action.message.body,
            messages: [...c.messages, action.message],
          };
        }),
      };
    }

    case "receive": {
      return {
        ...state,
        conversations: state.conversations.map((c) => {
          if (c.id !== action.conversationId) return c;
          const isActive = c.id === state.activeConversationId;
          // Dedup: receiver may get the event from both conv room + personal room
          const alreadyPresent = c.messages.some((m) => m.id === action.message.id);
          return {
            ...c,
            isArchived: false,
            lastActivityAt: action.message.sentAt,
            preview: action.message.body,
            unreadCount: isActive ? 0 : c.unreadCount + 1,
            messages:
              c.messagesLoaded && !alreadyPresent
                ? [...c.messages, action.message]
                : c.messages,
          };
        }),
      };
    }

    case "set_archived":
      return {
        ...state,
        conversations: state.conversations.map((c) =>
          c.id === action.conversationId ? { ...c, isArchived: action.archived } : c,
        ),
      };

    case "set_muted":
      return {
        ...state,
        conversations: state.conversations.map((c) =>
          c.id === action.conversationId ? { ...c, isMuted: action.muted } : c,
        ),
      };

    default:
      return state;
  }
}

// ── Filter / Sort helpers ────────────────────────────────────────

function matchFilter(conversation: InboxConversation, filter: InboxFilter) {
  if (filter === "UNREAD") return conversation.unreadCount > 0 && !conversation.isArchived;
  if (filter === "ARCHIVED") return conversation.isArchived;
  return !conversation.isArchived;
}

function matchQuery(conversation: InboxConversation, query: string) {
  if (!query) return true;
  const haystack = [conversation.participantName, conversation.participantHandle]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query.toLowerCase());
}

function matchPersonQuery(person: InboxDirectoryPerson, query: string) {
  if (!query) return true;
  const haystack = [person.name, person.handle, person.tagline, person.role]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query.toLowerCase());
}

function sortConversations(conversations: InboxConversation[]) {
  return [...conversations].sort((a, b) => b.lastActivityAt - a.lastActivityAt);
}

function getRoleLabel(role: string) {
  if (role === "BRAND") return "Brand inbox";
  if (role === "AGENCY") return "Agency inbox";
  return "Creator inbox";
}

function getRolePillLabel(role: string) {
  if (role === "BRAND") return "Brand";
  if (role === "AGENCY") return "Agency";
  return "Creator";
}

// ── State page (loading / error / unauth) ────────────────────────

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
              { label: "Direct only", title: "Every message room stays one-to-one so ownership never gets fuzzy." },
              { label: "Fast handoff", title: "The inbox stays readable even when thread count climbs." },
              { label: "Context first", title: "Identity, timing, and message history stay visible in one place." },
              { label: "Composer fixed", title: "Single-line input by default, then grows only when it needs to." },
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

// ── Message bubble ───────────────────────────────────────────────

const MessageBubble = memo(function MessageBubble({ message }: { message: InboxMessage }) {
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

// ── Chat list ─────────────────────────────────────────���───────────

function ChatAvatar({ name }: { name: string }) {
  return (
    <Avatar size="lg" className="border border-slate-200 dark:border-white/10">
      <AvatarFallback className="font-semibold text-slate-900 dark:text-white">
        {getInitials(name)}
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
          {getInitials(conversation.participantName)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
              {conversation.participantName}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {conversation.participantHandle}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-[0.68rem] text-slate-500 dark:text-slate-400">
              {formatConversationTime(conversation.lastActivityAt)}
            </span>
            {conversation.unreadCount > 0 && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-slate-900 px-1.5 py-0.5 text-[0.65rem] font-semibold text-white dark:bg-white dark:text-slate-950">
                {conversation.unreadCount}
              </span>
            )}
          </div>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-600 dark:text-slate-300">
          {conversation.preview}
        </p>
      </div>
    </button>
  );
});

const PeopleList = memo(function PeopleList({
  people,
  conversationLookup,
  loadingPersonId,
  onSelectPerson,
}: {
  people: InboxDirectoryPerson[];
  conversationLookup: Map<string, InboxConversation>;
  loadingPersonId: string | null;
  onSelectPerson: (person: InboxDirectoryPerson) => void;
}) {
  if (!people.length) {
    return null;
  }

  return (
    <div className="border-b border-slate-200 px-2 py-3 dark:border-white/10">
      <div className="mb-2 px-2">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
          Start a conversation
        </p>
      </div>

      <div className="max-h-60 space-y-1 overflow-y-auto">
        {people.map((person) => {
          const existingConversation = conversationLookup.get(person.id);
          const isLoading = loadingPersonId === person.id;

          return (
            <button
              key={person.id}
              type="button"
              onClick={() => onSelectPerson(person)}
              disabled={isLoading}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-slate-50 disabled:cursor-wait disabled:opacity-70 dark:hover:bg-white/[0.04]"
            >
              <Avatar size="default" className="border border-slate-200 dark:border-white/10">
                <AvatarFallback className="font-semibold text-slate-900 dark:text-white">
                  {getInitials(person.name)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                    {person.name}
                  </p>
                  <span className="rounded-full border border-slate-200 px-2 py-0.5 text-[0.62rem] uppercase tracking-[0.12em] text-slate-500 dark:border-white/10 dark:text-slate-400">
                    {getRolePillLabel(person.role)}
                  </span>
                </div>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {person.handle}
                </p>
                <p className="truncate text-xs text-slate-600 dark:text-slate-300">
                  {person.tagline}
                </p>
              </div>

              <span className="shrink-0 text-[0.72rem] font-medium text-cyan-700 dark:text-cyan-400">
                {isLoading
                  ? "Opening..."
                  : existingConversation
                    ? "Open"
                    : "Message"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
});

function ChatList({
  conversations,
  activeConversationId,
  onSelectConversation,
}: {
  conversations: InboxConversation[];
  activeConversationId: string;
  onSelectConversation: (id: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [scrollTop, setScrollTop] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => setViewportHeight(el.clientHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const totalHeight = conversations.length * CHAT_ROW_HEIGHT;
  const visibleCount = Math.max(1, Math.ceil(viewportHeight / CHAT_ROW_HEIGHT));
  const startIndex = Math.max(0, Math.floor(scrollTop / CHAT_ROW_HEIGHT) - CHAT_OVERSCAN);
  const endIndex = Math.min(conversations.length, startIndex + visibleCount + CHAT_OVERSCAN * 2);
  const visible = conversations.slice(startIndex, endIndex);

  return (
    <div
      ref={containerRef}
      className="min-h-0 flex-1 overflow-y-auto bg-white dark:bg-slate-950"
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      <div style={{ height: totalHeight || 0, position: "relative" }}>
        {visible.map((conv, idx) => {
          const rowIndex = startIndex + idx;
          return (
            <div
              key={conv.id}
              className="absolute inset-x-0"
              style={{ top: rowIndex * CHAT_ROW_HEIGHT, height: CHAT_ROW_HEIGHT }}
            >
              <ChatItem
                conversation={conv}
                active={conv.id === activeConversationId}
                onSelect={() => onSelectConversation(conv.id)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Message input ─────────────────────────────────────────────────

function MessageInput({
  value,
  onChange,
  onSend,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  placeholder: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const resizeComposer = useEffectEvent(() => {
    const el = textareaRef.current;
    if (!el) return;
    const lineHeight = Number.parseFloat(window.getComputedStyle(el).lineHeight) || 24;
    const maxHeight = lineHeight * MESSAGE_INPUT_MAX_LINES;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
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
          onChange={(e) => onChange(e.target.value)}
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

// ── Chat window ───────────────────────────────────────────────────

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
  onDraftChange: (v: string) => void;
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
    const el = messagesRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  });

  useEffect(() => {
    const el = messagesRef.current;
    if (!el) return;
    const handleScroll = () => {
      const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
      wasNearBottomRef.current = dist < 96;
    };
    handleScroll();
    el.addEventListener("scroll", handleScroll);
    return () => el.removeEventListener("scroll", handleScroll);
  }, [conversation?.id]);

  useEffect(() => {
    if (!conversation) {
      lastConversationIdRef.current = null;
      lastMessageCountRef.current = 0;
      return;
    }
    const prevId = lastConversationIdRef.current;
    const prevCount = lastMessageCountRef.current;
    const count = conversation.messages.length;
    const changed = prevId !== conversation.id;

    if (changed) {
      scrollToBottom("auto");
    } else if (count > prevCount && wasNearBottomRef.current) {
      scrollToBottom("smooth");
    }

    lastConversationIdRef.current = conversation.id;
    lastMessageCountRef.current = count;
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

          <ChatAvatar name={conversation.participantName} />

          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-semibold text-slate-950 dark:text-white">
              {conversation.participantName}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>{conversation.participantHandle}</span>
              <span className="capitalize">{conversation.participantRole.toLowerCase()}</span>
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

      <div
        ref={messagesRef}
        className="min-h-0 flex-1 overflow-y-auto bg-slate-50/70 p-4 dark:bg-slate-950"
      >
        <div className="space-y-4">
          {conversation.messagesLoaded ? (
            conversation.messages.length === 0 ? (
              <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                No messages yet. Say hello!
              </p>
            ) : (
              conversation.messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))
            )
          ) : (
            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              Loading messages…
            </p>
          )}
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

// ── InboxLayout ────────────────────────────────────────────────���──

function InboxLayout({
  user,
  session,
  initialConversations,
  initialPeople,
}: {
  user: CurrentUser;
  session: AuthSession;
  initialConversations: ApiConversation[];
  initialPeople: ApiMessageableUser[];
}) {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<InboxFilter>("ALL");
  const [draft, setDraft] = useState("");
  const [showThreadOnMobile, setShowThreadOnMobile] = useState(false);
  const [openingPersonId, setOpeningPersonId] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query.trim());

  const [store, dispatch] = useReducer(inboxReducer, {
    activeConversationId: initialConversations[0]?.id ?? "",
    conversations: initialConversations.map((c) =>
      mapApiConversation(c, user.id),
    ),
  });

  const ordered = sortConversations(store.conversations);
  const filtered = ordered.filter(
    (c) => matchFilter(c, activeFilter) && matchQuery(c, deferredQuery),
  );
  const people = initialPeople.map(mapDirectoryUser);
  const peopleById = new Map(
    ordered.map((conversation) => [conversation.receiverId, conversation] as const),
  );
  const filteredPeople = people.filter((person) =>
    matchPersonQuery(person, deferredQuery),
  );
  const activeConversation =
    ordered.find((c) => c.id === store.activeConversationId) ?? null;

  // ── Auto-select first visible when filter changes ─────────────
  useEffect(() => {
    if (
      !filtered.length ||
      filtered.some((c) => c.id === store.activeConversationId)
    ) {
      return;
    }
    dispatch({ type: "select", conversationId: filtered[0].id });
  }, [filtered, store.activeConversationId]);

  // ── WebSocket setup ───────────────────────────────────────────
  const socketRef = useRef<Socket | null>(null);

  // Keep a ref to the latest store so async WS callbacks can read current state
  const storeRef = useRef(store);
  useEffect(() => { storeRef.current = store; });

  useEffect(() => {
    const s = getInboxSocket(session.accessToken);
    socketRef.current = s;
    const token = session.accessToken;

    const handleConnectError = (error: Error) => {
      console.error("[inbox] socket connect error:", error.message);
    };

    s.on("connect_error", handleConnectError);

    const cleanup = onNewMessage(s, async ({ conversationId, message }) => {
      // Skip echo: sender already sees the message via optimistic update
      if (message.senderId === user.id) return;

      const known = storeRef.current.conversations.find(
        (c) => c.id === conversationId,
      );

      if (!known) {
        // Receiver got a message for a conversation not yet in state (new chat)
        // Refresh the conversation list and upsert it
        try {
          const all = await listConversations(token);
          const conv = all.find((c) => c.id === conversationId);
          if (conv) {
            dispatch({
              type: "upsert_conversation",
              conversation: mapApiConversation(conv, user.id),
            });
          }
        } catch {
          // silently ignore — user can refresh manually
        }
        return;
      }

      dispatch({
        type: "receive",
        conversationId,
        message: mapApiMessage(message, user.id),
      });
    });

    return () => {
      cleanup();
      s.off("connect_error", handleConnectError);
      if (socketRef.current === s) {
        socketRef.current = null;
      }
      disconnectInboxSocket();
    };
  }, [user.id, session.accessToken]);

  // ── Load messages when active conversation changes ────────────
  const prevConvIdRef = useRef<string | null>(null);

  useEffect(() => {
    const id = store.activeConversationId;
    if (!id || id === prevConvIdRef.current) return;

    prevConvIdRef.current = id;
    const conv = store.conversations.find((c) => c.id === id);
    if (!conv) return;

    const s = socketRef.current;
    const needsLoad = !conv.messagesLoaded;

    async function loadAndMarkRead() {
      if (needsLoad) {
        const msgs = await getMessages(session.accessToken, id);
        const mapped: InboxMessage[] = msgs
          .reverse()
          .map((m) => mapApiMessage(m, user.id));
        dispatch({ type: "set_messages", conversationId: id, messages: mapped });
      }

      // Clear local unread badge (covers initial-load case where "select" was never dispatched)
      dispatch({ type: "select", conversationId: id });

      if (s) {
        if (needsLoad) {
          await joinConversation(s, id);
        }
        try {
          await emitMarkRead(s, id);
          return;
        } catch {
          // Fall through to HTTP
        }
      }

      await markReadHttp(session.accessToken, id);
    }

    void loadAndMarkRead();
  }, [store.activeConversationId, store.conversations, session.accessToken, user.id]);

  // ── Leave previous conversation room on switch ────────────────
  const prevSocketConvRef = useRef<string | null>(null);

  useEffect(() => {
    const id = store.activeConversationId;
    const s = socketRef.current;

    if (!s) {
      prevSocketConvRef.current = id;
      return;
    }

    if (prevSocketConvRef.current && prevSocketConvRef.current !== id) {
      leaveConversation(s, prevSocketConvRef.current);
      emitTypingStop(s, prevSocketConvRef.current);
    }
    prevSocketConvRef.current = id;
  }, [store.activeConversationId]);

  // ── Conversation actions ──────────────────────────────────────

  function openConversation(conversationId: string) {
    startTransition(() => {
      dispatch({ type: "select", conversationId });
      setShowThreadOnMobile(true);
      setDraft("");
    });
  }

  async function openPersonConversation(person: InboxDirectoryPerson) {
    const existingConversation = store.conversations.find(
      (conversation) => conversation.receiverId === person.id,
    );

    if (existingConversation) {
      openConversation(existingConversation.id);
      return;
    }

    setOpeningPersonId(person.id);

    try {
      const conversation = await createOrGetConversation(
        session.accessToken,
        person.id,
      );
      const mappedConversation = mapApiConversation(
        conversation,
        user.id,
        person,
      );

      dispatch({
        type: "upsert_conversation",
        conversation: mappedConversation,
      });
      openConversation(mappedConversation.id);
    } catch (error) {
      console.error("[inbox] create conversation failed:", error);
    } finally {
      setOpeningPersonId(null);
    }
  }

  async function sendMessage() {
    if (!activeConversation) return;

    const body = draft.trim();
    if (!body) return;

    const localId = createLocalId();
    const now = Date.now();

    // Optimistic update
    dispatch({
      type: "send",
      conversationId: activeConversation.id,
      message: { id: localId, sender: "ME", body, sentAt: now, delivery: "sent" },
    });
    setDraft("");

    try {
      await sendMessageHttp(
        session.accessToken,
        activeConversation.id,
        body,
      );
    } catch (err) {
      console.error("[inbox] send failed:", err);
      dispatch({
        type: "remove_message",
        conversationId: activeConversation.id,
        messageId: localId,
      });
      setDraft(body);
    }
  }

  async function handleToggleArchive() {
    if (!activeConversation) return;
    const next = !activeConversation.isArchived;
    dispatch({
      type: "set_archived",
      conversationId: activeConversation.id,
      archived: next,
    });
    try {
      await archiveConversation(session.accessToken, activeConversation.id, next);
    } catch (err) {
      console.error("[inbox] archive failed:", err);
      // Roll back
      dispatch({
        type: "set_archived",
        conversationId: activeConversation.id,
        archived: !next,
      });
    }
  }

  async function handleToggleMute() {
    if (!activeConversation) return;
    const next = !activeConversation.isMuted;
    dispatch({
      type: "set_muted",
      conversationId: activeConversation.id,
      muted: next,
    });
    try {
      await muteConversation(session.accessToken, activeConversation.id, next);
    } catch (err) {
      console.error("[inbox] mute failed:", err);
      dispatch({
        type: "set_muted",
        conversationId: activeConversation.id,
        muted: !next,
      });
    }
  }

  const activeCount = ordered.filter((c) => !c.isArchived).length;
  const roleLabel = getRoleLabel(user.systemRole);

  return (
    <main
      className="app-shell"
      style={{
        minHeight: 0,
        height: "calc(100dvh - 40px)",
        background: "transparent",
        overflow: "hidden",
      }}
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
                      {roleLabel}
                    </p>
                    <h1 className="mt-1 text-xl font-semibold text-slate-950 dark:text-white">
                      Inbox
                    </h1>
                  </div>
                  <span className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                    {activeCount} active
                  </span>
                </div>

                <label className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 dark:border-white/10">
                  <Search className="size-4 text-slate-500 dark:text-slate-400" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by name or username"
                    className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
                  />
                </label>

                <div className="mt-3 flex gap-2 overflow-x-auto">
                  {filters.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setActiveFilter(f.id)}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-sm transition",
                        activeFilter === f.id
                          ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950"
                          : "border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300",
                      )}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <PeopleList
                people={filteredPeople}
                conversationLookup={peopleById}
                loadingPersonId={openingPersonId}
                onSelectPerson={openPersonConversation}
              />

              {filtered.length ? (
                <ChatList
                  conversations={filtered}
                  activeConversationId={activeConversation?.id ?? ""}
                  onSelectConversation={openConversation}
                />
              ) : (
                <div className="flex flex-1 items-center justify-center p-6 text-center">
                  <div>
                    <p className="text-base font-semibold text-slate-950 dark:text-white">
                      No conversations found
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      Try a different filter or search term.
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
                onToggleMute={handleToggleMute}
                onToggleArchive={handleToggleArchive}
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// ── InboxPage (root) ──────────────────────────────────────────────

export function InboxPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [state, setState] = useState<InboxState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const next = await resolveCurrentUserSession();
        if (!active) return;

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

        const [conversations, people] = await Promise.all([
          listConversations(next.session.accessToken),
          listMessageableUsers(next.session.accessToken),
        ]);
        if (!active) return;

        setState({
          status: "ready",
          session: next.session,
          user: next.user,
          conversations,
          people,
        });
      } catch (error) {
        if (!active) return;

        let message =
          "We couldn't open the inbox right now. Please try again in a moment.";
        if (error instanceof ApiError) message = error.message;
        else if (error instanceof Error) message = error.message;

        setState({ status: "error", message });
      }
    }

    void load();
    return () => { active = false; };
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

  return (
    <InboxLayout
      user={state.user}
      session={state.session}
      initialConversations={state.conversations}
      initialPeople={state.people}
    />
  );
}
