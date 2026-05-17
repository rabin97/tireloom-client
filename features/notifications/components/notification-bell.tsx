"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  useGetUnreadNotificationCountQuery,
  useListNotificationsQuery,
} from "@/redux/features/notifications/notificationsApi";
import {
  usePollingInterval,
  useRefetchOnFocus,
} from "@/hooks/use-visibility-polling";

export function NotificationBell() {
  const pathname = usePathname();
  const pollingInterval = usePollingInterval(30_000);
  const { data: unseenCount = 0, refetch } = useGetUnreadNotificationCountQuery(
    undefined,
    { pollingInterval },
  );
  useRefetchOnFocus(refetch);
  // Peek at the list (already cached from the page) to detect locked notifications.
  // selectFromResult keeps this a shallow read — no extra network call.
  const { hasLocked } = useListNotificationsQuery(undefined, {
    selectFromResult: ({ data }) => ({
      hasLocked: data?.some((n) => n.locked && !n.isRead) ?? false,
    }),
  });

  const isActive = pathname.startsWith("/notifications");

  return (
    <Button
      asChild
      size="icon"
      variant="ghost"
      aria-label={`Notifications${unseenCount > 0 ? ` (${unseenCount} unread)` : ""}`}
      className={cn(
        "relative size-9 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white",
        isActive && "bg-slate-100 text-slate-800 dark:bg-white/[0.06] dark:text-white",
      )}
    >
      <Link href="/notifications">
        <Bell className="size-[1.15rem]" />

        {/* Unseen count badge — server-driven; drops to 0 once the user visits /notifications */}
        {unseenCount > 0 ? (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-0.5 text-[0.6rem] font-bold leading-none text-white">
            {unseenCount > 99 ? "99+" : unseenCount}
          </span>
        ) : null}

        {/* Locked-insights dot — amber, only shown when badge is clear
            and there are unread locked notifications. */}
        {unseenCount === 0 && hasLocked ? (
          <span
            aria-label="Premium insights available"
            className="absolute right-1.5 top-1.5 size-2 rounded-full bg-amber-400 ring-2 ring-white dark:ring-slate-900"
          />
        ) : null}
      </Link>
    </Button>
  );
}
