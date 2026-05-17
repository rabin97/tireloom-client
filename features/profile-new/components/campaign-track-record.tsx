"use client";

import { Pencil, Plus, Save, TrendingUp, Trash2, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BrandCampaignEntry, BrandCampaignOutcome } from "@/features/profile-new/brand-types";
import { genId } from "@/features/profile-new/utils";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-sm font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

const OUTCOME_CLASSES: Record<BrandCampaignOutcome, string> = {
  "Repeat collab": "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300",
  "Performance lift": "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/30 dark:text-violet-300",
  "Brand launch": "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300",
  "UGC campaign": "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-800 dark:bg-cyan-950/30 dark:text-cyan-300",
};

const WASH_COLORS = ["from-amber-500/15", "from-cyan-500/15", "from-violet-500/15", "from-emerald-500/15"];

const emptyDraft: Omit<BrandCampaignEntry, "id"> = {
  year: "",
  title: "",
  outcome: "Repeat collab",
  body: "",
  chips: [],
};

type CampaignFormProps = {
  initial: Omit<BrandCampaignEntry, "id">;
  onConfirm: (data: Omit<BrandCampaignEntry, "id">) => void;
  onCancel: () => void;
};

function CampaignForm({ initial, onConfirm, onCancel }: CampaignFormProps) {
  const [form, setForm] = useState(initial);
  const [chipInput, setChipInput] = useState("");

  function addChip() {
    const val = chipInput.trim();
    if (!val || form.chips.includes(val)) return;
    setForm((f) => ({ ...f, chips: [...f.chips, val] }));
    setChipInput("");
  }

  return (
    <div className="space-y-3 rounded-2xl border border-amber-200/60 bg-amber-50/40 p-5 dark:border-amber-900/30 dark:bg-amber-950/20">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Campaign title</label>
          <input className={inputCls} placeholder="Campaign name…" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
        </div>
        <div>
          <label className={labelCls}>Year</label>
          <input className={inputCls} placeholder="2024" value={form.year} onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))} />
        </div>
      </div>
      <div>
        <label className={labelCls}>Outcome</label>
        <select className={inputCls} value={form.outcome} onChange={(e) => setForm((f) => ({ ...f, outcome: e.target.value as BrandCampaignOutcome }))}>
          {(["Repeat collab", "Performance lift", "Brand launch", "UGC campaign"] as BrandCampaignOutcome[]).map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelCls}>Summary</label>
        <textarea className={`${inputCls} min-h-16 resize-none`} placeholder="What happened, what worked…" value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} />
      </div>
      <div>
        <label className={labelCls}>Tags (press Enter)</label>
        <div className="mb-2 flex flex-wrap gap-1.5">
          {form.chips.map((chip) => (
            <span key={chip} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium text-slate-700">
              {chip}
              <button onClick={() => setForm((f) => ({ ...f, chips: f.chips.filter((c) => c !== chip) }))} className="text-slate-400 hover:text-rose-500">
                <X className="size-2.5" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input className={inputCls} placeholder="Add tag…" value={chipInput} onChange={(e) => setChipInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addChip())} />
          <button type="button" onClick={addChip} className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50">
            <Plus className="size-4" />
          </button>
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <Button size="sm" onClick={() => onConfirm(form)} className="rounded-full bg-slate-900 text-white hover:bg-slate-800">
          <Save className="mr-1 size-3.5" /> Save
        </Button>
        <Button size="sm" variant="outline" onClick={onCancel} className="rounded-full">Cancel</Button>
      </div>
    </div>
  );
}

type CampaignTrackRecordProps = {
  items: BrandCampaignEntry[];
  isOwner: boolean;
  onSave: (items: BrandCampaignEntry[]) => void;
};

export function CampaignTrackRecord({ items, isOwner, onSave }: CampaignTrackRecordProps) {
  const [addingNew, setAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  function handleAdd(data: Omit<BrandCampaignEntry, "id">) {
    onSave([...items, { ...data, id: genId() }]);
    setAddingNew(false);
  }

  function handleEdit(id: string, data: Omit<BrandCampaignEntry, "id">) {
    onSave(items.map((item) => (item.id === id ? { ...data, id } : item)));
    setEditingId(null);
  }

  function handleDelete(id: string) {
    onSave(items.filter((item) => item.id !== id));
  }

  return (
    <section className="app-deep-card rounded-[2rem] border border-slate-200/60 p-6 shadow-sm dark:border-slate-800">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="profile-section-title font-heading flex items-center gap-2 text-2xl font-semibold text-slate-900 dark:text-white">
            <TrendingUp className="size-5 text-amber-500" />
            Campaign track record
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Closed campaigns become trust signals for creators evaluating this brand.
          </p>
        </div>
        {isOwner && (
          <button
            onClick={() => setAddingNew(true)}
            className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <Plus className="size-4" /> Add
          </button>
        )}
      </div>

      <div className="space-y-4">
        {addingNew && (
          <CampaignForm initial={emptyDraft} onConfirm={handleAdd} onCancel={() => setAddingNew(false)} />
        )}

        {items.map((item, index) =>
          editingId === item.id ? (
            <CampaignForm
              key={item.id}
              initial={{ year: item.year, title: item.title, outcome: item.outcome, body: item.body, chips: item.chips }}
              onConfirm={(data) => handleEdit(item.id, data)}
              onCancel={() => setEditingId(null)}
            />
          ) : (
            <article
              key={item.id}
              className={cn(
                "group relative overflow-hidden rounded-[1.6rem] border border-slate-200/60 bg-gradient-to-br to-transparent p-5 dark:border-slate-700/60",
                WASH_COLORS[index % WASH_COLORS.length],
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {item.year}
                  </p>
                  <h3 className="font-heading mt-1.5 text-[20px] font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className={cn("rounded-full border px-3 py-1 text-sm font-semibold", OUTCOME_CLASSES[item.outcome])}>
                    {item.outcome}
                  </span>
                  {isOwner && (
                    <div className="hidden gap-1 group-hover:flex">
                      <button onClick={() => setEditingId(item.id)} className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-cyan-600 dark:border-slate-700 dark:bg-slate-800">
                        <Pencil className="size-3.5" />
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-rose-500 dark:border-slate-700 dark:bg-slate-800">
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.body}</p>

              {item.chips.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {item.chips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-full border border-slate-200/70 bg-white/80 px-2.5 py-1 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              )}
            </article>
          )
        )}

        {items.length === 0 && !addingNew && (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center dark:border-slate-700 dark:bg-slate-800/30">
            <TrendingUp className="mx-auto mb-2 size-7 text-slate-300 dark:text-slate-600" />
            <p className="text-sm text-slate-500">No campaigns added yet.</p>
            {isOwner && (
              <button onClick={() => setAddingNew(true)} className="mt-3 text-sm font-medium text-cyan-600 hover:underline dark:text-cyan-400">
                Add your first campaign
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
