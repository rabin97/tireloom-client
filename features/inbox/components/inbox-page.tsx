"use client";

import {
  Archive,
  ChevronLeft,
  Clock,
  FileText,
  Search,
  Send,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  memo,
  startTransition,
  useCallback,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useMemo,
  useReducer,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { Socket } from "socket.io-client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { AuthSession, AuthUser } from "@/features/auth/types";
import {
  archiveConversation,
  getMessages,
  markReadHttp,
  muteConversation,
  sendMessageHttp,
  type ApiConversation,
  type ApiMessage,
  type ApiOfferSnapshot,
  type ApiUser,
  type MessageType,
  type OfferStatus,
} from "@/features/inbox/api";
import {
  disconnectInboxSocket,
  emitMarkRead,
  emitTypingStop,
  getInboxSocket,
  joinConversation,
  leaveConversation,
  onNewMessage,
  onOfferCardUpdate,
} from "@/features/inbox/ws";
import {
  formatConversationTime,
  formatMessageTime,
} from "@/features/inbox/data";
import { normalizeProfileHandle } from "@/features/profile/profile-routing";
import {
  useCreateInboxConversationMutation,
  useGetInboxConversationsQuery,
  useGetInboxRecipientProfileQuery,
} from "@/redux/features/inbox/inboxApi";
import { cn } from "@/lib/utils";
import { OfferCardMessage } from "./offer-card-message";
import { CreateOfferModal, type CreateOfferModalMode } from "./create-offer-modal";
import { DeliverNowModal } from "./deliver-now-modal";

// ── Types ────────────────────────────────────────────────────────

type InboxViewer = AuthUser;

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
  messageType: MessageType;
  offerId: string | null;
  offerSnapshot: ApiOfferSnapshot | null;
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

type InboxStoreState = {
  activeConversationId: string;
  conversations: InboxConversation[];
  // Live offer snapshots keyed by offerId — updated on offer_card_update events
  offerCache: Record<string, ApiOfferSnapshot>;
};

type InboxAction =
  | { type: "select"; conversationId: string }
  | { type: "set_conversations"; conversations: InboxConversation[] }
  | { type: "upsert_conversation"; conversation: InboxConversation }
  | { type: "remove_message"; conversationId: string; messageId: string }
  | { type: "send"; conversationId: string; message: InboxMessage }
  | { type: "receive"; conversationId: string; message: InboxMessage }
  | { type: "set_messages"; conversationId: string; messages: InboxMessage[] }
  | { type: "set_archived"; conversationId: string; archived: boolean }
  | { type: "set_muted"; conversationId: string; muted: boolean }
  | { type: "update_offer"; offerId: string; patch: Partial<ApiOfferSnapshot> };

// ── Constants ────────────────────────────────────────────────────

const CHAT_ROW_HEIGHT = 108;
const CHAT_OVERSCAN = 5;
const MESSAGE_INPUT_MAX_LINES = 6;
const EMPTY_API_CONVERSATIONS: ApiConversation[] = [];

// ── Helpers ──────────────────────────────────────────────────────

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

function createLocalTimestamp() {
  return Date.now();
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

function mapApiMessage(msg: ApiMessage, currentUserId: string): InboxMessage {
  return {
    id: msg.id,
    sender: msg.senderId === currentUserId ? "ME" : "THEM",
    body: msg.content,
    sentAt: new Date(msg.createdAt).getTime(),
    delivery: msg.senderId === currentUserId ? (msg.isRead ? "read" : "sent") : undefined,
    messageType: msg.messageType ?? "TEXT",
    offerId: msg.offerId ?? null,
    offerSnapshot: msg.offer ?? null,
  };
}

function mapApiConversation(conv: ApiConversation, currentUserId: string): InboxConversation {
  const otherParticipant = conv.participants?.find((p) => p.userId !== currentUserId);
  const otherUser = otherParticipant?.user;
  const name = otherUser ? getParticipantName(otherUser) : "Unknown";
  const handle = otherUser ? `@${otherUser.username}` : "@unknown";
  const role = otherUser?.systemRole ?? "CREATOR";
  const lastMsg = conv.messages?.[0];
  const preview = lastMsg?.content ?? "";
  const lastActivityAt = conv.lastMessageAt
    ? new Date(conv.lastMessageAt).getTime()
    : conv.createdAt
      ? new Date(conv.createdAt).getTime()
      : Date.now();
  return {
    id: conv.id,
    receiverId: otherParticipant?.userId ?? "",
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

function hasSameConversationSnapshot(c: InboxConversation, n: InboxConversation) {
  return (
    c.id === n.id &&
    c.receiverId === n.receiverId &&
    c.participantName === n.participantName &&
    c.participantHandle === n.participantHandle &&
    c.participantRole === n.participantRole &&
    c.preview === n.preview &&
    c.lastActivityAt === n.lastActivityAt &&
    c.unreadCount === n.unreadCount &&
    c.isArchived === n.isArchived &&
    c.isMuted === n.isMuted &&
    c.messages === n.messages &&
    c.messagesLoaded === n.messagesLoaded
  );
}

// ── Countdown helper ─────────────────────────────────────────────

function useCountdown(iso: string | null | undefined) {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    if (!iso) { setLabel(null); return; }
    function update() {
      const ms = new Date(iso!).getTime() - Date.now();
      if (ms <= 0) { setLabel("Deadline passed"); return; }
      const d = Math.floor(ms / 86400000);
      const h = Math.floor((ms % 86400000) / 3600000);
      if (d > 0) setLabel(`${d}d ${h}h left`);
      else setLabel(`${h}h left`);
    }
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [iso]);
  return label;
}

// ── Reducer ──────────────────────────────────────────────────────

function inboxReducer(state: InboxStoreState, action: InboxAction): InboxStoreState {
  switch (action.type) {
    case "select":
      return {
        ...state,
        activeConversationId: action.conversationId,
        conversations: state.conversations.map((c) =>
          c.id === action.conversationId ? { ...c, unreadCount: 0 } : c,
        ),
      };

    case "set_conversations": {
      const previousById = new Map(state.conversations.map((c) => [c.id, c]));
      const conversations = action.conversations.map((conv) => {
        const previous = previousById.get(conv.id);
        if (!previous) return conv;
        const next = { ...conv, messages: previous.messages, messagesLoaded: previous.messagesLoaded };
        return hasSameConversationSnapshot(previous, next) ? previous : next;
      });
      const activeStillExists = conversations.some((c) => c.id === state.activeConversationId);
      const activeConversationId = activeStillExists
        ? state.activeConversationId
        : conversations[0]?.id ?? "";
      if (
        activeConversationId === state.activeConversationId &&
        conversations.length === state.conversations.length &&
        conversations.every((c, i) => c === state.conversations[i])
      ) return state;
      return { ...state, activeConversationId, conversations };
    }

    case "upsert_conversation": {
      const remaining = state.conversations.filter((c) => c.id !== action.conversation.id);
      return { ...state, conversations: [action.conversation, ...remaining] };
    }

    case "remove_message":
      return {
        ...state,
        conversations: state.conversations.map((c) => {
          if (c.id !== action.conversationId) return c;
          const nextMessages = c.messages.filter((m) => m.id !== action.messageId);
          const lastMessage = nextMessages[nextMessages.length - 1];
          return {
            ...c,
            messages: nextMessages,
            preview: lastMessage?.body ?? "",
            lastActivityAt: lastMessage?.sentAt ?? c.lastActivityAt,
          };
        }),
      };

    case "set_messages": {
      // Seed offerCache from loaded messages
      const newCache: Record<string, ApiOfferSnapshot> = { ...state.offerCache };
      action.messages.forEach((m) => {
        if (m.offerId && m.offerSnapshot) {
          newCache[m.offerId] = m.offerSnapshot;
        }
      });
      return {
        ...state,
        offerCache: newCache,
        conversations: state.conversations.map((c) =>
          c.id === action.conversationId
            ? { ...c, messages: action.messages, messagesLoaded: true }
            : c,
        ),
      };
    }

    case "send":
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

    case "receive": {
      const newCache2: Record<string, ApiOfferSnapshot> = { ...state.offerCache };
      if (action.message.offerId && action.message.offerSnapshot) {
        newCache2[action.message.offerId] = action.message.offerSnapshot;
      }
      return {
        ...state,
        offerCache: newCache2,
        conversations: state.conversations.map((c) => {
          if (c.id !== action.conversationId) return c;
          const isActive = c.id === state.activeConversationId;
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

    case "update_offer":
      return {
        ...state,
        offerCache: {
          ...state.offerCache,
          [action.offerId]: {
            ...(state.offerCache[action.offerId] ?? {}),
            ...action.patch,
          } as ApiOfferSnapshot,
        },
      };

    default:
      return state;
  }
}

// ── Filter / sort helpers ─────────────────────────────────────────

function matchFilter(c: InboxConversation, filter: InboxFilter) {
  if (filter === "UNREAD") return c.unreadCount > 0 && !c.isArchived;
  if (filter === "ARCHIVED") return c.isArchived;
  return !c.isArchived;
}

function matchQuery(c: InboxConversation, query: string) {
  if (!query) return true;
  const h = [c.participantName, c.participantHandle].join(" ").toLowerCase();
  return h.includes(query.toLowerCase());
}

function sortConversations(cs: InboxConversation[]) {
  return [...cs].sort((a, b) => b.lastActivityAt - a.lastActivityAt);
}

function getRoleLabel(role: string) {
  if (role === "BRAND") return "Brand inbox";
  if (role === "AGENCY") return "Agency inbox";
  return "Creator inbox";
}

function getQueryErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "data" in error) {
    const data = (error as { data?: { message?: unknown } }).data;
    if (typeof data?.message === "string") return data.message;
  }
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string") return message;
  }
  return "We couldn't open the inbox right now. Please try again in a moment.";
}

// ── StatePage ─────────────────────────────────────────────────────

function StatePage({
  eyebrow, title, description, actions,
}: {
  eyebrow: string; title: string; description: string; actions: ReactNode;
}) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-[calc(100dvh-56px)] w-full max-w-6xl items-center px-6 py-12 lg:px-8">
        <div className="grid w-full max-w-7xl gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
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
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">{item.label}</p>
                <p className="mt-3 font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">{item.title}</p>
              </article>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}

// ── MessageBubble ─────────────────────────────────────────────────

const MessageBubble = memo(function MessageBubble({
  message,
  isLatestOfferCard,
  currentUserId,
  offerCache,
  onOfferAction,
  onCounter,
  onDeliver,
  onViewFullOffer,
  token,
}: {
  message: InboxMessage;
  isLatestOfferCard: boolean;
  currentUserId: string;
  offerCache: Record<string, ApiOfferSnapshot>;
  onOfferAction: (offerId: string, newStatus?: OfferStatus) => void;
  onCounter: (offerId: string, offer: ApiOfferSnapshot) => void;
  onDeliver: (offerId: string) => void;
  onViewFullOffer: (offerId: string) => void;
  token: string;
}) {
  const mine = message.sender === "ME";

  // Render offer / delivery card
  if (message.messageType === "OFFER_CARD" || message.messageType === "DELIVERY_CARD") {
    if (!message.offerId) return null;
    const liveOffer = message.offerId ? offerCache[message.offerId] : null;
    const offer = liveOffer ?? message.offerSnapshot;
    return (
      <div className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
        <OfferCardMessage
          offerId={message.offerId}
          offer={offer}
          messageType={message.messageType}
          isLatest={isLatestOfferCard}
          currentUserId={currentUserId}
          onAction={onOfferAction}
          onCounter={onCounter}
          onDeliver={onDeliver}
          onViewFullOffer={onViewFullOffer}
          token={token}
        />
        <span className="mt-1 text-[0.68rem] text-slate-400 dark:text-slate-500">
          {formatMessageTime(message.sentAt)}
        </span>
      </div>
    );
  }

  // Standard text bubble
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

// ── ChatAvatar ────────────────────────────────────────────────────

function ChatAvatar({ name }: { name: string }) {
  return (
    <Avatar size="lg" className="border border-slate-200 dark:border-white/10">
      <AvatarFallback className="font-semibold text-slate-900 dark:text-white">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

// ── ChatItem ──────────────────────────────────────────────────────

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

// ── ChatList ──────────────────────────────────────────────────────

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

// ── MessageInput ──────────────────────────────────────────────────

function MessageInput({
  value,
  onChange,
  onSend,
  placeholder,
  onCreateOffer,
  canCreateOffer,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  placeholder: string;
  onCreateOffer?: () => void;
  canCreateOffer?: boolean;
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

  useEffect(() => { resizeComposer(); }, [resizeComposer, value]);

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
          <div className="flex items-center gap-2">
            {canCreateOffer && onCreateOffer && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onCreateOffer}
                className="gap-1.5 text-xs"
              >
                <FileText className="size-3.5" />
                Create Offer
              </Button>
            )}
            <p className="hidden text-[0.75rem] text-slate-500 dark:text-slate-400 sm:block">
              Enter to send · Shift+Enter for new line
            </p>
          </div>
          <Button type="button" size="sm" onClick={onSend} disabled={!value.trim()}>
            <Send className="size-4" />
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── ChatWindow ─────────────────────────────────────────────────────

function ChatWindow({
  conversation,
  draft,
  onDraftChange,
  onSend,
  onBack,
  onToggleMute,
  onToggleArchive,
  onCreateOffer,
  offerCache,
  currentUserId,
  onOfferAction,
  onCounter,
  onDeliver,
  onViewFullOffer,
  token,
}: {
  conversation: InboxConversation | null;
  draft: string;
  onDraftChange: (v: string) => void;
  onSend: () => void;
  onBack: () => void;
  onToggleMute: () => void;
  onToggleArchive: () => void;
  onCreateOffer: () => void;
  offerCache: Record<string, ApiOfferSnapshot>;
  currentUserId: string;
  onOfferAction: (offerId: string, newStatus?: OfferStatus) => void;
  onCounter: (offerId: string, offer: ApiOfferSnapshot) => void;
  onDeliver: (offerId: string) => void;
  onViewFullOffer: (offerId: string) => void;
  token: string;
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
    if (changed) scrollToBottom("auto");
    else if (count > prevCount && wasNearBottomRef.current) scrollToBottom("smooth");
    lastConversationIdRef.current = conversation.id;
    lastMessageCountRef.current = count;
  }, [conversation, scrollToBottom]);

  // Find active FUNDS_HELD offer for countdown banner
  const activeOrderOffer = useMemo(() => {
    if (!conversation) return null;
    const offerIds = new Set(
      conversation.messages
        .filter((m) => m.offerId)
        .map((m) => m.offerId as string),
    );
    for (const id of offerIds) {
      const o = offerCache[id];
      if (o?.status === "FUNDS_HELD" || o?.status === "UNDER_REVIEW") return o;
    }
    return null;
  }, [conversation, offerCache]);

  const countdown = useCountdown(activeOrderOffer?.deliveryDeadline);

  // Build a set of "latest offer card message per offer"
  const latestOfferMessageIds = useMemo(() => {
    if (!conversation) return new Set<string>();
    const latest = new Map<string, string>(); // offerId → messageId
    conversation.messages.forEach((m) => {
      if (
        (m.messageType === "OFFER_CARD" || m.messageType === "DELIVERY_CARD") &&
        m.offerId
      ) {
        latest.set(m.offerId, m.id);
      }
    });
    return new Set(latest.values());
  }, [conversation]);

  if (!conversation) {
    return (
      <section className="flex h-full min-h-[420px] flex-1 items-center justify-center bg-white dark:bg-slate-950">
        <div className="max-w-sm px-6 text-center">
          <p className="text-lg font-semibold text-slate-950 dark:text-white">Select a conversation</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Pick a thread from the left to open the active chat view.
          </p>
        </div>
      </section>
    );
  }

  // Determine if the other participant is a creator (brand/agency can create offers to creators)
  const canCreateOffer =
    conversation.participantRole === "CREATOR" || conversation.participantRole === "BRAND";

  return (
    <section className="flex h-full min-h-[420px] min-w-0 flex-1 flex-col overflow-hidden bg-white dark:bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white dark:border-white/10 dark:bg-slate-950">
        <div className="flex items-start gap-3 p-4">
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

        {/* Active order countdown banner */}
        {activeOrderOffer && countdown && (
          <div
            className={cn(
              "flex items-center gap-2 border-t px-4 py-2 text-xs font-medium",
              activeOrderOffer.status === "FUNDS_HELD"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-300"
                : "border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-900/40 dark:bg-purple-950/30 dark:text-purple-300",
            )}
          >
            <Clock className="size-3.5" />
            {activeOrderOffer.status === "FUNDS_HELD"
              ? `Order in progress · ${countdown}`
              : `Under review · ${countdown}`}
          </div>
        )}
      </header>

      {/* Messages */}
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
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  isLatestOfferCard={latestOfferMessageIds.has(msg.id)}
                  currentUserId={currentUserId}
                  offerCache={offerCache}
                  onOfferAction={onOfferAction}
                  onCounter={onCounter}
                  onDeliver={onDeliver}
                  onViewFullOffer={onViewFullOffer}
                  token={token}
                />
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
        onCreateOffer={onCreateOffer}
        canCreateOffer={canCreateOffer}
      />
    </section>
  );
}

// ── InboxLayout ────────────────────────────────────────────────────

function InboxLayout({
  user,
  session,
  initialRecipientHandle,
  initialRecipientId,
}: {
  user: InboxViewer;
  session: AuthSession;
  initialRecipientHandle?: string;
  initialRecipientId?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<InboxFilter>("ALL");
  const [draft, setDraft] = useState("");
  const [showThreadOnMobile, setShowThreadOnMobile] = useState(false);
  const deferredQuery = useDeferredValue(query.trim());
  const requestedRecipientHandle = normalizeProfileHandle(initialRecipientHandle);
  const requestedRecipientId =
    typeof initialRecipientId === "string" ? initialRecipientId.trim() : "";

  // Offer modal state
  const [offerModalMode, setOfferModalMode] = useState<CreateOfferModalMode | null>(null);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [deliverModalOfferId, setDeliverModalOfferId] = useState<string | null>(null);
  const [deliverModalOpen, setDeliverModalOpen] = useState(false);

  const {
    data: apiConversations = EMPTY_API_CONVERSATIONS,
    error: conversationsError,
    isError: isConversationsError,
    isFetching: isFetchingConversations,
    isLoading: isLoadingConversations,
    refetch: refetchConversations,
  } = useGetInboxConversationsQuery();

  const [createConversation, { isLoading: isOpeningRecipient }] =
    useCreateInboxConversationMutation();

  const mappedConversations = useMemo(
    () => apiConversations.map((c) => mapApiConversation(c, user.id)),
    [apiConversations, user.id],
  );

  const [store, dispatch] = useReducer(inboxReducer, {
    activeConversationId: "",
    conversations: [],
    offerCache: {},
  });

  useEffect(() => {
    dispatch({ type: "set_conversations", conversations: mappedConversations });
  }, [mappedConversations]);

  const ordered = useMemo(() => sortConversations(store.conversations), [store.conversations]);
  const filtered = useMemo(
    () => ordered.filter((c) => matchFilter(c, activeFilter) && matchQuery(c, deferredQuery)),
    [activeFilter, deferredQuery, ordered],
  );
  const activeConversation = ordered.find((c) => c.id === store.activeConversationId) ?? null;

  const requestedExistingConversation = requestedRecipientHandle
    ? ordered.find(
        (c) => normalizeProfileHandle(c.participantHandle) === requestedRecipientHandle,
      )
    : null;

  const shouldResolveRecipientProfile = Boolean(
    requestedRecipientHandle && !requestedRecipientId && !requestedExistingConversation,
  );

  const {
    data: requestedRecipientProfile,
    isError: isRecipientProfileError,
    isFetching: isResolvingRecipientProfile,
  } = useGetInboxRecipientProfileQuery(requestedRecipientHandle, {
    skip: !shouldResolveRecipientProfile,
  });

  const resolvedRecipientId =
    requestedRecipientId || requestedRecipientProfile?.user.id || "";

  // Auto-select first visible when filter changes
  useEffect(() => {
    if (!filtered.length || filtered.some((c) => c.id === store.activeConversationId)) return;
    dispatch({ type: "select", conversationId: filtered[0].id });
  }, [filtered, store.activeConversationId]);

  // WebSocket setup
  const socketRef = useRef<Socket | null>(null);
  const storeRef = useRef(store);
  useEffect(() => { storeRef.current = store; });

  useEffect(() => {
    const s = getInboxSocket(session.accessToken);
    socketRef.current = s;

    const handleConnectError = (error: Error) => {
      console.error("[inbox] socket connect error:", error.message);
    };
    s.on("connect_error", handleConnectError);

    const cleanupMsg = onNewMessage(s, async ({ conversationId, message }) => {
      if (message.senderId === user.id) return;
      const known = storeRef.current.conversations.find((c) => c.id === conversationId);
      if (!known) { void refetchConversations(); return; }
      dispatch({
        type: "receive",
        conversationId,
        message: mapApiMessage(message, user.id),
      });
    });

    const cleanupOffer = onOfferCardUpdate(s, ({ offerId, status, deliveryDeadline }) => {
      dispatch({
        type: "update_offer",
        offerId,
        patch: {
          status: status as OfferStatus,
          ...(deliveryDeadline ? { deliveryDeadline } : {}),
        },
      });
    });

    return () => {
      cleanupMsg();
      cleanupOffer();
      s.off("connect_error", handleConnectError);
      if (socketRef.current === s) socketRef.current = null;
      disconnectInboxSocket();
    };
  }, [refetchConversations, user.id, session.accessToken]);

  // Load messages when active conversation changes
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
        const mapped: InboxMessage[] = msgs.reverse().map((m) => mapApiMessage(m, user.id));
        dispatch({ type: "set_messages", conversationId: id, messages: mapped });
      }
      dispatch({ type: "select", conversationId: id });
      if (s) {
        if (needsLoad) await joinConversation(s, id);
        try { await emitMarkRead(s, id); return; } catch {}
      }
      await markReadHttp(session.accessToken, id);
    }

    void loadAndMarkRead();
  }, [store.activeConversationId, store.conversations, session.accessToken, user.id]);

  // Leave previous conversation room on switch
  const prevSocketConvRef = useRef<string | null>(null);

  useEffect(() => {
    const id = store.activeConversationId;
    const s = socketRef.current;
    if (!s) { prevSocketConvRef.current = id; return; }
    if (prevSocketConvRef.current && prevSocketConvRef.current !== id) {
      leaveConversation(s, prevSocketConvRef.current);
      emitTypingStop(s, prevSocketConvRef.current);
    }
    prevSocketConvRef.current = id;
  }, [store.activeConversationId]);

  // Conversation actions
  const initialRecipientOpenedRef = useRef<string | null>(null);

  const openConversation = useCallback((conversationId: string) => {
    startTransition(() => {
      dispatch({ type: "select", conversationId });
      setShowThreadOnMobile(true);
      setDraft("");
    });
  }, []);

  const openRecipientConversation = useCallback(async (recipientId: string) => {
    const existing = store.conversations.find((c) => c.receiverId === recipientId);
    if (existing) { openConversation(existing.id); return; }
    try {
      const conversation = await createConversation({ participantId: recipientId }).unwrap();
      const mapped = mapApiConversation(conversation, user.id);
      dispatch({ type: "upsert_conversation", conversation: mapped });
      openConversation(mapped.id);
    } catch (error) {
      console.error("[inbox] create conversation failed:", error);
    }
  }, [createConversation, openConversation, store.conversations, user.id]);

  useEffect(() => {
    if (!requestedRecipientHandle && !resolvedRecipientId) return;
    const recipientKey = resolvedRecipientId || requestedRecipientHandle;
    if (initialRecipientOpenedRef.current === recipientKey) return;
    if (requestedExistingConversation) {
      initialRecipientOpenedRef.current = recipientKey;
      openConversation(requestedExistingConversation.id);
      return;
    }
    if (shouldResolveRecipientProfile && isResolvingRecipientProfile) return;
    if (!resolvedRecipientId || resolvedRecipientId === user.id || isRecipientProfileError || isOpeningRecipient) {
      initialRecipientOpenedRef.current = recipientKey;
      return;
    }
    initialRecipientOpenedRef.current = recipientKey;
    void openRecipientConversation(resolvedRecipientId);
  }, [
    isOpeningRecipient,
    isRecipientProfileError,
    isResolvingRecipientProfile,
    openConversation,
    openRecipientConversation,
    requestedExistingConversation,
    requestedRecipientHandle,
    resolvedRecipientId,
    shouldResolveRecipientProfile,
    user.id,
  ]);

  async function sendMessage() {
    if (!activeConversation) return;
    const body = draft.trim();
    if (!body) return;
    const localId = createLocalId();
    const now = createLocalTimestamp();
    dispatch({
      type: "send",
      conversationId: activeConversation.id,
      message: {
        id: localId,
        sender: "ME",
        body,
        sentAt: now,
        delivery: "sent",
        messageType: "TEXT",
        offerId: null,
        offerSnapshot: null,
      },
    });
    setDraft("");
    try {
      await sendMessageHttp(session.accessToken, activeConversation.id, body);
    } catch (err) {
      console.error("[inbox] send failed:", err);
      dispatch({ type: "remove_message", conversationId: activeConversation.id, messageId: localId });
      setDraft(body);
    }
  }

  async function handleToggleArchive() {
    if (!activeConversation) return;
    const next = !activeConversation.isArchived;
    dispatch({ type: "set_archived", conversationId: activeConversation.id, archived: next });
    try {
      await archiveConversation(session.accessToken, activeConversation.id, next);
    } catch {
      dispatch({ type: "set_archived", conversationId: activeConversation.id, archived: !next });
    }
  }

  async function handleToggleMute() {
    if (!activeConversation) return;
    const next = !activeConversation.isMuted;
    dispatch({ type: "set_muted", conversationId: activeConversation.id, muted: next });
    try {
      await muteConversation(session.accessToken, activeConversation.id, next);
    } catch {
      dispatch({ type: "set_muted", conversationId: activeConversation.id, muted: !next });
    }
  }

  // ── Offer actions ──────────────────────────────────────────────

  function handleCreateOffer() {
    if (!activeConversation) return;
    setOfferModalMode({
      type: "create",
      conversationId: activeConversation.id,
      receiverId: activeConversation.receiverId,
    });
    setOfferModalOpen(true);
  }

  function handleCounter(offerId: string, offer: ApiOfferSnapshot) {
    // If offer is UNDER_REVIEW / REVISION_REQUESTED, this is a revision request
    if (offer.status === "UNDER_REVIEW") {
      setOfferModalMode({ type: "revision", offerId });
    } else {
      setOfferModalMode({ type: "counter", offerId, currentOffer: offer });
    }
    setOfferModalOpen(true);
  }

  function handleDeliver(offerId: string) {
    setDeliverModalOfferId(offerId);
    setDeliverModalOpen(true);
  }

  function handleViewFullOffer(offerId: string) {
    router.push(`/offers/${offerId}`);
  }

  function handleOfferAction(offerId: string, newStatus?: OfferStatus) {
    if (newStatus) {
      dispatch({ type: "update_offer", offerId, patch: { status: newStatus } });
    }
  }

  function handleOfferModalSuccess(offerId?: string) {
    setOfferModalOpen(false);
    // Refresh conversations to get the new offer card message
    void refetchConversations();
    // Reload messages for current conversation
    if (activeConversation && offerId) {
      // Force reload of messages
      dispatch({
        type: "set_messages",
        conversationId: activeConversation.id,
        messages: activeConversation.messages, // keep existing, WS will push new card
      });
    }
  }

  function handleDeliverSuccess(offerId: string) {
    setDeliverModalOpen(false);
    dispatch({ type: "update_offer", offerId, patch: { status: "UNDER_REVIEW" } });
  }

  const activeCount = ordered.filter((c) => !c.isArchived).length;
  const roleLabel = getRoleLabel(user.systemRole);
  const showInitialLoading = isLoadingConversations && !store.conversations.length;

  if (isConversationsError && !store.conversations.length) {
    return (
      <StatePage
        eyebrow="Inbox"
        title="The message room hit a snag."
        description={getQueryErrorMessage(conversationsError)}
        actions={
          <Button type="button" onClick={() => void refetchConversations()}>
            Try again
          </Button>
        }
      />
    );
  }

  return (
    <>
      <main
        className="app-shell"
        style={{ minHeight: 0, height: "calc(100dvh - 40px)", background: "transparent", overflow: "hidden" }}
      >
        <div className="app-shell-overlay" />
        <div className="app-shell-grid" />

        <div className="relative h-full overflow-hidden p-3 sm:p-4">
          <div className="mx-auto flex h-full max-w-7xl min-w-0">
            <div className="grid min-h-0 min-w-0 flex-1 overflow-hidden rounded-t-sm border border-slate-200 bg-white shadow-[0_18px_48px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-slate-950 dark:shadow-[0_24px_64px_rgba(2,6,23,0.28)] lg:grid-cols-[minmax(320px,0.92fr)_minmax(0,2.08fr)]">
              {/* Sidebar */}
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
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{roleLabel}</p>
                      <h1 className="mt-1 text-xl font-semibold text-slate-950 dark:text-white">Inbox</h1>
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

                {showInitialLoading ? (
                  <div className="flex flex-1 items-center justify-center p-6 text-center">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Loading conversations...</p>
                  </div>
                ) : filtered.length ? (
                  <ChatList
                    conversations={filtered}
                    activeConversationId={activeConversation?.id ?? ""}
                    onSelectConversation={openConversation}
                  />
                ) : (
                  <div className="flex flex-1 items-center justify-center p-6 text-center">
                    <div>
                      <p className="text-base font-semibold text-slate-950 dark:text-white">No conversations found</p>
                      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                        {isFetchingConversations ? "Refreshing…" : "Try a different filter or search term."}
                      </p>
                    </div>
                  </div>
                )}
              </aside>

              {/* Chat panel */}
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
                  onCreateOffer={handleCreateOffer}
                  offerCache={store.offerCache}
                  currentUserId={user.id}
                  onOfferAction={handleOfferAction}
                  onCounter={handleCounter}
                  onDeliver={handleDeliver}
                  onViewFullOffer={handleViewFullOffer}
                  token={session.accessToken}
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      <CreateOfferModal
        open={offerModalOpen}
        mode={offerModalMode}
        currentUserId={user.id}
        token={session.accessToken}
        onClose={() => setOfferModalOpen(false)}
        onSuccess={handleOfferModalSuccess}
      />

      <DeliverNowModal
        open={deliverModalOpen}
        offerId={deliverModalOfferId}
        token={session.accessToken}
        onClose={() => setDeliverModalOpen(false)}
        onSuccess={handleDeliverSuccess}
      />
    </>
  );
}

// ── InboxPage (root) ───────────────────────────────────────────────

export function InboxPage({
  session,
  initialRecipientHandle,
  initialRecipientId,
}: {
  session: AuthSession;
  initialRecipientHandle?: string;
  initialRecipientId?: string;
}) {
  return (
    <InboxLayout
      user={session.user}
      session={session}
      initialRecipientHandle={initialRecipientHandle}
      initialRecipientId={initialRecipientId}
    />
  );
}
