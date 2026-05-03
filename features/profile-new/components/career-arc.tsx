"use client";

import { Building2, CheckCircle2, Pencil, Plus, Save, X } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ComingSoonLock } from "@/features/profile-new/components/coming-soon-lock";
import type { CareerEntry } from "@/features/profile-new/types";
import { genId } from "@/features/profile-new/utils";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

const NODE_COLORS = [
  "bg-slate-900 text-white",
  "bg-cyan-600 text-white",
  "bg-indigo-500 text-white",
  "bg-violet-500 text-white",
  "bg-amber-500 text-white",
];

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

  return (
    <div className="space-y-3 rounded-2xl border border-cyan-200/60 bg-cyan-50/40 p-5 dark:border-cyan-900/30 dark:bg-cyan-950/20">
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
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Date range</label>
          <input className={inputCls} placeholder="e.g. Jan 2023 – Present" value={form.dateRange} onChange={(e) => setForm((f) => ({ ...f, dateRange: e.target.value }))} />
        </div>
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
        <Button size="sm" onClick={() => onConfirm(form)} disabled={!form.title.trim()} className="rounded-full bg-slate-900 text-white hover:bg-slate-800">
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
    <section>
      <ComingSoonLock>
      <div className="mb-6 flex items-center justify-between px-1">
        <div>
          <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
            Career Arc
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your professional timeline — past roles, brand ambassadorships, and the relationships that shaped how you create today.
          </p>
        </div>
        {isOwner && (
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-cyan-300 hover:text-cyan-700"
          >
            <Plus className="size-3.5" /> Add entry
          </button>
        )}
      </div>

      {adding && (
        <div className="mb-6">
          <EntryForm initial={emptyEntry} onConfirm={addEntry} onCancel={() => setAdding(false)} />
        </div>
      )}

      {entries.length === 0 && !adding && isOwner && (
        <div className="mb-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center dark:border-slate-800 dark:bg-slate-900/20">
          <Building2 className="mx-auto mb-3 size-8 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No career entries yet</p>
          <p className="mt-1 text-xs text-slate-500">Add past roles, brand partnerships, and experience.</p>
          <button onClick={() => setAdding(true)} className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
            <Plus className="size-3.5" /> Add your first entry
          </button>
        </div>
      )}

      {entries.length > 0 && (
        <div className="app-panel rounded-[2rem] border border-slate-200/60 p-6 dark:border-slate-800 sm:p-8">
          <div className="relative space-y-8 before:absolute before:inset-0 before:ml-6 before:h-full before:w-0.5 before:-translate-x-px before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent dark:before:via-slate-800 md:before:mx-auto md:before:translate-x-0">
            {entries.map((entry, idx) => (
              <div
                key={entry.id}
                className="group relative flex items-start gap-4 md:justify-normal md:odd:flex-row-reverse"
              >
                {editingId === entry.id ? (
                  <div className="flex-1">
                    <EntryForm
                      initial={{ title: entry.title, organization: entry.organization, dateRange: entry.dateRange, location: entry.location, description: entry.description, isVerified: entry.isVerified }}
                      onConfirm={(data) => updateEntry(entry.id, data)}
                      onCancel={() => setEditingId(null)}
                    />
                  </div>
                ) : (
                  <>
                    {/* Node */}
                    <div
                      className={`z-10 flex size-12 shrink-0 items-center justify-center rounded-2xl border-4 border-white shadow-sm transition-transform group-hover:scale-110 dark:border-slate-950 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 ${NODE_COLORS[idx % NODE_COLORS.length]}`}
                    >
                      <Building2 className="size-5" />
                    </div>

                    {/* Card */}
                    <div className="w-[calc(100%-4rem)] rounded-2xl border border-slate-100 bg-white/50 p-5 shadow-sm transition-all group-hover:border-slate-200 group-hover:shadow-md dark:border-slate-800/60 dark:bg-slate-900/50 dark:group-hover:border-slate-700 md:w-[calc(50%-3rem)]">
                      <div className="mb-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                          {entry.title}
                        </h3>
                        <div className="flex items-center gap-2">
                          {entry.isVerified && (
                            <Badge
                              variant="outline"
                              className="w-fit rounded border-none bg-slate-900 text-[10px] font-bold text-white"
                            >
                              <CheckCircle2 className="mr-1 size-3" /> Deal Verified
                            </Badge>
                          )}
                          {isOwner && (
                            <div className="flex gap-1.5 opacity-0 transition group-hover:opacity-100">
                              <button
                                onClick={() => setEditingId(entry.id)}
                                className="rounded-full border border-slate-200 bg-white p-1 text-slate-500 hover:border-cyan-300 hover:text-cyan-600"
                              >
                                <Pencil className="size-3" />
                              </button>
                              <button
                                onClick={() => removeEntry(entry.id)}
                                className="rounded-full border border-slate-200 bg-white p-1 text-slate-500 hover:border-rose-300 hover:text-rose-500"
                              >
                                <X className="size-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      <h4 className="mb-1 text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {entry.organization}
                      </h4>
                      <div className="mb-4 flex items-center gap-2 text-xs font-medium text-slate-400">
                        {entry.dateRange && <span>{entry.dateRange}</span>}
                        {entry.dateRange && entry.location && <span>•</span>}
                        {entry.location && <span>{entry.location}</span>}
                      </div>
                      {entry.description && (
                        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {entry.description}
                        </p>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      </ComingSoonLock>
    </section>
  );
}
