"use client";

import { Building2, Lock, Sparkles, Users } from "lucide-react";

import { ROLE_OPTIONS } from "@/features/auth/constants";
import type { SystemRole } from "@/features/auth/types";
import { cn } from "@/lib/utils";

const roleIcons = {
  CREATOR: Sparkles,
  BRAND: Building2,
  AGENCY: Users,
} as const;

type RoleExperienceCopy = {
  railDescription: string;
};

type AuthRoleExperiencePanelProps = {
  value: SystemRole;
  onChange: (role: SystemRole) => void;
  error?: string;
  disabled?: boolean;
  sectionEyebrow: string;
  sectionDescription: string;
  fieldLabel: string;
  copyByRole: Record<SystemRole, RoleExperienceCopy>;
  disabledRoles?: readonly SystemRole[];
  disabledRoleMessage?: string;
};

export function AuthRoleExperiencePanel({
  value,
  onChange,
  error,
  disabled = false,
  sectionEyebrow,
  sectionDescription,
  fieldLabel,
  copyByRole,
  disabledRoles = [],
  disabledRoleMessage,
}: AuthRoleExperiencePanelProps) {
  const selectedRoleOption =
    ROLE_OPTIONS.find((option) => option.value === value) ?? ROLE_OPTIONS[0];

  return (
    <section className="auth-panel rounded-[1.45rem] p-3.5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
            {sectionEyebrow}
          </p>
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
            {sectionDescription}
          </p>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-slate-200/80 bg-white/80 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] dark:border-white/10 dark:bg-white/[0.08] dark:text-slate-300 dark:shadow-none sm:self-center">
          <span className="size-2 rounded-full bg-cyan-400" />
          {selectedRoleOption.shortLabel}
        </div>
      </div>

      <div className="mt-3">
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{fieldLabel}</p>
          {error ? <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p> : null}
        </div>

        <div
          className="grid gap-2 sm:grid-cols-3"
          role="radiogroup"
          aria-label={fieldLabel}
        >
          {ROLE_OPTIONS.map((option) => {
            const Icon = roleIcons[option.value];
            const selected = option.value === value;
            const roleDisabled = disabled || disabledRoles.includes(option.value);
            const selectionDisabled = disabledRoles.includes(option.value);

            return (
              <label
                key={option.value}
                aria-disabled={roleDisabled}
                onClick={(event) => {
                  if (roleDisabled) {
                    event.preventDefault();
                  }
                }}
                title={selectionDisabled ? disabledRoleMessage : undefined}
                className={cn(
                  "group relative cursor-pointer overflow-hidden rounded-full border px-3 py-2.5 transition duration-200",
                  selected
                    ? "border-slate-950 bg-slate-950 text-white shadow-[0_18px_36px_rgba(15,23,42,0.16)] dark:border-cyan-300/25 dark:bg-white/[0.12] dark:text-white dark:shadow-[0_18px_36px_rgba(0,0,0,0.24)]"
                    : "border-slate-200/80 bg-white/88 text-slate-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.82)] hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-100 dark:shadow-none dark:hover:border-white/20 dark:hover:bg-white/[0.08]",
                  roleDisabled && "cursor-not-allowed opacity-60",
                  selectionDisabled &&
                    !selected &&
                    "bg-slate-50/90 text-slate-500 hover:translate-y-0 hover:border-slate-200/80 hover:bg-slate-50/90 dark:bg-white/[0.03] dark:text-slate-500 dark:hover:border-white/10 dark:hover:bg-white/[0.03]",
                )}
              >
                <input
                  type="radio"
                  className="sr-only"
                  checked={selected}
                  disabled={roleDisabled}
                  name="system-role"
                  value={option.value}
                  onChange={() => {
                    if (!roleDisabled) {
                      onChange(option.value);
                    }
                  }}
                />
                <div
                  className={cn(
                    "pointer-events-none absolute -right-7 -top-8 size-20 rounded-full bg-gradient-to-br opacity-80 blur-2xl",
                    option.accent,
                  )}
                />
                <div className="relative flex items-center gap-2.5 pr-3">
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full",
                      selected
                        ? "bg-white/14 text-white"
                        : "bg-slate-950 text-white group-hover:bg-slate-900 dark:bg-white/[0.12] dark:text-slate-100 dark:group-hover:bg-white/[0.16]",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="font-heading block text-base font-semibold">
                      {option.shortLabel}
                    </span>
                    <span className="sr-only">
                      {copyByRole[option.value].railDescription}
                      {selectionDisabled && disabledRoleMessage
                        ? ` ${disabledRoleMessage}`
                        : ""}
                    </span>
                  </span>
                </div>
                {selectionDisabled ? (
                  <Lock
                    aria-hidden="true"
                    className="absolute right-3 top-3 size-3.5 text-slate-400 dark:text-slate-500"
                  />
                ) : (
                  <span
                    className={cn(
                      "absolute right-3 top-3 size-3 rounded-full border transition",
                      selected
                        ? "border-cyan-300 bg-cyan-300 shadow-[0_0_0_4px_rgba(103,232,249,0.18)]"
                        : "border-slate-300 bg-white dark:border-slate-500 dark:bg-slate-950",
                    )}
                  />
                )}
              </label>
            );
          })}
        </div>
      </div>
    </section>
  );
}
