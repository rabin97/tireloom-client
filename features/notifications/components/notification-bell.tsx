"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getUnreadCount } from "../api";
import { disconnectNotificationSocket, getNotificationSocket, onNotification } from "../ws";

export function NotificationBell({ token }: { token: string }) {
  const pathname = usePathname();
  const [count, setCount] = useState(0);
  const isActive = pathname.startsWith("/notifications");

  // Reset badge when user opens the notifications page
  useEffect(() => {
    if (isActive) setCount(0);
  }, [isActive]);

  useEffect(() => {
    let active = true;

    getUnreadCount(token)
      .then((n) => { if (active) setCount(n); })
      .catch(() => null);

    const sock = getNotificationSocket(token);
    const unsub = onNotification(sock, () => {
      if (!active || isActive) return;
      setCount((prev) => prev + 1);
    });

    return () => {
      active = false;
      unsub();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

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
