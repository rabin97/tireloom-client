"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  NotificationsApi,
  useGetUnreadNotificationCountQuery,
  useListNotificationsQuery,
} from "@/redux/features/notifications/notificationsApi";
import { useAppDispatch } from "@/redux/hooks";
import { getNotificationSocket, onNotification } from "../ws";

export function NotificationBell({ token }: { token: string }) {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const { data: unreadCount = 0 } = useGetUnreadNotificationCountQuery();
  // Peek at the list (already cached from the page) to detect locked notifications.
  // selectFromResult keeps this a shallow read — no extra network call.
  const { hasLocked } = useListNotificationsQuery(undefined, {
    selectFromResult: ({ data }) => ({
      hasLocked: data?.some((n) => n.locked && !n.isRead) ?? false,
    }),
  });

  const isActive = pathname.startsWith("/notifications");
  const count = isActive ? 0 : unreadCount;

  useEffect(() => {
    let active = true;

    const sock = getNotificationSocket(token);
    const unsub = onNotification(sock, (notification) => {
      if (!active || isActive) return;

      // Always bump unread count — locked notifications are still real notifications
      if (!notification.isRead) {
        dispatch(
          NotificationsApi.util.updateQueryData(
            "getUnreadNotificationCount",
            undefined,
            (draft) => draft + 1,
          ),
        );
      }

      // Prepend to the list cache (deduped by id)
      dispatch(
        NotificationsApi.util.updateQueryData(
          "listNotifications",
          undefined,
          (draft) => {
            if (draft.some((item) => item.id === notification.id)) return;
            draft.unshift(notification);
          },
        ),
      );
    });

    return () => {
      active = false;
      unsub();
    };
  }, [dispatch, isActive, token]);

  return (
    <Button
      asChild
      size="icon"
      variant="ghost"
      aria-label={`Notifications${count > 0 ? ` (${count} unread)` : ""}`}
      className={cn(
        "relative size-9 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white",
        isActive && "bg-slate-100 text-slate-800 dark:bg-white/[0.06] dark:text-white",
      )}
    >
      <Link href="/notifications">
        <Bell className="size-[1.15rem]" />

        {/* Unread count badge — rose */}
        {count > 0 && !isActive ? (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-0.5 text-[0.6rem] font-bold leading-none text-white">
            {count > 99 ? "99+" : count}
          </span>
        ) : null}

        {/* Locked-insights dot — amber, only shown when no unread count badge
            is visible and there are unread locked notifications.
            Acts as a gentle upgrade nudge without being intrusive. */}
        {count === 0 && !isActive && hasLocked ? (
          <span
            aria-label="Premium insights available"
            className="absolute right-1.5 top-1.5 size-2 rounded-full bg-amber-400 ring-2 ring-white dark:ring-slate-900"
          />
        ) : null}
      </Link>
    </Button>
  );
}
