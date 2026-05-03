"use client";

import {
  ExternalLink,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Pencil,
  PlayCircle,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ComingSoonLock } from "@/features/profile-new/components/coming-soon-lock";
import { cn } from "@/lib/utils";
import type { PortfolioEntry } from "@/features/profile-new/types";
import { genId } from "@/features/profile-new/utils";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

const CONTENT_TYPES = ["video", "carousel", "post", "image"] as const;

type PortfolioGalleryProps = {
  items: PortfolioEntry[];
  isOwner: boolean;
  onSave: (items: PortfolioEntry[]) => void;
};

const emptyEntry: Omit<PortfolioEntry, "id"> = {
  type: "video",
  title: "",
  platform: "",
  date: "",
  url: "",
  brand: "",
  thumbnailUrl: "",
  likesCount: "",
  commentsCount: "",
};

function PortfolioForm({
  initial,
  onConfirm,
  onCancel,
}: {
  initial: Omit<PortfolioEntry, "id">;
  onConfirm: (data: Omit<PortfolioEntry, "id">) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState(initial);

  return (
    <div className="space-y-3 rounded-2xl border border-cyan-200/60 bg-cyan-50/40 p-5 dark:border-cyan-900/30 dark:bg-cyan-950/20">
      <div>
        <label className={labelCls}>Content type</label>
        <div className="flex flex-wrap gap-2">
          {CONTENT_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setForm((f) => ({ ...f, type: t }))}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold capitalize transition",
                form.type === t
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className={labelCls}>Title</label>
        <input
          className={inputCls}
          placeholder="Content title or description…"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Platform</label>
          <input
            className={inputCls}
            placeholder="e.g. YouTube, LinkedIn…"
            value={form.platform}
            onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))}
          />
        </div>
        <div>
          <label className={labelCls}>Date</label>
          <input
            className={inputCls}
            placeholder="e.g. Oct 2025"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Likes</label>
          <input
            className={inputCls}
            placeholder="e.g. 12k"
            value={form.likesCount}
            onChange={(e) => setForm((f) => ({ ...f, likesCount: e.target.value }))}
          />
        </div>
        <div>
          <label className={labelCls}>Comments</label>
          <input
            className={inputCls}
            placeholder="e.g. 450"
            value={form.commentsCount}
            onChange={(e) => setForm((f) => ({ ...f, commentsCount: e.target.value }))}
          />
        </div>
      </div>
      <div>
        <label className={labelCls}>Brand (if sponsored)</label>
        <input
          className={inputCls}
          placeholder="Brand name or leave blank"
          value={form.brand}
          onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
        />
      </div>
      <div>
        <label className={labelCls}>Thumbnail image URL</label>
        <input
          className={inputCls}
          placeholder="https://…"
          value={form.thumbnailUrl}
          onChange={(e) => setForm((f) => ({ ...f, thumbnailUrl: e.target.value }))}
        />
      </div>
      <div>
        <label className={labelCls}>Content URL (optional)</label>
        <input
          className={inputCls}
          placeholder="Link to the original post or video…"
          value={form.url}
          onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
        />
      </div>
      <div className="flex gap-2 pt-1">
        <Button
          size="sm"
          onClick={() => onConfirm(form)}
          disabled={!form.title.trim()}
          className="rounded-full bg-slate-900 text-white hover:bg-slate-800"
        >
          <Save className="mr-1 size-3.5" /> Save item
        </Button>
        <Button size="sm" variant="outline" onClick={onCancel} className="rounded-full">
          Cancel
        </Button>
      </div>
    </div>
  );
}

export function PortfolioGallery({ items, isOwner, onSave }: PortfolioGalleryProps) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  function addItem(data: Omit<PortfolioEntry, "id">) {
    onSave([{ id: genId(), ...data }, ...items]);
    setAdding(false);
  }

  function updateItem(id: string, data: Omit<PortfolioEntry, "id">) {
    onSave(items.map((item) => (item.id === id ? { id, ...data } : item)));
    setEditingId(null);
  }

  function removeItem(id: string) {
    onSave(items.filter((item) => item.id !== id));
  }

  const visibleItems = showAll ? items : items.slice(0, 4);

  return (
    <section>
      <ComingSoonLock>
      <div className="mb-6 flex items-center justify-between px-1">
        <div>
          <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
            Portfolio
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            A curated gallery of recent high-impact content.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {items.length > 4 && (
            <button
              onClick={() => setShowAll((s) => !s)}
              className="text-sm font-medium text-cyan-600 hover:text-cyan-700"
            >
              {showAll ? "Show less" : `View all ${items.length}`}
            </button>
          )}
          {isOwner && (
            <button
              onClick={() => setAdding(true)}
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-cyan-300 hover:text-cyan-700"
            >
              <Plus className="size-3.5" /> Add item
            </button>
          )}
        </div>
      </div>

      {adding && (
        <div className="mb-6">
          <PortfolioForm
            initial={emptyEntry}
            onConfirm={addItem}
            onCancel={() => setAdding(false)}
          />
        </div>
      )}

      {items.length === 0 && !adding && isOwner && (
        <div className="mb-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center dark:border-slate-800 dark:bg-slate-900/20">
          <ImageIcon className="mx-auto mb-3 size-8 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Portfolio is empty</p>
          <p className="mt-1 text-xs text-slate-500">Add your best content pieces so brands can see your output quality.</p>
          <button
            onClick={() => setAdding(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="size-3.5" /> Add your first piece
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {visibleItems.map((item) => (
          <div key={item.id}>
            {editingId === item.id ? (
              <PortfolioForm
                initial={{ type: item.type, title: item.title, platform: item.platform, date: item.date, url: item.url, brand: item.brand, thumbnailUrl: item.thumbnailUrl, likesCount: item.likesCount, commentsCount: item.commentsCount }}
                onConfirm={(data) => updateItem(item.id, data)}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <div className="group relative overflow-hidden rounded-[1.5rem] border border-slate-200/50 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                {/* Thumbnail */}
                <div className="aspect-video relative w-full overflow-hidden bg-slate-100">
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-200 dark:bg-slate-800">
                      <ImageIcon className="size-8 text-slate-400" />
                    </div>
                  )}
                  {/* Type icon */}
                  <div className="absolute right-3 top-3 text-white">
                    {item.type === "video" && <PlayCircle className="size-6 drop-shadow-md" />}
                    {item.type === "carousel" && <ImageIcon className="size-6 drop-shadow-md" />}
                    {(item.type === "post" || item.type === "image") && (
                      <ExternalLink className="size-5 drop-shadow-md" />
                    )}
                  </div>
                  {/* Brand badge */}
                  {item.brand && (
                    <div className="absolute bottom-3 left-3">
                      <Badge className="border-none bg-slate-900/80 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
                        Sponsored: {item.brand}
                      </Badge>
                    </div>
                  )}
                  {/* Edit/delete hover */}
                  {isOwner && (
                    <div className="absolute right-3 top-3 hidden gap-1.5 group-hover:flex">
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
                <div className="p-4">
                  <h3 className="line-clamp-1 text-base font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {item.platform && (
                        <Badge variant="outline" className="border-slate-200 bg-slate-50 text-xs">
                          {item.platform}
                        </Badge>
                      )}
                      {item.date && (
                        <span className="text-xs font-medium text-slate-400">{item.date}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
                      {item.likesCount && (
                        <div className="flex items-center gap-1">
                          <Heart className="size-3.5" /> {item.likesCount}
                        </div>
                      )}
                      {item.commentsCount && (
                        <div className="flex items-center gap-1">
                          <MessageCircle className="size-3.5" /> {item.commentsCount}
                        </div>
                      )}
                      {item.url && (
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-cyan-600 hover:text-cyan-700">
                          <ExternalLink className="size-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      </ComingSoonLock>
    </section>
  );
}
