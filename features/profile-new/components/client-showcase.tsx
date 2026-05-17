"use client";

import { Building2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { AgencyClientEntry } from "@/features/profile-new/agency-types";
import { genId } from "@/features/profile-new/utils";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-sm font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

type ClientShowcaseProps = {
  items: AgencyClientEntry[];
  isOwner: boolean;
  onSave: (items: AgencyClientEntry[]) => void;
};

const emptyDraft: Omit<AgencyClientEntry, "id"> = {
  name: "",
  industry: "",
  engagementType: "",
  outcome: "",
  year: "",
};

function ClientForm({
  initial,
  onConfirm,
  onCancel,
}: {
  initial: Omit<AgencyClientEntry, "id">;
  onConfirm: (data: Omit<AgencyClientEntry, "id">) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState(initial);

  return (
    <div className="space-y-3 rounded-2xl border border-emerald-200/60 bg-emerald-50/40 p-5 dark:border-emerald-900/30 dark:bg-emerald-950/20">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Client / brand name</label>
          <input className={inputCls} placeholder="Kora Studio" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </div>
        <div>
          <label className={labelCls}>Industry</label>
          <input className={inputCls} placeholder="Fashion / Lifestyle" value={form.industry} onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))} />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Engagement type</label>
          <input className={inputCls} placeholder="Full campaign management" value={form.engagementType} onChange={(e) => setForm((f) => ({ ...f, engagementType: e.target.value }))} />
        </div>
        <div>
          <label className={labelCls}>Year</label>
          <input className={inputCls} placeholder="2024" value={form.year} onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))} />
        </div>
      </div>
      <div>
        <label className={labelCls}>Outcome</label>
        <textarea className={`${inputCls} min-h-14 resize-none`} placeholder="Key results or highlights from this engagement…" value={form.outcome} onChange={(e) => setForm((f) => ({ ...f, outcome: e.target.value }))} />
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

export function ClientShowcase({ items, isOwner, onSave }: ClientShowcaseProps) {
  const [addingNew, setAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  function handleAdd(data: Omit<AgencyClientEntry, "id">) {
    onSave([...items, { ...data, id: genId() }]);
    setAddingNew(false);
  }

  function handleEdit(id: string, data: Omit<AgencyClientEntry, "id">) {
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
            <Building2 className="size-5 text-emerald-500" />
            Client showcase
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Brands and organizations this agency has worked with.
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

      <div className="space-y-3">
        {addingNew && (
          <ClientForm initial={emptyDraft} onConfirm={handleAdd} onCancel={() => setAddingNew(false)} />
        )}

        {items.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) =>
              editingId === item.id ? (
                <div key={item.id} className="sm:col-span-2 lg:col-span-3">
                  <ClientForm
                    initial={{ name: item.name, industry: item.industry, engagementType: item.engagementType, outcome: item.outcome, year: item.year }}
                    onConfirm={(data) => handleEdit(item.id, data)}
                    onCancel={() => setEditingId(null)}
                  />
                </div>
              ) : (
                <article
                  key={item.id}
                  className="group relative rounded-[1.6rem] border border-slate-200/60 bg-white/60 p-5 shadow-sm backdrop-blur-sm dark:border-slate-700/60 dark:bg-slate-800/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                      <Building2 className="size-4 text-slate-400" />
                    </div>
                    {isOwner && (
                      <div className="hidden gap-1 group-hover:flex">
                        <button onClick={() => setEditingId(item.id)} className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-cyan-600 dark:border-slate-700 dark:bg-slate-800">
                          <Pencil className="size-3" />
                        </button>
                        <button onClick={() => handleDelete(item.id)} className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-rose-500 dark:border-slate-700 dark:bg-slate-800">
                          <Trash2 className="size-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  <h3 className="font-heading mt-3 text-[20px] font-semibold text-slate-900 dark:text-white">
                    {item.name}
                  </h3>
                  {item.industry && (
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{item.industry}</p>
                  )}
                  {item.engagementType && (
                    <p className="mt-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                      {item.engagementType}
                    </p>
                  )}
                  {item.outcome && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.outcome}
                    </p>
                  )}
                  {item.year && (
                    <p className="mt-3 text-sm font-semibold uppercase tracking-wider text-slate-400">
                      {item.year}
                    </p>
                  )}
                </article>
              )
            )}
          </div>
        ) : !addingNew ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center dark:border-slate-700 dark:bg-slate-800/30">
            <Building2 className="mx-auto mb-2 size-7 text-slate-300 dark:text-slate-600" />
            <p className="text-sm text-slate-500">No clients added yet.</p>
            {isOwner && (
              <button onClick={() => setAddingNew(true)} className="mt-3 text-sm font-medium text-cyan-600 hover:underline dark:text-cyan-400">
                Add first client
              </button>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
