"use client";

import { ArrowUpRight, CheckCircle2, Pencil, Plus, Save, Trash2, TrendingUp, X } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { genId } from "@/features/profile-new/storage";
import type { ProofItem } from "@/features/profile-new/types";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

const WASH_COLORS = [
  "from-amber-600/20",
  "from-cyan-600/20",
  "from-violet-600/20",
  "from-emerald-600/20",
];
const ICON_COLORS = [
  "text-amber-500",
  "text-cyan-500",
  "text-violet-500",
  "text-emerald-500",
];

type FeaturedProofRackProps = {
  items: ProofItem[];
  isOwner: boolean;
  onSave: (items: ProofItem[]) => void;
};

const emptyDraft: Omit<ProofItem, "id"> = {
  title: "",
  client: "",
  platform: "",
  summary: "",
  result: "",
  tags: [],
  coverUrl: "",
};

function ProofForm({
  initial,
  onConfirm,
  onCancel,
}: {
  initial: Omit<ProofItem, "id">;
  onConfirm: (data: Omit<ProofItem, "id">) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState(initial);
  const [tagInput, setTagInput] = useState("");

  function addTag() {
    const val = tagInput.trim();
    if (!val || form.tags.includes(val)) return;
    setForm((f) => ({ ...f, tags: [...f.tags, val] }));
    setTagInput("");
  }

  function removeTag(tag: string) {
    setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }));
  }

  return (
    <div className="space-y-3 rounded-2xl border border-cyan-200/60 bg-cyan-50/40 p-5 dark:border-cyan-900/30 dark:bg-cyan-950/20">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Title</label>
          <input className={inputCls} placeholder="Campaign or project name…" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
        </div>
        <div>
          <label className={labelCls}>Client</label>
          <input className={inputCls} placeholder="Brand or client name…" value={form.client} onChange={(e) => setForm((f) => ({ ...f, client: e.target.value }))} />
        </div>
      </div>
      <div>
        <label className={labelCls}>Platform</label>
        <input className={inputCls} placeholder="e.g. YouTube + LinkedIn" value={form.platform} onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))} />
      </div>
      <div>
        <label className={labelCls}>Summary</label>
        <textarea className={`${inputCls} min-h-20 resize-none`} placeholder="Describe what you created and why it worked…" value={form.summary} onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))} />
      </div>
      <div>
        <label className={labelCls}>Verified result</label>
        <input className={inputCls} placeholder="e.g. 42k downloads, 1.2M views…" value={form.result} onChange={(e) => setForm((f) => ({ ...f, result: e.target.value }))} />
      </div>
      <div>
        <label className={labelCls}>Cover image URL</label>
        <input className={inputCls} placeholder="Paste an image URL for the thumbnail…" value={form.coverUrl} onChange={(e) => setForm((f) => ({ ...f, coverUrl: e.target.value }))} />
      </div>
      <div>
        <label className={labelCls}>Tags</label>
        <div className="mb-2 flex flex-wrap gap-1.5">
          {form.tags.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700">
              {tag}
              <button onClick={() => removeTag(tag)} className="text-slate-400 hover:text-rose-500"><X className="size-2.5" /></button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input className={inputCls} placeholder="Add a tag…" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())} />
          <button type="button" onClick={addTag} className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50"><Plus className="size-4" /></button>
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <Button size="sm" onClick={() => onConfirm(form)} disabled={!form.title.trim()} className="rounded-full bg-slate-900 text-white hover:bg-slate-800">
          <Save className="mr-1 size-3.5" /> Save proof
        </Button>
        <Button size="sm" variant="outline" onClick={onCancel} className="rounded-full">Cancel</Button>
      </div>
    </div>
  );
}

export function FeaturedProofRack({ items, isOwner, onSave }: FeaturedProofRackProps) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  function addItem(data: Omit<ProofItem, "id">) {
    onSave([{ id: genId(), ...data }, ...items]);
    setAdding(false);
  }

  function updateItem(id: string, data: Omit<ProofItem, "id">) {
    onSave(items.map((item) => (item.id === id ? { id, ...data } : item)));
    setEditingId(null);
  }

  function removeItem(id: string) {
    onSave(items.filter((item) => item.id !== id));
  }

  return (
    <section>
      <div className="mb-6 flex items-center justify-between px-1">
        <div>
          <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
            Proven Work Highlights
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Curated proof cases from past campaigns — the brand, the outcome, and why the work mattered. Add your strongest collaborations here to show buyers what you actually deliver.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {items.length > 2 && (
            <button className="flex items-center gap-1 text-sm font-medium text-cyan-600 hover:text-cyan-700">
              View all {items.length} <ArrowUpRight className="size-4" />
            </button>
          )}
          {isOwner && (
            <button
              onClick={() => setAdding(true)}
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-cyan-300 hover:text-cyan-700"
            >
              <Plus className="size-3.5" /> Add proof
            </button>
          )}
        </div>
      </div>

      {/* Owner instruction */}
      {isOwner && items.length === 0 && !adding && (
        <div className="mb-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center dark:border-slate-800 dark:bg-slate-900/20">
          <CheckCircle2 className="mx-auto mb-3 size-8 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No proof cases yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Add your best campaign outcomes to show brands what you can deliver.
          </p>
          <button onClick={() => setAdding(true)} className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
            <Plus className="size-3.5" /> Add your first proof case
          </button>
        </div>
      )}

      {adding && (
        <div className="mb-6">
          <ProofForm
            initial={emptyDraft}
            onConfirm={addItem}
            onCancel={() => setAdding(false)}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
        {items.map((item, idx) => (
          <div key={item.id}>
            {editingId === item.id ? (
              <ProofForm
                initial={{ title: item.title, client: item.client, platform: item.platform, summary: item.summary, result: item.result, tags: item.tags, coverUrl: item.coverUrl }}
                onConfirm={(data) => updateItem(item.id, data)}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <div className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-slate-200/60 bg-white transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
                {/* Visual header */}
                <div className="relative h-32 w-full overflow-hidden bg-slate-900">
                  {item.coverUrl ? (
                    <img
                      src={item.coverUrl}
                      alt={item.title}
                      className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-900" />
                  )}
                  <div className={`absolute inset-0 bg-gradient-to-br ${WASH_COLORS[idx % WASH_COLORS.length]} to-transparent mix-blend-multiply`} />
                  <div className="absolute left-4 top-4">
                    <Badge variant="secondary" className="border-none bg-white/90 font-medium text-slate-800 shadow-sm backdrop-blur">
                      {item.client || "Client"}
                    </Badge>
                  </div>
                  {item.platform && (
                    <div className="absolute bottom-4 right-4">
                      <div className={`flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-900/50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-md`}>
                        <TrendingUp className={`size-3.5 ${ICON_COLORS[idx % ICON_COLORS.length]}`} />
                        {item.platform}
                      </div>
                    </div>
                  )}
                  {isOwner && (
                    <div className="absolute right-4 top-4 hidden gap-1.5 group-hover:flex">
                      <button
                        onClick={() => setEditingId(item.id)}
                        className="rounded-full bg-white/90 p-1.5 text-slate-700 shadow backdrop-blur hover:bg-white"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="rounded-full bg-white/90 p-1.5 text-rose-500 shadow backdrop-blur hover:bg-white"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-heading text-xl font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <div className="mt-3 flex-1">
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.summary}
                    </p>
                  </div>
                  {item.result && (
                    <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 dark:border-emerald-900/30 dark:bg-emerald-950/20">
                      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-500">
                          Verified Result
                        </p>
                        <p className="text-[15px] font-semibold text-slate-900 dark:text-emerald-100">
                          {item.result}
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span key={tag} className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
