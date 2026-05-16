"use client";

import { format } from "date-fns";
import { Building2, CalendarIcon, CheckCircle2, Pencil, Plus, Save, X } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { CareerEntry } from "@/features/profile-new/types";
import { genId } from "@/features/profile-new/utils";
import { cn } from "@/lib/utils";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-sm font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

const LINKEDIN_FONT_FAMILY = "-apple-system, system-ui, BlinkMacSystemFont, 'Segoe UI', sans-serif";

type CareerArcProps = {
  entries: CareerEntry[];
  isOwner: boolean;
  onSave: (entries: CareerEntry[]) => void;
};

const emptyEntry: Omit<CareerEntry, "id"> = {
  title: "",
  organization: "",
  dateRange: "",
  location: "",
  description: "",
  isVerified: false,
};

function splitDateRange(value: string) {
  const [startDate = "", endDate = ""] = value
    .split(/\s+(?:-|–|—)\s+/)
    .map((part) => part.trim());

  return { startDate, endDate };
}

function parseDateValue(value: string) {
  const trimmed = value.trim();

  if (!trimmed || /^present$/i.test(trimmed)) {
    return undefined;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return new Date(`${trimmed}T00:00:00`);
  }

  if (/^\d{4}$/.test(trimmed)) {
    return new Date(Number.parseInt(trimmed, 10), 0, 1);
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed;
  }

  const monthYear = new Date(`1 ${trimmed}`);
  return Number.isNaN(monthYear.getTime()) ? undefined : monthYear;
}

function formatDateValue(date: Date) {
  return format(date, "MMM yyyy");
}

function buildDateRange(startDate: string, endDate: string) {
  const start = startDate.trim();
  const end = endDate.trim();

  if (!start) {
    return end;
  }

  if (!end) {
    return start;
  }

  return `${start} - ${end}`;
}

function DatePickerField({
  label,
  value,
  placeholder,
  allowPresent = false,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  allowPresent?: boolean;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selectedDate = parseDateValue(value);
  const displayValue = value.trim();

  return (
    <div>
      <label className={labelCls}>{label}</label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={cn(
              "h-9 w-full justify-start rounded-xl border-slate-200 bg-white px-3 text-left text-sm font-normal shadow-none dark:border-slate-700 dark:bg-slate-900",
              !displayValue && "text-muted-foreground",
            )}
          >
            <CalendarIcon data-icon="inline-start" />
            {displayValue || placeholder}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => {
              if (!date) {
                return;
              }

              onChange(formatDateValue(date));
              setOpen(false);
            }}
            captionLayout="dropdown"
          />
          {allowPresent ? (
            <div className="border-t p-2">
              <Button
                type="button"
                variant="ghost"
                className="w-full justify-start"
                onClick={() => {
                  onChange("Present");
                  setOpen(false);
                }}
              >
                Present
              </Button>
            </div>
          ) : null}
        </PopoverContent>
      </Popover>
    </div>
  );
}

function EntryForm({
  initial,
  onConfirm,
  onCancel,
}: {
  initial: Omit<CareerEntry, "id">;
  onConfirm: (data: Omit<CareerEntry, "id">) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState(initial);
  const initialDateRange = splitDateRange(initial.dateRange);
  const [startDate, setStartDate] = useState(initialDateRange.startDate);
  const [endDate, setEndDate] = useState(initialDateRange.endDate);

  function handleConfirm() {
    onConfirm({
      ...form,
      dateRange: buildDateRange(startDate, endDate),
    });
  }

  return (
    <div className="space-y-3 rounded-sm border border-cyan-200/60 bg-cyan-50/40 p-5 dark:border-cyan-900/30 dark:bg-cyan-950/20">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Job title / Role</label>
          <input className={inputCls} placeholder="e.g. Brand Ambassador" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
        </div>
        <div>
          <label className={labelCls}>Organization</label>
          <input className={inputCls} placeholder="e.g. Notion" value={form.organization} onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))} />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <DatePickerField
          label="Start date"
          value={startDate}
          placeholder="Select start date"
          onChange={setStartDate}
        />
        <DatePickerField
          label="End date"
          value={endDate}
          placeholder="Select end date"
          allowPresent
          onChange={setEndDate}
        />
        <div>
          <label className={labelCls}>Location</label>
          <input className={inputCls} placeholder="e.g. Remote / San Francisco" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
        </div>
      </div>
      <div>
        <label className={labelCls}>Description</label>
        <textarea className={`${inputCls} min-h-20 resize-none`} placeholder="Describe your role and impact…" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
      </div>
      <div className="flex gap-2 pt-1">
        <Button size="sm" onClick={handleConfirm} disabled={!form.title.trim()} className="rounded-full bg-slate-900 text-white hover:bg-slate-800">
          <Save className="mr-1 size-3.5" /> Save entry
        </Button>
        <Button size="sm" variant="outline" onClick={onCancel} className="rounded-full">Cancel</Button>
      </div>
    </div>
  );
}

export function CareerArc({ entries, isOwner, onSave }: CareerArcProps) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  function addEntry(data: Omit<CareerEntry, "id">) {
    onSave([{ id: genId(), ...data }, ...entries]);
    setAdding(false);
  }

  function updateEntry(id: string, data: Omit<CareerEntry, "id">) {
    onSave(entries.map((e) => (e.id === id ? { id, ...data } : e)));
    setEditingId(null);
  }

  function removeEntry(id: string) {
    onSave(entries.filter((e) => e.id !== id));
  }

  return (
    <section
      className="app-deep-card rounded-sm border border-[#d6d9dc] px-5 py-5 shadow-none dark:border-white/10 sm:px-6 sm:py-6"
      style={{ fontFamily: LINKEDIN_FONT_FAMILY }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-[20px] font-semibold leading-7 tracking-[0] text-[#191919] dark:text-white">
            Career arc
          </h2>
          <p className="mt-1 max-w-3xl break-words text-[14px] leading-5 tracking-[0] text-[#666666] dark:text-slate-300">
            Past roles, brand partnerships, and the relationships that shaped how I work today.
          </p>
        </div>
        {isOwner && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setAdding(true)}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#d6d9dc] bg-white px-3 py-1.5 text-[14px] font-semibold text-[#191919] shadow-none transition hover:border-[#0a66c2] hover:text-[#0a66c2] dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
          >
            <Plus className="size-3.5" /> Add entry
          </Button>
        )}
      </div>

      {adding && (
        <div className="mt-6">
          <EntryForm initial={emptyEntry} onConfirm={addEntry} onCancel={() => setAdding(false)} />
        </div>
      )}

      {entries.length === 0 && !adding && isOwner && (
        <div className="mt-6 rounded-sm border border-dashed border-[#d6d9dc] bg-[#f3f2ef]/50 p-8 text-center dark:border-white/10 dark:bg-white/[0.03]">
          <Building2 className="mx-auto mb-3 size-8 text-slate-300" />
          <p className="text-[14px] font-semibold leading-5 text-[#191919] dark:text-white">No career entries yet</p>
          <p className="mt-1 text-[14px] leading-5 text-[#666666] dark:text-slate-300">
            Add past roles, brand partnerships, and experience.
          </p>
          <Button
            type="button"
            size="sm"
            onClick={() => setAdding(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0a66c2] px-4 py-2 text-[14px] font-semibold text-white transition hover:bg-[#084f97]"
          >
            <Plus className="size-3.5" /> Add your first entry
          </Button>
        </div>
      )}

      {entries.length > 0 && (
        <ol className="relative mt-6 space-y-8 pl-9 before:absolute before:bottom-0 before:left-[10px] before:top-0 before:w-[3px] before:rounded-full before:bg-[#e6e8eb] dark:before:bg-white/10">
          {entries.map((entry) => (
            <li key={entry.id} className="group relative min-h-24">
              <span className="absolute -left-[35px] top-1 flex size-[28px] items-center justify-center rounded-full bg-white dark:bg-[#101827]">
                <span className="size-[22px] rounded-full border-[3px] border-[#0a86a8] bg-white dark:bg-[#101827]" />
              </span>
              {editingId === entry.id ? (
                <EntryForm
                  initial={{
                    title: entry.title,
                    organization: entry.organization,
                    dateRange: entry.dateRange,
                    location: entry.location,
                    description: entry.description,
                    isVerified: entry.isVerified,
                  }}
                  onConfirm={(data) => updateEntry(entry.id, data)}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <>
                  <div className="flex min-w-0 items-start justify-between gap-4">
                    <div className="min-w-0">
                      {entry.dateRange && (
                        <p className="break-words text-[14px] font-semibold uppercase leading-5 tracking-[0.16em] text-[#666666] dark:text-slate-400">
                          {entry.dateRange}
                        </p>
                      )}
                      <h3 className="mt-2 break-words text-[14px] font-semibold leading-5 tracking-[0] text-[#191919] dark:text-white">
                        {entry.title}
                      </h3>
                      {entry.organization && (
                        <p className="mt-1 break-words text-[14px] leading-5 tracking-[0] text-[#666666] dark:text-slate-300">
                          {entry.organization}
                        </p>
                      )}
                      {entry.location && (
                        <p className="mt-1 break-words text-[14px] leading-5 tracking-[0] text-[#666666] dark:text-slate-300">
                          {entry.location}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {entry.isVerified && (
                        <Badge
                          variant="outline"
                          className="w-fit rounded border-none bg-[#e8f3ff] text-[14px] font-semibold text-[#0a66c2] dark:bg-[#0a66c2]/15 dark:text-sky-200"
                        >
                          <CheckCircle2 className="mr-1 size-3.5" /> Deal Verified
                        </Badge>
                      )}
                      {isOwner && (
                        <div className="flex gap-1.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            onClick={() => setEditingId(entry.id)}
                            className="rounded-full p-1.5 text-[#666666] transition hover:bg-[#f3f2ef] hover:text-[#0a66c2] dark:text-slate-300 dark:hover:bg-white/[0.08]"
                            aria-label={`Edit ${entry.title}`}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            onClick={() => removeEntry(entry.id)}
                            className="rounded-full p-1.5 text-[#666666] transition hover:bg-[#f3f2ef] hover:text-rose-600 dark:text-slate-300 dark:hover:bg-white/[0.08]"
                            aria-label={`Remove ${entry.title}`}
                          >
                            <X className="size-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                  {entry.description && (
                    <p className="mt-3 break-words text-[14px] leading-6 tracking-[0] text-[#666666] dark:text-slate-300">
                      {entry.description}
                    </p>
                  )}
                </>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
