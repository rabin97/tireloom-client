"use client";

import type { LucideIcon } from "lucide-react";
import { Check, Plus, X } from "lucide-react";
import { useId, useMemo, useState } from "react";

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
    <label className="block space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-900">{label}</span>
        {optional ? (
          <span className="text-xs font-medium text-slate-400">Optional</span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p className="text-sm font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="text-sm text-slate-500">{hint}</p>
      ) : null}
    </label>
  );
}

export function AuthInput(
  props: React.ComponentProps<"input"> & { error?: boolean },
) {
  return (
    <input
      {...props}
      className={cn(
        "h-12 w-full rounded-2xl border bg-white px-4 text-sm text-slate-950 outline-none transition focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100",
        props.error
          ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
          : "border-slate-200",
        props.className,
      )}
    />
  );
}

export function AuthTextarea(
  props: React.ComponentProps<"textarea"> & { error?: boolean },
) {
  return (
    <textarea
      {...props}
      className={cn(
        "min-h-[140px] w-full rounded-2xl border bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100",
        props.error
          ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
          : "border-slate-200",
        props.className,
      )}
    />
  );
}

export function AuthSelect(
  props: React.ComponentProps<"select"> & { error?: boolean },
) {
  return (
    <select
      {...props}
      className={cn(
        "h-12 w-full rounded-2xl border bg-white px-4 text-sm text-slate-950 outline-none transition focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100",
        props.error
          ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
          : "border-slate-200",
        props.className,
      )}
    />
  );
}

type SelectOption = {
  value: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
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
              "rounded-[1.5rem] border p-4 text-left transition",
              selected
                ? "border-cyan-400 bg-cyan-50 shadow-[0_12px_30px_rgba(34,211,238,0.14)]"
                : "border-slate-200 bg-white hover:border-cyan-200 hover:bg-slate-50",
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {Icon ? (
                    <div className="flex size-9 items-center justify-center rounded-2xl bg-slate-950 text-white">
                      <Icon className="size-4" />
                    </div>
                  ) : null}
                  <p className="font-heading text-lg font-semibold text-slate-950">
                    {option.label}
                  </p>
                </div>
                {option.description ? (
                  <p className="text-sm leading-6 text-slate-600">
                    {option.description}
                  </p>
                ) : null}
              </div>
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-full border",
                  selected
                    ? "border-cyan-400 bg-cyan-400 text-white"
                    : "border-slate-200 bg-white text-transparent",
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
                ? "border-slate-950 bg-slate-950 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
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
};

export function TagsInput({
  value,
  onChange,
  placeholder,
  suggestions = [],
}: TagsInputProps) {
  const inputId = useId();
  const [draft, setDraft] = useState("");

  const quickSuggestions = useMemo(
    () => suggestions.filter((item) => !value.includes(item)).slice(0, 6),
    [suggestions, value],
  );

  const addTag = (nextValue: string) => {
    const normalized = nextValue.trim();

    if (!normalized || value.includes(normalized)) {
      setDraft("");
      return;
    }

    onChange([...value, normalized]);
    setDraft("");
  };

  return (
    <div className="space-y-3 rounded-[1.5rem] border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        {value.map((item) => (
          <span
            key={item}
            className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-3 py-1.5 text-sm font-medium text-white"
          >
            {item}
            <button
              type="button"
              onClick={() => onChange(value.filter((entry) => entry !== item))}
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
          className="flex h-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-950 px-4 text-white transition hover:bg-slate-800"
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
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-600 transition hover:border-slate-300 hover:bg-slate-100"
            >
              {item}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

type CheckboxCardProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  title: string;
  description?: string;
};

export function CheckboxCard({
  checked,
  onCheckedChange,
  title,
  description,
}: CheckboxCardProps) {
  return (
    <button
      type="button"
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "flex w-full items-start justify-between gap-4 rounded-[1.5rem] border p-4 text-left transition",
        checked
          ? "border-cyan-400 bg-cyan-50"
          : "border-slate-200 bg-white hover:border-slate-300",
      )}
    >
      <div>
        <p className="font-medium text-slate-950">{title}</p>
        {description ? (
          <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
        ) : null}
      </div>
      <span
        className={cn(
          "mt-0.5 flex size-6 items-center justify-center rounded-full border",
          checked
            ? "border-cyan-400 bg-cyan-400 text-white"
            : "border-slate-200 bg-white text-transparent",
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
        "rounded-[1.5rem] border px-4 py-3",
        tone === "error" && "border-rose-200 bg-rose-50",
        tone === "success" && "border-emerald-200 bg-emerald-50",
        tone === "default" && "border-slate-200 bg-slate-50",
      )}
    >
      <p
        className={cn(
          "font-medium",
          tone === "error" && "text-rose-700",
          tone === "success" && "text-emerald-700",
          tone === "default" && "text-slate-900",
        )}
      >
        {title}
      </p>
      <p
        className={cn(
          "mt-1 text-sm leading-6",
          tone === "error" && "text-rose-600",
          tone === "success" && "text-emerald-600",
          tone === "default" && "text-slate-600",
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
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        {steps.map((step, index) => {
          const active = index === currentStep;
          const completed = index < currentStep;

          return (
            <div key={step} className="flex flex-1 items-center gap-2">
              <div
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold",
                  active && "border-slate-950 bg-slate-950 text-white",
                  completed && "border-emerald-300 bg-emerald-300 text-slate-950",
                  !active && !completed && "border-slate-200 bg-white text-slate-500",
                )}
              >
                {completed ? <Check className="size-4" /> : index + 1}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900">{step}</p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="h-2 rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-slate-950 transition-all"
          style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
