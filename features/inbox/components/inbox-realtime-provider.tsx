"use client";

import { useEffect, useRef } from "react";

import {
  disconnectInboxSocket,
  getInboxSocket,
} from "@/features/inbox/ws";
import { useAppDispatch } from "@/redux/hooks";
import {
  INBOX_SUMMARY_TAG,
  InboxApi,
} from "@/redux/features/inbox/inboxApi";

export function InboxRealtimeProvider() {
  const dispatch = useAppDispatch();
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const socket = getInboxSocket();
    const refreshInboxSummary = () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = setTimeout(() => {
        refreshTimerRef.current = null;
        dispatch(InboxApi.util.invalidateTags([INBOX_SUMMARY_TAG]));
      }, 250);
    };

    socket.on("connect", refreshInboxSummary);
    socket.on("new_message", refreshInboxSummary);
    socket.on("messages_read", refreshInboxSummary);
    socket.on("offer_card_update", refreshInboxSummary);
    socket.connect();

    return () => {
      socket.off("connect", refreshInboxSummary);
      socket.off("new_message", refreshInboxSummary);
      socket.off("messages_read", refreshInboxSummary);
      socket.off("offer_card_update", refreshInboxSummary);
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
      disconnectInboxSocket();
    };
  }, [dispatch]);

  return null;
}
