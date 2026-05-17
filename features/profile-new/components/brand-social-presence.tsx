"use client";

import { ArrowUpRight, Link2, Pencil, Plus, Save, Share2, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { BrandSocialLink } from "@/features/profile-new/brand-types";
import { genId } from "@/features/profile-new/utils";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-sm font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

type BrandSocialPresenceProps = {
  items: BrandSocialLink[];
  isOwner: boolean;
  onSave: (items: BrandSocialLink[]) => void;
};

const emptyDraft: Omit<BrandSocialLink, "id"> = {
  platform: "",
  url: "",
  contentLabel: "",
};

function LinkForm({
  initial,
  onConfirm,
  onCancel,
}: {
  initial: Omit<BrandSocialLink, "id">;
  onConfirm: (data: Omit<BrandSocialLink, "id">) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState(initial);

  return (
    <div className="space-y-3 rounded-2xl border border-cyan-200/60 bg-cyan-50/40 p-5 dark:border-cyan-900/30 dark:bg-cyan-950/20">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Platform</label>
          <input className={inputCls} placeholder="Instagram, YouTube, LinkedIn…" value={form.platform} onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))} />
        </div>
        <div>
          <label className={labelCls}>URL</label>
          <input className={inputCls} placeholder="https://instagram.com/yourbrand" value={form.url} onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))} />
        </div>
      </div>
      <div>
        <label className={labelCls}>Content description</label>
        <input className={inputCls} placeholder="Reels · Stories · UGC" value={form.contentLabel} onChange={(e) => setForm((f) => ({ ...f, contentLabel: e.target.value }))} />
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

export function BrandSocialPresence({ items, isOwner, onSave }: BrandSocialPresenceProps) {
  const [addingNew, setAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  function handleAdd(data: Omit<BrandSocialLink, "id">) {
    onSave([...items, { ...data, id: genId() }]);
    setAddingNew(false);
  }

  function handleEdit(id: string, data: Omit<BrandSocialLink, "id">) {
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
            <Share2 className="size-5 text-cyan-600" />
            Social presence
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Channels where this brand publishes — read them before pitching.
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
          <LinkForm initial={emptyDraft} onConfirm={handleAdd} onCancel={() => setAddingNew(false)} />
        )}

        {items.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) =>
              editingId === item.id ? (
                <div key={item.id} className="sm:col-span-2 lg:col-span-3">
                  <LinkForm
                    initial={{ platform: item.platform, url: item.url, contentLabel: item.contentLabel }}
                    onConfirm={(data) => handleEdit(item.id, data)}
                    onCancel={() => setEditingId(null)}
                  />
                </div>
              ) : (
                <div
                  key={item.id}
                  className="group relative overflow-hidden rounded-[1.6rem] border border-slate-200/60 bg-white/60 p-5 shadow-sm backdrop-blur-sm dark:border-slate-700/60 dark:bg-slate-800/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex size-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                      <Link2 className="size-4 text-slate-500" />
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
                  <p className="mt-3 font-heading text-[20px] font-semibold text-slate-900 dark:text-white">{item.platform}</p>
                  {item.contentLabel && (
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{item.contentLabel}</p>
                  )}
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-200/60 bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-700 transition hover:bg-amber-100 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-300"
                    >
                      View channel <ArrowUpRight className="size-3" />
                    </a>
                  )}
                </div>
              )
            )}
          </div>
        ) : !addingNew ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center dark:border-slate-700 dark:bg-slate-800/30">
            <Share2 className="mx-auto mb-2 size-7 text-slate-300 dark:text-slate-600" />
            <p className="text-sm text-slate-500">No social channels added yet.</p>
            {isOwner && (
              <button onClick={() => setAddingNew(true)} className="mt-3 text-sm font-medium text-cyan-600 hover:underline dark:text-cyan-400">
                Add first channel
              </button>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
