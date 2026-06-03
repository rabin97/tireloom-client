import { io, type Socket } from "socket.io-client";

import type { ApiMessage } from "@/features/inbox/api";

type SocketAck<T = unknown> = {
  success?: boolean;
  error?: string;
} & T;

export type InboxSocketServerEvents = {
  new_message: (payload: { conversationId: string; message: ApiMessage }) => void;
  message_delivered: (
    payload: {
      conversationId: string;
      messageId: string;
      deliveredTo: string;
      deliveredAt: string;
    },
  ) => void;
  messages_read: (payload: { conversationId: string; readBy: string; readAt: string }) => void;
  typing: (payload: { conversationId: string; userId: string; isTyping: boolean }) => void;
  offer_card_update: (
    payload: {
      conversationId: string;
      offerId: string;
      status?: string;
      round?: number;
      deliveryDeadline?: string;
    },
  ) => void;
};

export type InboxSocketClientEvents = {
  join_conversation: (
    payload: { conversationId: string },
    ack?: (response: SocketAck) => void,
  ) => void;
  leave_conversation: (payload: { conversationId: string }) => void;
  send_message: (
    payload: { conversationId: string; content: string; mediaUrls?: string[] },
    ack?: (response: SocketAck<{ message?: ApiMessage }>) => void,
  ) => void;
  mark_read: (
    payload: { conversationId: string },
    ack?: (response: SocketAck) => void,
  ) => void;
  typing_start: (
    payload: { conversationId: string },
    ack?: (response: SocketAck) => void,
  ) => void;
  typing_stop: (
    payload: { conversationId: string },
    ack?: (response: SocketAck) => void,
  ) => void;
};

export type InboxSocket = Socket<InboxSocketServerEvents, InboxSocketClientEvents>;

type SocketTicketResponse = {
  ticket: string;
  scope: "messaging";
  expiresAt: number;
  expiresIn: number;
};

let inboxSocket: InboxSocket | null = null;

function getSocketBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_WS_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (apiBaseUrl) {
    return apiBaseUrl.replace(/\/api\/v\d+\/?$/, "").replace(/\/+$/, "");
  }

  return typeof window !== "undefined" ? window.location.origin : "";
}

async function fetchSocketTicket(): Promise<string> {
  const response = await fetch("/api/socket-ticket?scope=messaging", {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      "X-Requested-With": "XMLHttpRequest",
    },
  });

  const body = await response.json().catch(() => null) as Partial<SocketTicketResponse> | null;
  if (!response.ok || typeof body?.ticket !== "string" || body.scope !== "messaging") {
    throw new Error("Unable to mint socket ticket");
  }

  return body.ticket;
}

export function getInboxSocket(): InboxSocket {
  if (inboxSocket) return inboxSocket;

  inboxSocket = io(`${getSocketBaseUrl()}/messaging`, {
    autoConnect: false,
    transports: ["websocket"],
    withCredentials: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 500,
    reconnectionDelayMax: 5000,
    timeout: 10000,
    auth: async (callback) => {
      try {
        callback({ ticket: await fetchSocketTicket() });
      } catch {
        callback({});
      }
    },
  });

  return inboxSocket;
}

export function disconnectInboxSocket() {
  inboxSocket?.disconnect();
  inboxSocket = null;
}
