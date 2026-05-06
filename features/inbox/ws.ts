import { io, type Socket } from "socket.io-client";
import type { ApiMessage } from "@/features/inbox/api";

const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:8000";

// ── Event payload types ────────────────────────────────────────

export type WsNewMessagePayload = {
  conversationId: string;
  message: ApiMessage;
};

export type WsMessagesReadPayload = {
  conversationId: string;
  readBy: string;
  readAt: string;
};

export type WsTypingPayload = {
  conversationId: string;
  userId: string;
  isTyping: boolean;
};

// ── Socket instance (lazily created, one per session) ──────────

let socket: Socket | null = null;
let currentToken: string | null = null;

export function getInboxSocket(token: string): Socket {
  if (socket && currentToken === token && socket.connected) {
    return socket;
  }

  // Disconnect stale socket if token changed
  if (socket) {
    socket.disconnect();
    socket = null;
  }

  currentToken = token;

  socket = io(`${WS_URL}/messaging`, {
    auth: { token },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
    timeout: 10000,
  });

  return socket;
}

export function disconnectInboxSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
    currentToken = null;
  }
}

// ── Typed helpers wrapping raw socket.emit ─────────────────────

export function joinConversation(
  s: Socket,
  conversationId: string,
): Promise<{ success?: boolean; error?: string }> {
  return new Promise((resolve) => {
    s.emit("join_conversation", { conversationId }, resolve);
  });
}

export function leaveConversation(s: Socket, conversationId: string) {
  s.emit("leave_conversation", { conversationId });
}

export function emitSendMessage(
  s: Socket,
  conversationId: string,
  content: string,
  mediaUrls?: string[],
): Promise<{ success?: boolean; error?: string; message?: ApiMessage }> {
  return new Promise((resolve) => {
    s.emit(
      "send_message",
      { conversationId, content, mediaUrls },
      resolve,
    );
  });
}

export function emitMarkRead(
  s: Socket,
  conversationId: string,
): Promise<{ success?: boolean; error?: string }> {
  return new Promise((resolve) => {
    s.emit("mark_read", { conversationId }, resolve);
  });
}

export function emitTypingStart(s: Socket, conversationId: string) {
  s.emit("typing_start", { conversationId });
}

export function emitTypingStop(s: Socket, conversationId: string) {
  s.emit("typing_stop", { conversationId });
}

// ── Listener helpers (return cleanup functions) ────────────────

export function onNewMessage(
  s: Socket,
  handler: (payload: WsNewMessagePayload) => void,
): () => void {
  s.on("new_message", handler);
  return () => s.off("new_message", handler);
}

export function onMessagesRead(
  s: Socket,
  handler: (payload: WsMessagesReadPayload) => void,
): () => void {
  s.on("messages_read", handler);
  return () => s.off("messages_read", handler);
}

export function onTyping(
  s: Socket,
  handler: (payload: WsTypingPayload) => void,
): () => void {
  s.on("typing", handler);
  return () => s.off("typing", handler);
}

// ── Offer card events ──────────────────────────────────────────

export type WsOfferCardUpdatePayload = {
  conversationId: string;
  offerId: string;
  status: string;
  round?: number;
  deliveryDeadline?: string;
};

export function onOfferCardUpdate(
  s: Socket,
  handler: (payload: WsOfferCardUpdatePayload) => void,
): () => void {
  s.on("offer_card_update", handler);
  return () => s.off("offer_card_update", handler);
}
