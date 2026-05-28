"use client";

import type { LucideIcon } from "lucide-react";
import { Check, Plus, Minus, X } from "lucide-react";
import { useId, useState, forwardRef } from "react";

import { cn } from "@/lib/utils";

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
};

export function Field({
  label,
  hint,
  error,
  optional,
  children,
}: FieldProps) {
  return (
    <div className="block space-y-1.5">
      <div className="flex min-h-6 flex-wrap items-center gap-2">
        <span className="text-sm font-semibold leading-5 text-slate-900 dark:text-slate-200">{label}</span>
        {optional ? (
          <span className="rounded-full border border-slate-200/80 bg-white/70 dark:border-white/10 dark:bg-white/5 px-2 py-0.5 text-[0.68rem] font-medium leading-4 text-slate-500 dark:text-slate-400">
            Optional
          </span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>
      ) : hint ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}

export const AuthInput = forwardRef<
  HTMLInputElement,
  React.ComponentProps<"input"> & { error?: boolean }
>(({ error, className, ...inputProps }, ref) => {
  return (
    <input
      ref={ref}
      {...inputProps}
      className={cn(
        "auth-input-surface h-11 w-full rounded-[1rem] border px-3.5 text-[0.95rem] text-slate-950 dark:text-white dark:bg-slate-900 outline-none transition placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:-translate-y-px focus:border-slate-300 dark:focus:border-white/20 focus:ring-4 focus:ring-slate-100 dark:focus:ring-white/5",
        error
          ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100 dark:border-rose-500/50 dark:focus:border-rose-400 dark:focus:ring-rose-950/30"
          : "border-slate-200/80 dark:border-white/10",
        className,
      )}
    />
  );
});
AuthInput.displayName = "AuthInput";

export const AuthTextarea = forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea"> & { error?: boolean }
>(({ error, className, ...textareaProps }, ref) => {
  return (
    <textarea
      ref={ref}
      {...textareaProps}
      className={cn(
        "auth-input-surface min-h-[128px] w-full rounded-[1rem] border px-3.5 py-3 text-[0.95rem] text-slate-950 dark:text-white dark:bg-slate-900 outline-none transition placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-slate-300 dark:focus:border-white/20 focus:ring-4 focus:ring-slate-100 dark:focus:ring-white/5",
        error
          ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100 dark:border-rose-500/50 dark:focus:border-rose-400 dark:focus:ring-rose-950/30"
          : "border-slate-200/80 dark:border-white/10",
        className,
      )}
    />
  );
});
AuthTextarea.displayName = "AuthTextarea";

export const AuthSelect = forwardRef<
  HTMLSelectElement,
  React.ComponentProps<"select"> & { error?: boolean }
>(({ error, className, ...selectProps }, ref) => {
  return (
    <select
      ref={ref}
      {...selectProps}
      className={cn(
        "auth-input-surface h-11 w-full rounded-[1rem] border px-3.5 text-[0.95rem] text-slate-950 dark:text-white dark:bg-slate-900 outline-none transition focus:border-slate-300 dark:focus:border-white/20 focus:ring-4 focus:ring-slate-100 dark:focus:ring-white/5",
        error
          ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100 dark:border-rose-500/50 dark:focus:border-rose-400 dark:focus:ring-rose-950/30"
          : "border-slate-200/80 dark:border-white/10",
        className,
      )}
    />
  );
});
AuthSelect.displayName = "AuthSelect";

type CampaignToneAccent = "cyan" | "amber" | "emerald" | "violet" | "rose";

type FormSectionProps = {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  tone?: CampaignToneAccent;
};

const toneTopLineClass: Record<CampaignToneAccent, string> = {
  cyan:    "via-cyan-300/70",
  amber:   "via-amber-300/70",
  emerald: "via-emerald-300/70",
  violet:  "via-violet-300/70",
  rose:    "via-rose-300/70",
};

const toneBgStyle: Record<CampaignToneAccent, string> = {
  cyan:    "rgba(6,182,212,0.05)",
  amber:   "rgba(251,191,36,0.05)",
  emerald: "rgba(52,211,153,0.05)",
  violet:  "rgba(167,139,250,0.05)",
  rose:    "rgba(251,113,133,0.05)",
};

export function FormSection({
  title,
  description,
  children,
  className,
  tone,
}: FormSectionProps) {
  return (
    <div
      className={cn(
        "auth-panel relative overflow-hidden rounded-[1.6rem] p-4 backdrop-blur-sm sm:p-5 dark:border-white/10 dark:bg-white/[0.04]",
        className,
      )}
      style={tone ? { backgroundImage: `linear-gradient(135deg, ${toneBgStyle[tone]} 0%, transparent 55%)` } : undefined}
    >
      {/* Top accent line — colored when a tone is active */}
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-r from-transparent to-transparent",
          tone ? `h-[2px] ${toneTopLineClass[tone]}` : "h-px via-slate-200/80 dark:via-white/10",
        )}
      />
      {title ? (
        <div className="mb-4 space-y-1.5">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
            {title}
          </p>
          {description ? (
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}

type SelectOption = {
  value: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  accent?: string;
};

type OptionCardsProps = {
  value?: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  columns?: "two" | "three";
};

export function OptionCards({
  value,
  onChange,
  options,
  columns = "three",
}: OptionCardsProps) {
  return (
    <div
      className={cn(
        "grid gap-3",
        columns === "two" ? "sm:grid-cols-2" : "sm:grid-cols-3",
      )}
    >
      {options.map((option) => {
        const Icon = option.icon;
        const selected = value === option.value;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "group relative min-h-[196px] overflow-hidden rounded-[1.6rem] border p-4 text-left transition duration-200",
              selected
                ? "border-slate-200/90 bg-white shadow-[0_18px_42px_rgba(15,23,42,0.1)] ring-1 ring-white/80 dark:border-white/20 dark:bg-slate-900 dark:shadow-[0_18px_42px_rgba(0,0,0,0.4)] dark:ring-white/10"
                : "border-slate-200/80 bg-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.78)] hover:-translate-y-0.5 hover:border-slate-300/80 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:hover:border-white/20 dark:hover:bg-white/[0.08]",
            )}
          >
            {selected ? (
              <div
                className={cn(
                  "absolute inset-0 bg-gradient-to-br opacity-95 dark:opacity-20",
                  option.accent ?? "from-cyan-100 via-white to-slate-50 dark:from-cyan-950 dark:via-slate-900 dark:to-slate-950",
                )}
              />
            ) : null}
            <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-br from-white/70 to-transparent dark:from-white/5" />
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {Icon ? (
                    <div
                      className={cn(
                        "flex size-10 items-center justify-center rounded-2xl text-white shadow-[0_12px_24px_rgba(15,23,42,0.18)]",
                        selected
                          ? "bg-primary text-primary-foreground dark:bg-primary dark:text-primary-foreground"
                          : "bg-slate-950/95 group-hover:bg-slate-900 dark:bg-white/10 dark:group-hover:bg-white/20",
                      )}
                    >
                      <Icon className="size-4" />
                    </div>
                  ) : null}
                  <p className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
                    {option.label}
                  </p>
                </div>
                {option.description ? (
                  <p className="text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {option.description}
                  </p>
                ) : null}
              </div>
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-full border",
                  selected
                    ? "border-primary bg-primary text-primary-foreground dark:border-primary dark:bg-primary dark:text-primary-foreground"
                    : "border-slate-200 bg-white text-transparent dark:border-white/10 dark:bg-slate-900",
                )}
              >
                <Check className="size-3.5" />
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

type ChipMultiSelectProps = {
  value: string[];
  onChange: (values: string[]) => void;
  options: Array<{
    value: string;
    label: string;
  }>;
};

export function ChipMultiSelect({
  value,
  onChange,
  options,
}: ChipMultiSelectProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = value.includes(option.value);

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => {
              onChange(
                selected
                  ? value.filter((item) => item !== option.value)
                  : [...value, option.value],
              );
            }}
            className={cn(
              "rounded-full border px-3 py-2 text-sm font-medium transition",
              selected
                ? "border-primary bg-primary text-primary-foreground shadow-[0_10px_24px_rgba(15,23,42,0.16)] dark:bg-primary dark:text-primary-foreground dark:border-primary"
                : "border-slate-200/80 bg-white/85 text-slate-700 hover:border-slate-300 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

type TagsInputProps = {
  value: string[];
  onChange: (values: string[]) => void;
  placeholder: string;
  suggestions?: string[];
  getCurrentValue?: () => string[];
};

export function TagsInput({
  value,
  onChange,
  placeholder,
  suggestions = [],
  getCurrentValue,
}: TagsInputProps) {
  const inputId = useId();
  const [draft, setDraft] = useState("");
  const items = value ?? [];
  const quickSuggestions = suggestions
    .filter((item) => !items.includes(item))
    .slice(0, 6);

  const readCurrentItems = () => getCurrentValue?.() ?? items;

  const addTag = (nextValue: string) => {
    const normalized = nextValue.trim();

    if (!normalized) {
      setDraft("");
      return;
    }

    const current = readCurrentItems();
    if (!current.includes(normalized)) {
      onChange([...current, normalized]);
    }
    setDraft("");
  };

  return (
    <div className="auth-panel space-y-3 rounded-[1.5rem] p-4 dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex flex-wrap items-center gap-2">
        {items.map((item) => (
          <span
            key={item}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground shadow-[0_12px_24px_rgba(15,23,42,0.14)] dark:bg-primary dark:text-primary-foreground dark:border dark:border-primary/50"
          >
            {item}
            <button
              type="button"
              onClick={() => {
                const nextItems = readCurrentItems().filter(
                  (entry) => entry !== item,
                );
                onChange(nextItems);
              }}
              className="rounded-full bg-white/10 p-1 text-white/80 transition hover:bg-white/20 hover:text-white"
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
      </div>

      <div className="flex gap-2">
        <AuthInput
          id={inputId}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              addTag(draft);
            }
          }}
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={() => addTag(draft)}
          className="flex h-12 items-center justify-center rounded-[1.15rem] border border-primary/80 bg-primary px-4 text-primary-foreground transition hover:bg-primary/90 dark:border-primary/50 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
        >
          <Plus className="size-4" />
        </button>
      </div>

      {quickSuggestions.length ? (
        <div className="flex flex-wrap gap-2">
          {quickSuggestions.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => addTag(item)}
              className="rounded-full border border-slate-200/80 bg-white/80 px-3 py-1.5 text-sm text-slate-600 transition hover:border-slate-300 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/20 dark:hover:bg-white/10"
            >
              {item}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

type SegmentedControlProps = {
  value?: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string; description?: string }>;
};

export function SegmentedControl({ value, onChange, options }: SegmentedControlProps) {
  return (
    <div
      className="grid gap-2.5"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "relative flex flex-col gap-1 rounded-[1.25rem] border px-4 py-3.5 text-left transition-all duration-150",
              selected
                ? "border-slate-300/80 bg-slate-100/80 shadow-sm dark:border-white/20 dark:bg-white/[0.08] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                : "border-slate-200/80 bg-white/80 hover:border-slate-300 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:border-white/20 dark:hover:bg-white/[0.08]",
            )}
          >
            <span
              className={cn(
                "text-sm font-semibold",
                selected ? "text-slate-950 dark:text-white" : "text-slate-950 dark:text-slate-300",
              )}
            >
              {option.label}
            </span>
            {option.description ? (
              <span
                className={cn(
                  "text-xs leading-5",
                  selected ? "text-slate-600 dark:text-slate-300" : "text-slate-500 dark:text-slate-400",
                )}
              >
                {option.description}
              </span>
            ) : null}
            <span
              className={cn(
                "absolute right-3 top-3 flex size-5 items-center justify-center rounded-full border transition-all",
                selected
                  ? "border-primary bg-primary text-primary-foreground shadow-sm dark:border-primary dark:bg-primary dark:text-primary-foreground"
                  : "border-slate-200 bg-white text-transparent dark:border-white/10 dark:bg-slate-950",
              )}
            >
              <Check className="size-3" />
            </span>
          </button>
        );
      })}
    </div>
  );
}

type CheckboxCardProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  title: string;
  description?: string;
  disabled?: boolean;
};

export function CheckboxCard({
  checked,
  onCheckedChange,
  title,
  description,
  disabled,
}: CheckboxCardProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "flex w-full items-start justify-between gap-4 rounded-[1.5rem] border p-4 text-left transition",
        checked
          ? "border-cyan-400/60 bg-gradient-to-br from-cyan-50 to-white shadow-[0_18px_36px_rgba(34,211,238,0.12)] dark:border-cyan-500/30 dark:from-cyan-950/20 dark:to-slate-900/40 dark:shadow-[0_18px_36px_rgba(34,211,238,0.04)]"
          : "border-slate-200/80 bg-white/82 hover:border-slate-300 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      <div>
        <p className="font-medium text-slate-950 dark:text-white">{title}</p>
        {description ? (
          <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">{description}</p>
        ) : null}
      </div>
      <span
        className={cn(
          "mt-0.5 flex size-6 items-center justify-center rounded-full border",
          checked
            ? "border-primary bg-primary text-primary-foreground dark:border-primary dark:bg-primary dark:text-primary-foreground"
            : "border-slate-200 bg-white text-transparent dark:border-white/20 dark:bg-slate-950",
        )}
      >
        <Check className="size-3.5" />
      </span>
    </button>
  );
}

type FormNoticeProps = {
  title: string;
  description: string;
  tone?: "default" | "error" | "success";
};

export function FormNotice({
  title,
  description,
  tone = "default",
}: FormNoticeProps) {
  return (
    <div
      className={cn(
        "rounded-[1.5rem] border px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-sm",
        tone === "error" && "border-rose-200 bg-gradient-to-br from-rose-50 to-white dark:border-rose-950 dark:from-rose-950/20 dark:to-slate-900/40",
        tone === "success" && "border-emerald-200 bg-gradient-to-br from-emerald-50 to-white dark:border-emerald-950 dark:from-emerald-950/20 dark:to-slate-900/40",
        tone === "default" && "border-slate-200 bg-gradient-to-br from-slate-50 to-white dark:border-white/10 dark:from-white/5 dark:to-slate-900/40",
      )}
    >
      <p
        className={cn(
          "font-medium",
          tone === "error" && "text-rose-700 dark:text-rose-400",
          tone === "success" && "text-emerald-700 dark:text-emerald-400",
          tone === "default" && "text-slate-900 dark:text-slate-200",
        )}
      >
        {title}
      </p>
      <p
        className={cn(
          "mt-1 text-sm leading-6",
          tone === "error" && "text-rose-600 dark:text-rose-300/80",
          tone === "success" && "text-emerald-600 dark:text-emerald-300/80",
          tone === "default" && "text-slate-600 dark:text-slate-400",
        )}
      >
        {description}
      </p>
    </div>
  );
}

type StepperProps = {
  steps: readonly string[];
  currentStep: number;
};

export function Stepper({ steps, currentStep }: StepperProps) {
  return (
    <div className="relative w-full py-2">
      {/* Background connecting line */}
      <div className="absolute left-14 right-14 sm:left-16 sm:right-16 top-[1.875rem] h-1.5 -translate-y-1/2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500 shadow-sm"
          style={{ width: `${(currentStep / Math.max(1, steps.length - 1)) * 100}%` }}
        />
      </div>

      {/* Steps container */}
      <div className="relative flex justify-between items-start">
        {steps.map((step, index) => {
          const active = index === currentStep;
          const completed = index < currentStep;

          return (
            <div key={step} className="flex flex-col items-center gap-2.5 w-28 sm:w-32 text-center">
              <div
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-full border text-sm transition-all duration-300 relative z-10",
                  active && "border-primary bg-primary text-primary-foreground shadow-[0_0_20px_rgba(var(--primary),0.4)] font-bold ring-4 ring-primary/20 scale-105",
                  completed && "border-primary/40 bg-primary/10 text-primary dark:border-primary/30 dark:bg-primary/20 dark:text-primary font-semibold",
                  !active && !completed && "border-slate-200 bg-slate-50 text-slate-400 dark:border-white/10 dark:bg-[#13273e] dark:text-slate-500 font-medium",
                )}
              >
                {completed ? <Check className="size-5 stroke-[2.5]" /> : index + 1}
              </div>
              <p
                className={cn(
                  "text-xs sm:text-sm transition-colors duration-300 max-w-full px-1 line-clamp-2 leading-tight",
                  active && "font-bold text-slate-950 dark:text-white",
                  completed && "font-semibold text-primary dark:text-primary",
                  !active && !completed && "font-medium text-slate-400 dark:text-slate-500",
                )}
              >
                {step}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const AuthNumberInput = forwardRef<
  HTMLInputElement,
  Omit<React.ComponentProps<"input">, "onChange" | "value"> & {
    value?: number;
    onChange?: (value: number) => void;
    error?: boolean;
    min?: number;
    max?: number;
  }
>((props, ref) => {
  const { value = 0, onChange, error, min, max, className, ...inputProps } = props;

  const decrement = () => {
    if (onChange && (min === undefined || value > min)) {
      onChange(value - 1);
    }
  };

  const increment = () => {
    if (onChange && (max === undefined || value < max)) {
      onChange(value + 1);
    }
  };

  return (
    <div
      className={cn(
        "grid h-12 w-full items-center rounded-[1.15rem] border bg-white dark:bg-slate-900 transition",
        error ? "border-rose-300 dark:border-rose-500/50" : "border-slate-200/80 dark:border-white/10",
      )}
      style={{ gridTemplateColumns: "2.5rem 1fr 2.5rem" }}
    >
      {/* Decrement — circle button, left column */}
      <button
        type="button"
        onClick={decrement}
        disabled={min !== undefined && value <= min}
        className="mx-auto flex size-7 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-700 active:scale-95 active:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white dark:active:bg-white/[0.15]"
      >
        <Minus className="size-3" />
      </button>

      {/* Value input — center column, perfectly centered */}
      <input
        ref={ref}
        {...inputProps}
        value={value}
        onChange={(e) => {
          if (onChange) {
            const parsed = parseInt(e.target.value, 10);
            if (!isNaN(parsed)) {
              onChange(parsed);
            } else if (e.target.value === "") {
              onChange(0);
            }
          }
        }}
        className={cn(
          "h-full w-full bg-transparent text-center text-sm font-semibold text-slate-950 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500",
          className,
        )}
      />

      {/* Increment — circle button, right column */}
      <button
        type="button"
        onClick={increment}
        disabled={max !== undefined && value >= max}
        className="mx-auto flex size-7 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-700 active:scale-95 active:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white dark:active:bg-white/[0.15]"
      >
        <Plus className="size-3" />
      </button>
    </div>
  );
});
AuthNumberInput.displayName = "AuthNumberInput";
