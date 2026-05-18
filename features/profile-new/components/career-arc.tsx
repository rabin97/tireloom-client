"use client";

import { format } from "date-fns";
import { Building2, CalendarIcon, CheckCircle2, Pencil, Plus, Save, X } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  const [managing, setManaging] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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
      className="app-deep-card rounded-sm border border-[#d6d9dc] bg-white px-5 py-5 shadow-none dark:border-white/10 dark:bg-[#1b1b1b] sm:px-6 sm:py-6"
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
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              onClick={() => setAdding(true)}
              className="h-10 w-10 rounded-full text-[#666666] transition hover:bg-[#f3f2ef] dark:text-slate-300 dark:hover:bg-white/[0.08]"
              aria-label="Add entry"
            >
              <Plus className="size-6" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              onClick={() => setManaging(true)}
              className="h-10 w-10 rounded-full text-[#666666] transition hover:bg-[#f3f2ef] dark:text-slate-300 dark:hover:bg-white/[0.08]"
              aria-label="Manage section"
            >
              <Pencil className="size-5" />
            </Button>
          </div>
        )}
      </div>

      <Dialog open={managing} onOpenChange={setManaging}>
        <DialogContent className="max-h-[90vh] flex flex-col sm:max-w-2xl gap-0 p-0 rounded-sm shadow-2xl dark:border-white/10 dark:bg-[#0f1a2e] overflow-hidden">
          <DialogHeader className="shrink-0 border-b border-slate-200/70 p-5 dark:border-white/10">
            <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
              Manage Career
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {entries.length === 0 ? (
              <p className="text-slate-500 text-sm">No experience entries to manage.</p>
            ) : (
              entries.map(entry => (
                <div key={entry.id} className="flex items-start gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#f3f2ef] dark:bg-white/5">
                    <Building2 className="size-6 text-[#666666] dark:text-slate-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-slate-900 dark:text-white break-words">{entry.title}</h4>
                        {entry.organization && <p className="text-sm text-slate-700 dark:text-slate-300 break-words mt-0.5">{entry.organization}</p>}
                        {entry.dateRange && <p className="text-sm text-slate-500 dark:text-slate-400 break-words mt-0.5">{entry.dateRange}</p>}
                        {entry.location && <p className="text-sm text-slate-500 dark:text-slate-400 break-words mt-0.5">{entry.location}</p>}
                        {entry.isVerified && (
                          <Badge
                            variant="outline"
                            className="mt-2 w-fit rounded border-none bg-primary/10 text-[12px] font-semibold text-primary dark:bg-primary/15 dark:text-primary"
                          >
                            <CheckCircle2 className="mr-1 size-3" /> Verified
                          </Badge>
                        )}
                      </div>
                      <div className="flex gap-2 shrink-0 ml-4">
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => setEditingId(entry.id)}
                          className="rounded-full text-slate-500 hover:text-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/20"
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => setDeletingId(entry.id)}
                          className="rounded-full text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                        >
                          <X className="size-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
        <DialogContent className="sm:max-w-md rounded-sm p-6 shadow-2xl dark:border-white/10 dark:bg-[#0f1a2e]">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-slate-900 dark:text-white">Delete Experience</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-slate-600 dark:text-slate-300">Are you sure you want to delete this experience entry? This action cannot be undone.</p>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setDeletingId(null)} className="rounded-full">Cancel</Button>
            <Button onClick={() => { if (deletingId) removeEntry(deletingId); setDeletingId(null); }} className="rounded-full bg-rose-600 text-white hover:bg-rose-700">Delete</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="max-h-[90vh] flex flex-col sm:max-w-2xl gap-0 p-0 rounded-sm shadow-2xl dark:border-white/10 dark:bg-[#0f1a2e] overflow-hidden">
          <DialogHeader className="shrink-0 border-b border-slate-200/70 p-5 dark:border-white/10">
            <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
              Add Experience
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto p-6">
            <EntryForm initial={emptyEntry} onConfirm={addEntry} onCancel={() => setAdding(false)} />
          </div>
        </DialogContent>
      </Dialog>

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
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-[14px] font-semibold text-primary-foreground transition hover:bg-primary/85"
          >
            <Plus className="size-3.5" /> Add your first entry
          </Button>
        </div>
      )}

      {entries.length > 0 && (
        <ul className="mt-4 flex flex-col">
          {entries.map((entry, idx) => (
            <li key={entry.id} className={`group relative py-5 ${idx !== entries.length - 1 ? 'border-b border-[#e6e8eb] dark:border-white/10' : ''}`}>
              <Dialog open={editingId === entry.id} onOpenChange={(open) => !open && setEditingId(null)}>
                <DialogContent className="max-h-[90vh] flex flex-col sm:max-w-2xl gap-0 p-0 rounded-sm shadow-2xl dark:border-white/10 dark:bg-[#0f1a2e] overflow-hidden">
                  <DialogHeader className="shrink-0 border-b border-slate-200/70 p-5 dark:border-white/10">
                    <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
                      Edit Experience
                    </DialogTitle>
                  </DialogHeader>
                  <div className="flex-1 overflow-y-auto p-6">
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
                  </div>
                </DialogContent>
              </Dialog>
              <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#f3f2ef] dark:bg-white/5">
                    <Building2 className="size-6 text-[#666666] dark:text-slate-400" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="break-words text-[16px] font-semibold leading-snug tracking-[0] text-[#191919] dark:text-white">
                          {entry.title}
                        </h3>
                        {entry.organization && (
                          <p className="mt-0.5 break-words text-[14px] leading-snug tracking-[0] text-[#191919] dark:text-white">
                            {entry.organization}
                          </p>
                        )}
                        {entry.dateRange && (
                          <p className="mt-0.5 break-words text-[14px] leading-snug tracking-[0] text-[#666666] dark:text-slate-400">
                            {entry.dateRange}
                          </p>
                        )}
                        {entry.location && (
                          <p className="mt-0.5 break-words text-[14px] leading-snug tracking-[0] text-[#666666] dark:text-slate-400">
                            {entry.location}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {entry.isVerified && (
                          <Badge
                            variant="outline"
                            className="w-fit rounded border-none bg-primary/10 text-[14px] font-semibold text-primary dark:bg-primary/15 dark:text-primary"
                          >
                            <CheckCircle2 className="mr-1 size-3.5" /> Verified
                          </Badge>
                        )}
                      </div>
                    </div>
                    {entry.description && (
                      <p className="mt-3 whitespace-pre-wrap break-words text-[14px] leading-5 tracking-[0] text-[#191919] dark:text-slate-300">
                        {entry.description}
                      </p>
                    )}
                  </div>
                </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
