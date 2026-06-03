"use client";

import {
  Archive,
  Check,
  CheckCheck,
  ChevronLeft,
  Clock,
  ExternalLink,
  FileText,
  PackageCheck,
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

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { AuthUser } from "@/features/auth/types";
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
import {
  getInboxSocket,
  type InboxSocket,
} from "@/features/inbox/ws";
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
  previewOfferId: string | null;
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
  | {
      type: "confirm_send";
      conversationId: string;
      localMessageId: string;
      message: InboxMessage;
    }
  | {
      type: "receive";
      conversationId: string;
      message: InboxMessage;
      isConversationOpen: boolean;
    }
  | { type: "set_messages"; conversationId: string; messages: InboxMessage[] }
  | { type: "mark_delivered"; conversationId: string; messageId: string }
  | { type: "mark_read_receipt"; conversationId: string }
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

function isOfferMessageType(messageType: MessageType | null | undefined) {
  return messageType === "OFFER_CARD" || messageType === "DELIVERY_CARD";
}

function getNegotiationMessageAmount(body: string) {
  if (!/(offer sent|counter offer|offer accepted)/i.test(body)) return null;
  const match = body.match(/\b[A-Z]{3}\s+([0-9][0-9,]*(?:\.\d+)?)/);
  return match?.[1]?.replace(/,/g, "") ?? null;
}

function getCounterMessageNote(body: string) {
  if (!/counter offer/i.test(body)) return null;
  const match = body.match(/["“]([^"”]+)["”]/);
  return match?.[1]?.trim() || null;
}

function hasDisputeReviewPreview(body: string) {
  const normalized = body.toLowerCase();
  return normalized.includes("dispute") || normalized.includes("under review");
}

function getOfferStatusPreview(
  offer: Pick<ApiOfferSnapshot, "status"> | null | undefined,
  fallback: string,
) {
  if (!offer?.status) return fallback;

  if (offer.status === "DISPUTED") {
    return "Dispute raised - this offer is now under review by the platform.";
  }

  if (offer.status === "COMPLETED") {
    return hasDisputeReviewPreview(fallback)
      ? "Dispute resolved - offer completed."
      : "Offer completed.";
  }

  if (offer.status === "REFUNDED") {
    return hasDisputeReviewPreview(fallback)
      ? "Dispute resolved - refund issued."
      : "Offer refunded.";
  }

  if (offer.status === "CANCELLED") {
    return hasDisputeReviewPreview(fallback)
      ? "Dispute resolved - offer cancelled."
      : "Offer cancelled.";
  }

  return fallback;
}

function getOfferAwarePreview({
  body,
  messageType,
  offer,
}: {
  body: string;
  messageType: MessageType | null | undefined;
  offer: Pick<ApiOfferSnapshot, "status"> | null | undefined;
}) {
  if (!isOfferMessageType(messageType)) return body;
  return getOfferStatusPreview(offer, body);
}

function getInboxMessagePreview(message: InboxMessage | undefined) {
  if (!message) {
    return { preview: "", previewOfferId: null };
  }

  return {
    preview: getOfferAwarePreview({
      body: message.body,
      messageType: message.messageType,
      offer: message.offerSnapshot,
    }),
    previewOfferId: message.offerId,
  };
}

function mapApiMessage(msg: ApiMessage, currentUserId: string): InboxMessage {
  return {
    id: msg.id,
    sender: msg.senderId === currentUserId ? "ME" : "THEM",
    body: msg.content,
    sentAt: new Date(msg.createdAt).getTime(),
    delivery: msg.senderId === currentUserId
      ? msg.isRead
        ? "read"
        : msg.deliveredAt
          ? "delivered"
          : "sent"
      : undefined,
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
  const preview = getOfferAwarePreview({
    body: lastMsg?.content ?? "",
    messageType: lastMsg?.messageType,
    offer: lastMsg?.offer,
  });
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
    previewOfferId: lastMsg?.offerId ?? null,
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
    c.previewOfferId === n.previewOfferId &&
    c.lastActivityAt === n.lastActivityAt &&
    c.unreadCount === n.unreadCount &&
    c.isArchived === n.isArchived &&
    c.isMuted === n.isMuted &&
    c.messages === n.messages &&
    c.messagesLoaded === n.messagesLoaded
  );
}

// ── Countdown helper ─────────────────────────────────────────────

function getCountdownLabel(iso: string) {
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return "Deadline passed";
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  return d > 0 ? `${d}d ${h}h left` : `${h}h left`;
}

function formatShortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

function useCountdown(iso: string | null | undefined) {
  const [label, setLabel] = useState<string | null>(() => (iso ? getCountdownLabel(iso) : null));
  useEffect(() => {
    if (!iso) return;
    const targetIso = iso;
    function update() {
      setLabel(getCountdownLabel(targetIso));
    }
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [iso]);
  return iso ? label : null;
}

function useIsDesktopLayout() {
  const [isDesktopLayout, setIsDesktopLayout] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktopLayout(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return isDesktopLayout;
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
      const activeConversationId = activeStillExists ? state.activeConversationId : "";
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
          const previewFields = getInboxMessagePreview(lastMessage);
          return {
            ...c,
            messages: nextMessages,
            ...previewFields,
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
            ? {
                ...c,
                ...getInboxMessagePreview(action.messages[action.messages.length - 1]),
                messages: action.messages,
                messagesLoaded: true,
              }
            : c,
        ),
      };
    }

    case "mark_read_receipt":
      return {
        ...state,
        conversations: state.conversations.map((c) =>
          c.id === action.conversationId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.sender === "ME" ? { ...m, delivery: "read" } : m,
                ),
              }
            : c,
        ),
      };

    case "mark_delivered":
      return {
        ...state,
        conversations: state.conversations.map((c) =>
          c.id === action.conversationId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === action.messageId && m.sender === "ME" && m.delivery !== "read"
                    ? { ...m, delivery: "delivered" }
                    : m,
                ),
              }
            : c,
        ),
      };

    case "send":
      return {
        ...state,
        conversations: state.conversations.map((c) => {
          if (c.id !== action.conversationId) return c;
          const previewFields = getInboxMessagePreview(action.message);
          return {
            ...c,
            isArchived: false,
            lastActivityAt: action.message.sentAt,
            ...previewFields,
            messages: [...c.messages, action.message],
          };
        }),
      };

    case "confirm_send":
      return {
        ...state,
        conversations: state.conversations.map((c) => {
          if (c.id !== action.conversationId) return c;
          const previewFields = getInboxMessagePreview(action.message);
          return {
            ...c,
            lastActivityAt: action.message.sentAt,
            ...previewFields,
            messages: c.messages.map((m) =>
              m.id === action.localMessageId ? action.message : m,
            ),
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
          const alreadyPresent = c.messages.some((m) => m.id === action.message.id);
          const previewFields = getInboxMessagePreview(action.message);
          return {
            ...c,
            isArchived: false,
            lastActivityAt: action.message.sentAt,
            ...previewFields,
            unreadCount: action.isConversationOpen ? 0 : c.unreadCount + 1,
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

    case "update_offer": {
      const nextOffer = {
        ...(state.offerCache[action.offerId] ?? {}),
        ...action.patch,
      } as ApiOfferSnapshot;
      return {
        ...state,
        offerCache: {
          ...state.offerCache,
          [action.offerId]: nextOffer,
        },
        conversations: state.conversations.map((c) =>
          c.previewOfferId === action.offerId
            ? {
                ...c,
                preview: getOfferStatusPreview(nextOffer, c.preview),
              }
            : c,
        ),
      };
    }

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

function MessageDeliveryStatus({ status }: { status: NonNullable<InboxMessage["delivery"]> }) {
  const isSent = status === "sent";
  const isRead = status === "read";
  const label = isSent ? "Sent" : isRead ? "Seen" : "Delivered";
  const Icon = isSent ? Check : CheckCheck;

  return (
    <span
      className={cn(
        "inline-flex items-center",
        isRead ? "text-emerald-400 dark:text-emerald-500" : "text-current",
      )}
      title={label}
      aria-label={label}
    >
      <Icon className="size-4" strokeWidth={2.4} />
    </span>
  );
}

const MessageBubble = memo(function MessageBubble({
  message,
  isLatestOfferCard,
  currentUserId,
  offerCache,
  onOfferAction,
  onCounter,
  onDeliver,
  onViewFullOffer,
  onReviewDeliverable,
}: {
  message: InboxMessage;
  isLatestOfferCard: boolean;
  currentUserId: string;
  offerCache: Record<string, ApiOfferSnapshot>;
  onOfferAction: (offerId: string, newStatus?: OfferStatus) => void;
  onCounter: (offerId: string, offer: ApiOfferSnapshot) => void;
  onDeliver: (offerId: string) => void;
  onViewFullOffer: (offerId: string) => void;
  onReviewDeliverable: (offerId: string) => void;
}) {
  const mine = message.sender === "ME";

  // Render offer / delivery card
  if (message.messageType === "OFFER_CARD" || message.messageType === "DELIVERY_CARD") {
    if (!message.offerId) return null;
    const liveOffer = message.offerId ? offerCache[message.offerId] : null;
    const offer = isLatestOfferCard ? (liveOffer ?? message.offerSnapshot) : message.offerSnapshot;
    return (
      <div className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
        <OfferCardMessage
          offerId={message.offerId}
          offer={offer}
          messageType={message.messageType}
          isLatest={isLatestOfferCard}
          currentUserId={currentUserId}
          sentByCurrentUser={mine}
          displayAmountOverride={getNegotiationMessageAmount(message.body)}
          counterMessage={getCounterMessageNote(message.body)}
          onAction={onOfferAction}
          onCounter={onCounter}
          onDeliver={onDeliver}
          onViewFullOffer={onViewFullOffer}
          onReviewDeliverable={onReviewDeliverable}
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
          "max-w-[85%] rounded-2xl px-4 py-3 text-sm sm:max-w-[72%]",
          mine
            ? "rounded-tr-[1px] bg-slate-900 text-white dark:bg-white dark:text-slate-900"
            : "rounded-tl-[1px] bg-slate-100 text-slate-900 dark:bg-white/[0.06] dark:text-white",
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
          {mine && message.delivery ? (
            <MessageDeliveryStatus status={message.delivery} />
          ) : null}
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
        "flex h-[100px] w-full items-start gap-3 border-b border-border px-4 py-3 text-left transition last:border-b-0",
        active
          ? "bg-muted"
          : "bg-card hover:bg-muted/60",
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
      className="min-h-0 flex-1 overflow-y-auto bg-card"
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
  actionBanner,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  placeholder: string;
  onCreateOffer?: () => void;
  canCreateOffer?: boolean;
  actionBanner?: ReactNode;
}) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const resizeComposer = useEffectEvent(() => {
    const el = textareaRef.current;
    if (!el) return;
    const lineHeight = Number.parseFloat(window.getComputedStyle(el).lineHeight) || 24;
    const maxHeight = lineHeight * MESSAGE_INPUT_MAX_LINES;
    el.style.height = "auto";
    el.style.height = `${Math.max(lineHeight, Math.min(el.scrollHeight, maxHeight))}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
  });

  useEffect(() => { resizeComposer(); }, [value]);

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  }

  return (
    <div className="mt-auto border-t border-border bg-card p-4">
      {actionBanner}
      <div className="rounded-xl border border-border bg-muted/55 px-3 py-2">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="block min-h-6 max-h-[9rem] w-full resize-none bg-transparent text-sm leading-6 text-slate-950 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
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
            <p className="hidden select-none text-[0.75rem] text-slate-500 dark:text-slate-400 sm:block">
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
  canCreateOffer,
  offerCache,
  currentUserId,
  isTyping,
  onOfferAction,
  onCounter,
  onDeliver,
  onViewFullOffer,
  onReviewDeliverable,
}: {
  conversation: InboxConversation | null;
  draft: string;
  onDraftChange: (v: string) => void;
  onSend: () => void;
  onBack: () => void;
  onToggleMute: () => void;
  onToggleArchive: () => void;
  onCreateOffer: () => void;
  canCreateOffer: boolean;
  offerCache: Record<string, ApiOfferSnapshot>;
  currentUserId: string;
  isTyping: boolean;
  onOfferAction: (offerId: string, newStatus?: OfferStatus) => void;
  onCounter: (offerId: string, offer: ApiOfferSnapshot) => void;
  onDeliver: (offerId: string) => void;
  onViewFullOffer: (offerId: string) => void;
  onReviewDeliverable: (offerId: string) => void;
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
  }, [conversation]);

  // Find active delivery-stage offer for countdown and composer actions.
  const activeOrderOffer = useMemo(() => {
    if (!conversation) return null;
    for (let i = conversation.messages.length - 1; i >= 0; i -= 1) {
      const id = conversation.messages[i]?.offerId;
      if (!id) continue;
      const o = offerCache[id];
      if (
        o?.status === "FUNDS_HELD" ||
        o?.status === "UNDER_REVIEW" ||
        o?.status === "REVISION_REQUESTED"
      ) {
        return o;
      }
    }
    return null;
  }, [conversation, offerCache]);

  const countdown = useCountdown(activeOrderOffer?.deliveryDeadline);
  const activeDeliverableCtaOffer =
    activeOrderOffer &&
    activeOrderOffer.creatorId === currentUserId &&
    (activeOrderOffer.status === "FUNDS_HELD" ||
      activeOrderOffer.status === "REVISION_REQUESTED")
      ? activeOrderOffer
      : null;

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
      <section className="flex h-full min-h-[420px] flex-1 items-center justify-center bg-card">
        <div className="max-w-sm px-6 text-center">
          <p className="text-lg font-semibold text-slate-950 dark:text-white">Select a conversation</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Pick a thread from the left to open the active chat view.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="flex h-full min-h-[420px] min-w-0 flex-1 flex-col overflow-hidden bg-card">
      {/* Header */}
      <header className="border-b border-border bg-card">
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
              : activeOrderOffer.status === "REVISION_REQUESTED"
                ? `Revision requested · ${countdown}`
                : `Under review · ${countdown}`}
          </div>
        )}
      </header>

      {/* Messages */}
      <div
        ref={messagesRef}
        className="min-h-0 flex-1 overflow-y-auto bg-background/60 p-4"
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
                  onReviewDeliverable={onReviewDeliverable}
                />
              ))
            )
          ) : (
            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              Loading messages…
            </p>
          )}
          {isTyping ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {conversation.participantName} is typing…
            </p>
          ) : null}
        </div>
      </div>

      <MessageInput
        value={draft}
        onChange={onDraftChange}
        onSend={onSend}
        placeholder="Write a message"
        onCreateOffer={onCreateOffer}
        canCreateOffer={canCreateOffer}
        actionBanner={
          activeDeliverableCtaOffer ? (
            <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-3 text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-100">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em]">
                    <PackageCheck className="size-4" />
                    {activeDeliverableCtaOffer.status === "REVISION_REQUESTED"
                      ? "Revision needed"
                      : "Ready for delivery"}
                  </div>
                  <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-200">
                    {activeDeliverableCtaOffer.deliverableScope ||
                      activeDeliverableCtaOffer.description}
                  </p>
                  {activeDeliverableCtaOffer.deliveryDeadline ? (
                    <p className="mt-1 text-xs text-emerald-700/80 dark:text-emerald-200/75">
                      Submit before {formatShortDate(activeDeliverableCtaOffer.deliveryDeadline)}
                      {countdown ? ` · ${countdown}` : ""}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    className="bg-emerald-700 text-white hover:bg-emerald-800"
                    onClick={() => onDeliver(activeDeliverableCtaOffer.id)}
                  >
                    <PackageCheck className="size-4" />
                    {activeDeliverableCtaOffer.status === "REVISION_REQUESTED"
                      ? "Resubmit deliverable"
                      : "Submit deliverable"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="border-emerald-200 bg-white/70 text-emerald-800 hover:bg-white dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-100"
                    onClick={() => onViewFullOffer(activeDeliverableCtaOffer.id)}
                  >
                    <ExternalLink className="size-4" />
                    Offer
                  </Button>
                </div>
              </div>
            </div>
          ) : null
        }
      />
    </section>
  );
}

// ── InboxLayout ────────────────────────────────────────────────────

function InboxLayout({
  user,
  initialRecipientHandle,
  initialRecipientId,
}: {
  user: InboxViewer;
  initialRecipientHandle?: string;
  initialRecipientId?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<InboxFilter>("ALL");
  const [draft, setDraft] = useState("");
  const [showThreadOnMobile, setShowThreadOnMobile] = useState(false);
  const isDesktopLayout = useIsDesktopLayout();
  const isChatPaneVisible = isDesktopLayout || showThreadOnMobile;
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
  const socketRef = useRef<InboxSocket | null>(null);
  const activeConversationIdRef = useRef(store.activeConversationId);
  const isChatPaneVisibleRef = useRef(isChatPaneVisible);
  const typingTimersRef = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const typingStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typingStartedRef = useRef(false);
  const seenSocketMessageIdsRef = useRef(new Set<string>());
  const [typingByConversation, setTypingByConversation] = useState<Record<string, boolean>>({});

  useEffect(() => {
    activeConversationIdRef.current = store.activeConversationId;
  }, [store.activeConversationId]);

  useEffect(() => {
    isChatPaneVisibleRef.current = isChatPaneVisible;
  }, [isChatPaneVisible]);

  const reloadConversationMessages = useCallback(async (conversationId: string) => {
    const msgs = await getMessages(conversationId);
    const mapped: InboxMessage[] = msgs.reverse().map((m) => mapApiMessage(m, user.id));
    dispatch({ type: "set_messages", conversationId, messages: mapped });
  }, [user.id]);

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

  useEffect(() => {
    const socket = getInboxSocket();
    const typingTimers = typingTimersRef.current;
    socketRef.current = socket;

    const markReadRealtime = (conversationId: string) => {
      socket.emit("mark_read", { conversationId });
    };

    const handleConnect = () => {
      void refetchConversations();
      const conversationId = activeConversationIdRef.current;
      if (!conversationId || !isChatPaneVisibleRef.current) return;
      void reloadConversationMessages(conversationId);
      markReadRealtime(conversationId);
    };

    const handleNewMessage = (payload: { conversationId: string; message: ApiMessage }) => {
      if (seenSocketMessageIdsRef.current.has(payload.message.id)) return;
      seenSocketMessageIdsRef.current.add(payload.message.id);
      // Evict oldest entries once the set grows too large
      if (seenSocketMessageIdsRef.current.size > 500) {
        const [first] = seenSocketMessageIdsRef.current;
        seenSocketMessageIdsRef.current.delete(first);
      }
      const isConversationOpen =
        activeConversationIdRef.current === payload.conversationId &&
        isChatPaneVisibleRef.current;

      dispatch({
        type: "receive",
        conversationId: payload.conversationId,
        message: mapApiMessage(payload.message, user.id),
        isConversationOpen,
      });

      if (isConversationOpen) {
        markReadRealtime(payload.conversationId);
      }
    };

    const handleMessagesRead = (payload: { conversationId: string; readBy: string }) => {
      if (payload.readBy === user.id) return;
      dispatch({ type: "mark_read_receipt", conversationId: payload.conversationId });
    };

    const handleMessageDelivered = (payload: { conversationId: string; messageId: string }) => {
      dispatch({
        type: "mark_delivered",
        conversationId: payload.conversationId,
        messageId: payload.messageId,
      });
    };

    const handleTyping = (payload: {
      conversationId: string;
      userId: string;
      isTyping: boolean;
    }) => {
      if (payload.userId === user.id) return;

      const existingTimer = typingTimersRef.current.get(payload.conversationId);
      if (existingTimer) clearTimeout(existingTimer);

      setTypingByConversation((current) => ({
        ...current,
        [payload.conversationId]: payload.isTyping,
      }));

      if (payload.isTyping) {
        const timer = setTimeout(() => {
          setTypingByConversation((current) => ({
            ...current,
            [payload.conversationId]: false,
          }));
          typingTimersRef.current.delete(payload.conversationId);
        }, 3500);
        typingTimersRef.current.set(payload.conversationId, timer);
      } else {
        typingTimersRef.current.delete(payload.conversationId);
      }
    };

    const handleOfferCardUpdate = (payload: {
      conversationId: string;
      offerId: string;
      status?: string;
      round?: number;
      deliveryDeadline?: string;
    }) => {
      const patch: Partial<ApiOfferSnapshot> = {};
      if (payload.status) patch.status = payload.status as OfferStatus;
      if (typeof payload.round === "number") patch.negotiationRound = payload.round;
      if (payload.deliveryDeadline) patch.deliveryDeadline = payload.deliveryDeadline;

      if (Object.keys(patch).length > 0) {
        dispatch({ type: "update_offer", offerId: payload.offerId, patch });
      }

      void refetchConversations();
      if (activeConversationIdRef.current === payload.conversationId) {
        void reloadConversationMessages(payload.conversationId);
      }
    };

    socket.on("connect", handleConnect);
    socket.on("new_message", handleNewMessage);
    socket.on("message_delivered", handleMessageDelivered);
    socket.on("messages_read", handleMessagesRead);
    socket.on("typing", handleTyping);
    socket.on("offer_card_update", handleOfferCardUpdate);
    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("new_message", handleNewMessage);
      socket.off("message_delivered", handleMessageDelivered);
      socket.off("messages_read", handleMessagesRead);
      socket.off("typing", handleTyping);
      socket.off("offer_card_update", handleOfferCardUpdate);
      typingTimers.forEach((timer) => clearTimeout(timer));
      typingTimers.clear();
      socketRef.current = null;
    };
  }, [refetchConversations, reloadConversationMessages, user.id]);

  // Keep unread messages unread until the user explicitly opens that chat.
  useEffect(() => {
    if (!store.activeConversationId) return;
    if (filtered.some((c) => c.id === store.activeConversationId)) return;
    dispatch({ type: "select", conversationId: "" });
  }, [filtered, store.activeConversationId]);

  useEffect(() => {
    const conversationId = activeConversation?.id;
    const socket = socketRef.current;
    if (!conversationId || !socket || !isChatPaneVisible) return;

    const join = () => {
      socket.emit("join_conversation", { conversationId });
    };

    if (socket.connected) join();
    socket.on("connect", join);

    return () => {
      socket.off("connect", join);
      if (socket.connected) {
        socket.emit("leave_conversation", { conversationId });
      }
    };
  }, [activeConversation?.id, isChatPaneVisible]);

  // Load and mark read only when the selected chat pane is actually visible.
  const lastReadSyncKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const id = store.activeConversationId;
    if (!id || !isChatPaneVisible) return;
    const conv = store.conversations.find((c) => c.id === id);
    if (!conv) return;

    const needsLoad = !conv.messagesLoaded;
    if (!needsLoad && conv.unreadCount <= 0) return;

    const syncKey = `${id}:${conv.lastActivityAt}:${conv.unreadCount}:${needsLoad ? "load" : "read"}`;
    if (lastReadSyncKeyRef.current === syncKey) return;
    lastReadSyncKeyRef.current = syncKey;

    async function loadAndMarkRead() {
      if (needsLoad) {
        await reloadConversationMessages(id);
      }
      dispatch({ type: "select", conversationId: id });
      await markReadHttp(id);
      socketRef.current?.emit("mark_read", { conversationId: id });
    }

    void loadAndMarkRead();
  }, [
    isChatPaneVisible,
    reloadConversationMessages,
    store.activeConversationId,
    store.conversations,
  ]);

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

  const stopTyping = useCallback((conversationId: string) => {
    if (typingStopTimerRef.current) {
      clearTimeout(typingStopTimerRef.current);
      typingStopTimerRef.current = null;
    }

    if (!typingStartedRef.current) return;
    typingStartedRef.current = false;
    socketRef.current?.emit("typing_stop", { conversationId });
  }, []);

  const handleDraftChange = useCallback((value: string) => {
    setDraft(value);

    const conversationId = activeConversationIdRef.current;
    if (!conversationId) return;
    const socket = socketRef.current;
    if (!socket?.connected) return;

    if (value.trim() && !typingStartedRef.current) {
      typingStartedRef.current = true;
      socket.emit("typing_start", { conversationId });
    }

    if (typingStopTimerRef.current) clearTimeout(typingStopTimerRef.current);
    typingStopTimerRef.current = setTimeout(() => {
      stopTyping(conversationId);
    }, 1500);
  }, [stopTyping]);

  useEffect(() => {
    typingStartedRef.current = false;
    if (typingStopTimerRef.current) {
      clearTimeout(typingStopTimerRef.current);
      typingStopTimerRef.current = null;
    }
  }, [activeConversation?.id]);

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
    stopTyping(activeConversation.id);
    try {
      const message = await sendMessageHttp(activeConversation.id, body);
      dispatch({
        type: "confirm_send",
        conversationId: activeConversation.id,
        localMessageId: localId,
        message: mapApiMessage(message, user.id),
      });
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
      await archiveConversation(activeConversation.id, next);
    } catch {
      dispatch({ type: "set_archived", conversationId: activeConversation.id, archived: !next });
    }
  }

  async function handleToggleMute() {
    if (!activeConversation) return;
    const next = !activeConversation.isMuted;
    dispatch({ type: "set_muted", conversationId: activeConversation.id, muted: next });
    try {
      await muteConversation(activeConversation.id, next);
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

  function handleReviewDeliverable(offerId: string) {
    router.push(`/offers/${offerId}/review`);
  }

  function handleOfferAction(offerId: string, newStatus?: OfferStatus) {
    if (newStatus) {
      dispatch({ type: "update_offer", offerId, patch: { status: newStatus } });
    }
  }

  function handleOfferModalSuccess(offerId?: string) {
    setOfferModalOpen(false);
    void refetchConversations();
    if (activeConversation && offerId) {
      void reloadConversationMessages(activeConversation.id);
    }
  }

  function handleDeliverSuccess(offerId: string) {
    setDeliverModalOpen(false);
    dispatch({ type: "update_offer", offerId, patch: { status: "UNDER_REVIEW" } });
  }

  const activeCount = ordered.filter((c) => !c.isArchived).length;
  const roleLabel = getRoleLabel(user.systemRole);
  const showInitialLoading = isLoadingConversations && !store.conversations.length;

  const hasActiveOrder = useMemo(() => {
    if (!activeConversation) return false;
    const offerIds = activeConversation.messages
      .filter((m) => m.offerId)
      .map((m) => m.offerId as string);
    return offerIds.some((id) => {
      const status = store.offerCache[id]?.status;
      return status === "FUNDS_HELD" || status === "UNDER_REVIEW" || status === "REVISION_REQUESTED";
    });
  }, [activeConversation, store.offerCache]);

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
        className="app-shell text-foreground h-dvh sm:h-[calc(100dvh-40px)]"
        style={{ minHeight: 0, background: "var(--background)", overflow: "hidden" }}
      >
        <div className="app-shell-overlay" />
        <div className="app-shell-grid" />
        <div className="absolute -left-40 top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-16 size-104 rounded-full bg-violet-400/12 blur-3xl pointer-events-none" />

        <div className="relative h-full overflow-hidden p-0 sm:p-4">
          <div className="mx-auto flex h-full max-w-7xl min-w-0">
            <div className="grid min-h-0 min-w-0 flex-1 overflow-hidden rounded-none sm:rounded-t-sm border-0 sm:border bg-card text-card-foreground shadow-none sm:shadow-[0_18px_48px_rgba(15,23,42,0.08)] dark:sm:shadow-[0_24px_64px_rgba(2,6,23,0.28)] lg:grid-cols-[minmax(320px,0.92fr)_minmax(0,2.08fr)]">
              {/* Sidebar */}
              <aside
                className={cn(
                  "min-h-0 min-w-0 overflow-hidden bg-card",
                  showThreadOnMobile ? "hidden lg:flex" : "flex",
                  "flex-col",
                )}
              >
                <div className="border-b border-border p-4">
                  {/* Desktop Header */}
                  <div className="hidden lg:block">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{roleLabel}</p>
                        <h1 className="mt-1 text-xl font-semibold text-slate-950 dark:text-white">Inbox</h1>
                      </div>
                      <span className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                        {activeCount} active
                      </span>
                    </div>

                    <label className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-background/40 px-3 py-2">
                      <Search className="size-4 text-slate-500 dark:text-slate-400" />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search by name or username"
                        className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
                      />
                    </label>
                  </div>

                  {/* Mobile Header (Back button + Search bar) */}
                  <div className="flex lg:hidden items-center gap-3">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => router.push("/discover")}
                      className="h-10 w-10 rounded-full shrink-0 flex items-center justify-center border border-border bg-background/40 hover:bg-slate-100 dark:hover:bg-white/5"
                    >
                      <ChevronLeft className="size-5" />
                    </Button>

                    <label className="flex-grow flex items-center gap-2 rounded-full border border-border bg-background/40 px-3.5 py-2">
                      <Search className="size-4 text-slate-500 dark:text-slate-400 shrink-0" />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search"
                        className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
                      />
                    </label>
                  </div>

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
                            : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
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
                    activeConversationId={
                      isChatPaneVisible ? activeConversation?.id ?? "" : ""
                    }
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
                  "min-h-0 min-w-0 bg-card lg:border-l lg:border-border",
                  !showThreadOnMobile ? "hidden lg:block" : "block",
                )}
              >
                <ChatWindow
                  conversation={activeConversation}
                  draft={draft}
                  onDraftChange={handleDraftChange}
                  onSend={sendMessage}
                  onBack={() => setShowThreadOnMobile(false)}
                  onToggleMute={handleToggleMute}
                  onToggleArchive={handleToggleArchive}
                  onCreateOffer={handleCreateOffer}
                  canCreateOffer={
                    (user.systemRole === "BRAND" || user.systemRole === "AGENCY") &&
                    activeConversation?.participantRole === "CREATOR" &&
                    !hasActiveOrder
                  }
                  offerCache={store.offerCache}
                  currentUserId={user.id}
                  isTyping={Boolean(activeConversation && typingByConversation[activeConversation.id])}
                  onOfferAction={handleOfferAction}
                  onCounter={handleCounter}
                  onDeliver={handleDeliver}
                  onViewFullOffer={handleViewFullOffer}
                  onReviewDeliverable={handleReviewDeliverable}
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
        onClose={() => setOfferModalOpen(false)}
        onSuccess={handleOfferModalSuccess}
      />

      <DeliverNowModal
        open={deliverModalOpen}
        offerId={deliverModalOfferId}
        onClose={() => setDeliverModalOpen(false)}
        onSuccess={handleDeliverSuccess}
      />
    </>
  );
}

// ── InboxPage (root) ───────────────────────────────────────────────

export function InboxPage({
  user,
  initialRecipientHandle,
  initialRecipientId,
}: {
  user: InboxViewer;
  initialRecipientHandle?: string;
  initialRecipientId?: string;
}) {
  return (
    <InboxLayout
      user={user}
      initialRecipientHandle={initialRecipientHandle}
      initialRecipientId={initialRecipientId}
    />
  );
}
