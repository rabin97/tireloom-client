import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type WorkspaceSectionHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  className?: string;
  compactOnMobile?: boolean;
  hideTextOnMobile?: boolean;
};

export function WorkspaceSectionHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
  compactOnMobile = false,
  hideTextOnMobile = false,
}: WorkspaceSectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 pb-6 sm:flex-row sm:items-start sm:justify-between",
        compactOnMobile && "gap-2 pb-3 sm:gap-4 sm:pb-6",
        className,
      )}
    >
      <div className={cn("min-w-0", hideTextOnMobile && "hidden sm:block")}>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
          {eyebrow}
        </p>
        <h1
          className={cn(
            "font-heading mt-1.5 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white",
            compactOnMobile && "mt-1 text-2xl sm:mt-1.5 sm:text-3xl",
          )}
        >
          {title}
        </h1>
        <p
          className={cn(
            "mt-1.5 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300",
            compactOnMobile && "mt-1 max-w-xl text-xs leading-5 sm:mt-1.5 sm:text-sm sm:leading-6",
          )}
        >
          {description}
        </p>
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
