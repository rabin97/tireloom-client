"use client";

import { Briefcase, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { AgencyServiceEntry } from "@/features/profile-new/agency-types";
import { genId } from "@/features/profile-new/utils";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-sm font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

const WASH_COLORS = ["from-violet-500/15", "from-cyan-500/15", "from-emerald-500/15", "from-amber-500/15"];

type ServiceOfferingsProps = {
  items: AgencyServiceEntry[];
  isOwner: boolean;
  onSave: (items: AgencyServiceEntry[]) => void;
};

const emptyDraft: Omit<AgencyServiceEntry, "id"> = {
  name: "",
  category: "",
  description: "",
  deliverable: "",
  tags: [],
};

function ServiceForm({
  initial,
  onConfirm,
  onCancel,
}: {
  initial: Omit<AgencyServiceEntry, "id">;
  onConfirm: (data: Omit<AgencyServiceEntry, "id">) => void;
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

  return (
    <div className="space-y-3 rounded-2xl border border-violet-200/60 bg-violet-50/40 p-5 dark:border-violet-900/30 dark:bg-violet-950/20">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Service name</label>
          <input className={inputCls} placeholder="Full-cycle campaign management" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </div>
        <div>
          <label className={labelCls}>Category</label>
          <input className={inputCls} placeholder="Campaign, Retainer, Sourcing…" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} />
        </div>
      </div>
      <div>
        <label className={labelCls}>Description</label>
        <textarea className={`${inputCls} min-h-16 resize-none`} placeholder="What this service covers and how you deliver it…" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
      </div>
      <div>
        <label className={labelCls}>Key deliverable</label>
        <input className={inputCls} placeholder="End-to-end delivery with reporting" value={form.deliverable} onChange={(e) => setForm((f) => ({ ...f, deliverable: e.target.value }))} />
      </div>
      <div>
        <label className={labelCls}>Tags (press Enter)</label>
        <div className="mb-2 flex flex-wrap gap-1.5">
          {form.tags.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium text-slate-700">
              {tag}
              <button onClick={() => setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }))} className="text-slate-400 hover:text-rose-500">
                <X className="size-2.5" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input className={inputCls} placeholder="Add tag…" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())} />
          <button type="button" onClick={addTag} className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50">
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

export function ServiceOfferings({ items, isOwner, onSave }: ServiceOfferingsProps) {
  const [addingNew, setAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  function handleAdd(data: Omit<AgencyServiceEntry, "id">) {
    onSave([...items, { ...data, id: genId() }]);
    setAddingNew(false);
  }

  function handleEdit(id: string, data: Omit<AgencyServiceEntry, "id">) {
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
            <Briefcase className="size-5 text-violet-500" />
            Service offerings
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            What this agency delivers — from brief to reporting.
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
          <ServiceForm initial={emptyDraft} onConfirm={handleAdd} onCancel={() => setAddingNew(false)} />
        )}

        {items.map((item, index) =>
          editingId === item.id ? (
            <ServiceForm
              key={item.id}
              initial={{ name: item.name, category: item.category, description: item.description, deliverable: item.deliverable, tags: item.tags }}
              onConfirm={(data) => handleEdit(item.id, data)}
              onCancel={() => setEditingId(null)}
            />
          ) : (
            <article
              key={item.id}
              className={`group relative overflow-hidden rounded-[1.6rem] border border-slate-200/60 bg-gradient-to-br to-transparent p-5 dark:border-slate-700/60 ${WASH_COLORS[index % WASH_COLORS.length]}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {item.category}
                  </p>
                  <h3 className="font-heading mt-1.5 text-[20px] font-semibold text-slate-900 dark:text-white">
                    {item.name}
                  </h3>
                </div>
                {isOwner && (
                  <div className="hidden shrink-0 gap-1 group-hover:flex">
                    <button onClick={() => setEditingId(item.id)} className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-cyan-600 dark:border-slate-700 dark:bg-slate-800">
                      <Pencil className="size-3.5" />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-rose-500 dark:border-slate-700 dark:bg-slate-800">
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.description}</p>

              {item.deliverable && (
                <p className="mt-2 text-sm font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                  ↳ {item.deliverable}
                </p>
              )}

              {item.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-slate-200/70 bg-white/80 px-2.5 py-1 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </article>
          )
        )}

        {items.length === 0 && !addingNew && (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center dark:border-slate-700 dark:bg-slate-800/30">
            <Briefcase className="mx-auto mb-2 size-7 text-slate-300 dark:text-slate-600" />
            <p className="text-sm text-slate-500">No services added yet.</p>
            {isOwner && (
              <button onClick={() => setAddingNew(true)} className="mt-3 text-sm font-medium text-cyan-600 hover:underline dark:text-cyan-400">
                Add first service
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
