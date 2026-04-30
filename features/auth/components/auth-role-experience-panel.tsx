"use client";

import { Building2, Sparkles, Users } from "lucide-react";

import { Field } from "@/features/auth/components/auth-form-primitives";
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
  summaryDescription: string;
  outcomes: [string, string, string];
  summaryTitle?: string;
  detailLabel?: string;
  detailDescription?: string;
};

type AuthRoleExperiencePanelProps = {
  value: SystemRole;
  onChange: (role: SystemRole) => void;
  error?: string;
  disabled?: boolean;
  sectionEyebrow: string;
  sectionDescription: string;
  fieldLabel: string;
  fieldHint: string;
  summaryEyebrow: string;
  copyByRole: Record<SystemRole, RoleExperienceCopy>;
};

export function AuthRoleExperiencePanel({
  value,
  onChange,
  error,
  disabled = false,
  sectionEyebrow,
  sectionDescription,
  fieldLabel,
  fieldHint,
  summaryEyebrow,
  copyByRole,
}: AuthRoleExperiencePanelProps) {
  const selectedRoleOption =
    ROLE_OPTIONS.find((option) => option.value === value) ?? ROLE_OPTIONS[0];
  const selectedRoleCopy = copyByRole[selectedRoleOption.value];

  return (
    <section className="auth-panel space-y-3 rounded-[1.85rem] p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500">
            {sectionEyebrow}
          </p>
          <p className="max-w-2xl text-sm leading-6 text-slate-600">
            {sectionDescription}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-full bg-slate-950 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_14px_30px_rgba(15,23,42,0.14)]">
          {selectedRoleOption.shortLabel}
        </div>
      </div>

      <Field label={fieldLabel} hint={fieldHint} error={error}>
        <div className="flex gap-3 overflow-x-auto px-0.5 pb-1 [scrollbar-width:none] sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 [&::-webkit-scrollbar]:hidden">
          {ROLE_OPTIONS.map((option) => {
            const Icon = roleIcons[option.value];
            const selected = option.value === value;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                disabled={disabled}
                onClick={() => onChange(option.value)}
                className={cn(
                  "group flex w-[11rem] shrink-0 flex-col rounded-[1.45rem] border p-3 text-left transition duration-200 sm:w-auto",
                  selected
                    ? "border-slate-950 bg-slate-950 text-white shadow-[0_20px_44px_rgba(15,23,42,0.16)]"
                    : "border-slate-200/80 bg-white/88 text-slate-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.82)] hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white",
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={cn(
                      "flex size-10 items-center justify-center rounded-2xl shadow-[0_12px_24px_rgba(15,23,42,0.18)]",
                      selected
                        ? "bg-white/14 text-white"
                        : "bg-slate-950 text-white group-hover:bg-slate-900",
                    )}
                  >
                    <Icon className="size-4" />
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em]",
                      selected
                        ? "bg-white/10 text-white/90"
                        : "bg-slate-100 text-slate-500",
                    )}
                  >
                    {selected ? "Selected" : "Choose"}
                  </span>
                </div>
                <p className="font-heading mt-3 text-base font-semibold">
                  {option.shortLabel}
                </p>
                <p
                  className={cn(
                    "mt-1 text-xs leading-5",
                    selected ? "text-slate-200" : "text-slate-600",
                  )}
                >
                  {copyByRole[option.value].railDescription}
                </p>
              </button>
            );
          })}
        </div>
      </Field>

      <div className="relative overflow-hidden rounded-[1.55rem] border border-slate-200/80 bg-gradient-to-br from-white via-slate-50 to-sky-50/60 p-3.5 shadow-[0_18px_36px_rgba(15,23,42,0.08)]">
        <div
          className={cn(
            "absolute inset-x-0 top-0 h-24 bg-gradient-to-br opacity-95",
            selectedRoleOption.accent,
          )}
        />
        <div className="relative space-y-3">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-slate-500">
                {summaryEyebrow}
              </p>
              <p className="font-heading text-xl font-semibold text-slate-950">
                {selectedRoleCopy.summaryTitle ?? selectedRoleOption.title}
              </p>
              <p className="max-w-2xl text-sm leading-6 text-slate-600">
                {selectedRoleCopy.summaryDescription}
              </p>
            </div>

            <div className="rounded-[1.3rem] border border-white/70 bg-white/75 px-4 py-3 text-sm text-slate-700 shadow-[0_14px_30px_rgba(15,23,42,0.06)] backdrop-blur-sm sm:max-w-[13rem] [@media(max-height:920px)]:hidden">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-slate-500">
                {selectedRoleCopy.detailLabel ?? "Best for"}
              </p>
              <p className="mt-2 font-medium text-slate-950">
                {selectedRoleCopy.detailDescription ??
                  selectedRoleOption.description}
              </p>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3 [@media(max-height:920px)]:hidden">
            {selectedRoleCopy.outcomes.map((item) => (
              <div
                key={item}
                className="rounded-[1.2rem] border border-white/75 bg-white/80 px-3.5 py-3 text-sm text-slate-700 shadow-[0_10px_24px_rgba(15,23,42,0.04)]"
              >
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-slate-950 text-[0.65rem] font-semibold text-white">
                  +
                </span>
                <p className="mt-2 leading-6">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
