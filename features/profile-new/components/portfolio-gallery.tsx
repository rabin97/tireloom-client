"use client";

import {
  ArrowRight,
  Eye,
  Film,
  Image as ImageIcon,
  Layers,
  Pencil,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PortfolioEntry } from "@/features/profile-new/types";
import { genId } from "@/features/profile-new/utils";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-sm font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

const CONTENT_TYPES = ["video", "carousel", "post", "image"] as const;

const portfolioGradients = [
  "from-orange-400 via-rose-500 to-pink-700",
  "from-cyan-700 via-cyan-500 to-teal-300",
  "from-violet-700 via-purple-500 to-fuchsia-300",
  "from-emerald-800 via-emerald-500 to-teal-200",
  "from-orange-700 via-amber-500 to-yellow-200",
  "from-blue-900 via-blue-600 to-sky-300",
];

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

function portfolioKind(item: PortfolioEntry) {
  if (item.type === "video") {
    return { label: "Reel", icon: Film };
  }

  if (item.type === "carousel") {
    return { label: "Series", icon: Layers };
  }

  return { label: item.type === "image" ? "Image" : "Post", icon: ImageIcon };
}

function portfolioMetric(item: PortfolioEntry) {
  return item.likesCount ? `${item.likesCount} views` : item.commentsCount || "Featured";
}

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
    <div className="space-y-3 rounded-sm border border-cyan-200/60 bg-cyan-50/40 p-5 dark:border-cyan-900/30 dark:bg-cyan-950/20">
      <div>
        <label className={labelCls}>Content type</label>
        <div className="flex flex-wrap gap-2">
          {CONTENT_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setForm((f) => ({ ...f, type: t }))}
              className={cn(
                "rounded-full border px-3 py-1 text-sm font-semibold capitalize transition",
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

  const visibleItems = showAll ? items : items.slice(0, 6);

  return (
    <section className="rounded-sm border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950/70 sm:p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="profile-section-title font-heading text-2xl font-semibold leading-tight text-slate-950 dark:text-white">
            Portfolio
          </h2>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            A curated gallery of recent high-impact content.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {items.length > 4 && (
            <button
              onClick={() => setShowAll((s) => !s)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 transition hover:text-cyan-700 dark:text-white dark:hover:text-cyan-300"
            >
              {showAll ? "Show less" : "All work"} <ArrowRight className="size-4" />
            </button>
          )}
          {isOwner && (
            <button
              onClick={() => setAdding(true)}
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 shadow-sm hover:border-cyan-300 hover:text-cyan-700"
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
        <div className="mb-4 rounded-sm border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center dark:border-slate-800 dark:bg-slate-900/20">
          <ImageIcon className="mx-auto mb-3 size-8 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Portfolio is empty</p>
          <p className="mt-1 text-sm text-slate-500">Add your best content pieces so brands can see your output quality.</p>
          <button
            onClick={() => setAdding(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="size-3.5" /> Add your first piece
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {visibleItems.map((item, index) => {
          const kind = portfolioKind(item);
          const KindIcon = kind.icon;
          const isFeature = index === 0;

          return (
            <div key={item.id} className={cn(isFeature && "md:col-span-2")}>
              {editingId === item.id ? (
                <PortfolioForm
                  initial={{
                    type: item.type,
                    title: item.title,
                    platform: item.platform,
                    date: item.date,
                    url: item.url,
                    brand: item.brand,
                    thumbnailUrl: item.thumbnailUrl,
                    likesCount: item.likesCount,
                    commentsCount: item.commentsCount,
                  }}
                  onConfirm={(data) => updateItem(item.id, data)}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <div
                  className={cn(
                    "group relative isolate flex overflow-hidden rounded-md bg-gradient-to-br shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg",
                    portfolioGradients[index % portfolioGradients.length],
                    isFeature ? "min-h-[290px] md:min-h-[300px]" : "min-h-[300px]",
                  )}
                >
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt=""
                      className="absolute inset-0 -z-10 h-full w-full object-cover opacity-0 transition duration-500 group-hover:scale-105 group-hover:opacity-20"
                      aria-hidden="true"
                    />
                  ) : null}
                  <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent" />
                  <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-slate-950/70 px-3 py-2 text-sm font-semibold uppercase tracking-[0.16em] text-white shadow-sm backdrop-blur">
                    <KindIcon className="size-3.5" />
                    {kind.label}
                  </div>

                  {isOwner && (
                    <div className="absolute right-4 top-4 flex gap-1.5 opacity-0 transition group-hover:opacity-100">
                      <button
                        onClick={() => setEditingId(item.id)}
                        className="rounded-full bg-white/90 p-1.5 text-slate-700 shadow backdrop-blur hover:bg-white"
                        aria-label={`Edit ${item.title}`}
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="rounded-full bg-white/90 p-1.5 text-rose-500 shadow backdrop-blur hover:bg-white"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="relative mt-auto flex w-full flex-col justify-end p-5 text-white">
                    <h3 className="font-heading text-[20px] font-semibold leading-tight drop-shadow-sm">
                      {item.title}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-white/95">
                      <span className="inline-flex items-center gap-1.5">
                        <Eye className="size-4" />
                        {portfolioMetric(item)}
                      </span>
                      {item.platform && !isFeature ? <span>{item.platform}</span> : null}
                      {item.date && item.platform ? (
                        <span className="hidden sm:inline">•</span>
                      ) : null}
                      {item.date ? <span>{item.date}</span> : null}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
