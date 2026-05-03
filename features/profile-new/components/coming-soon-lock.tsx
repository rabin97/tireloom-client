import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type ComingSoonLockProps = {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
};

export function ComingSoonLock({
  children,
  className,
  contentClassName,
}: ComingSoonLockProps) {
  return (
    <div
      aria-disabled="true"
      className={cn(
        "relative isolate min-h-48 overflow-hidden rounded-sm",
        className,
      )}
    >
      <div
        inert
        aria-hidden="true"
        className={cn(
          "pointer-events-none select-none opacity-80 blur-[1px]",
          contentClassName,
        )}
      >
        {children}
      </div>
      <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/20 backdrop-blur-[1px] dark:bg-slate-950/25">
        <div className="rounded-full border border-white/80 bg-white/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-slate-800 shadow-[0_14px_36px_rgba(15,23,42,0.12)] dark:border-white/15 dark:bg-slate-900/90 dark:text-white">
          Coming soon
        </div>
      </div>
    </div>
  );
}
