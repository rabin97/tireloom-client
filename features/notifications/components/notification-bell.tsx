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
} from "@/redux/features/notifications/notificationsApi";
import { useAppDispatch } from "@/redux/hooks";
import { getNotificationSocket, onNotification } from "../ws";

export function NotificationBell({ token }: { token: string }) {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const { data: unreadCount = 0 } = useGetUnreadNotificationCountQuery();
  const isActive = pathname.startsWith("/notifications");
  const count = isActive ? 0 : unreadCount;

  useEffect(() => {
    let active = true;

    const sock = getNotificationSocket(token);
    const unsub = onNotification(sock, (notification) => {
      if (!active || isActive) return;

      dispatch(
        NotificationsApi.util.updateQueryData(
          "getUnreadNotificationCount",
          undefined,
          (draft) => draft + 1,
        ),
      );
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
        {count > 0 && !isActive ? (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-0.5 text-[0.6rem] font-bold leading-none text-white">
            {count > 99 ? "99+" : count}
          </span>
        ) : null}
      </Link>
    </Button>
  );
}
