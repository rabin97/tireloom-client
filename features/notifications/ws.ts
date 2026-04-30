import { io, type Socket } from "socket.io-client";
import type { ApiNotification } from "./types";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:8000";

let socket: Socket | null = null;
let currentToken: string | null = null;

export function getNotificationSocket(token: string): Socket {
  if (socket && currentToken === token && socket.connected) {
    return socket;
  }

  if (socket) {
    socket.disconnect();
    socket = null;
  }

  currentToken = token;

  socket = io(`${WS_URL}/notifications`, {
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

export function disconnectNotificationSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
    currentToken = null;
  }
}

export function onNotification(
  s: Socket,
  handler: (notification: ApiNotification) => void,
): () => void {
  s.on("notification", handler);
  return () => s.off("notification", handler);
}
