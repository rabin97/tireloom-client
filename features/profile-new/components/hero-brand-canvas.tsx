"use client";

import {
  Building2,
  Globe,
  ImageIcon,
  MapPin,
  Pencil,
  Plus,
  Save,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BrandHeroData, BrandPartnershipStatus } from "@/features/profile-new/brand-types";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

const STATUS_CONFIG: Record<BrandPartnershipStatus, { label: string; cls: string }> = {
  open: {
    label: "Open for partnerships",
    cls: "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300",
  },
  selective: {
    label: "Selectively partnering",
    cls: "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-300",
  },
  closed: {
    label: "Not taking new partnerships",
    cls: "bg-slate-100 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400",
  },
};

type HeroBrandCanvasProps = {
  data: BrandHeroData;
  isOwner: boolean;
  onSave: (data: BrandHeroData) => void;
};

function ChipEditor({
  label,
  items,
  onChange,
  placeholder,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder: string;
}) {
  const [input, setInput] = useState("");

  function add() {
    const val = input.trim();
    if (!val || items.includes(val)) return;
    onChange([...items, val]);
    setInput("");
  }

  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {items.map((item) => (
          <span
            key={item}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
          >
            {item}
            <button onClick={() => onChange(items.filter((i) => i !== item))} className="text-slate-400 hover:text-rose-500">
              <X className="size-2.5" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          className={inputCls}
          placeholder={placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
        />
        <button type="button" onClick={add} className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50">
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}

export function HeroBrandCanvas({ data, isOwner, onSave }: HeroBrandCanvasProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<BrandHeroData>(data);

  function openEdit() {
    setDraft({ ...data });
    setIsEditing(true);
  }

  function handleSave() {
    onSave(draft);
    setIsEditing(false);
  }

  function cancelEdit() {
    setDraft({ ...data });
    setIsEditing(false);
  }

  const statusConfig = STATUS_CONFIG[data.partnershipStatus];

  return (
    <section className="app-deep-card relative overflow-hidden rounded-[2rem] border border-slate-200/60 shadow-sm dark:border-slate-800">
      {/* Cover */}
      <div className="relative h-44 w-full overflow-hidden rounded-t-[2rem] bg-slate-200 dark:bg-slate-800">
        {data.coverUrl ? (
          <img src={data.coverUrl} alt="Brand cover" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ImageIcon className="size-8 text-slate-400" />
          </div>
        )}
        {isOwner && !isEditing && (
          <button
            onClick={openEdit}
            className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full border border-white/30 bg-black/40 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm hover:bg-black/60"
          >
            <Pencil className="size-3" /> Edit profile
          </button>
        )}
      </div>

      {/* Logo + identity */}
      <div className="relative px-6 pb-6">
        {/* Logo */}
        <div className="-mt-10 mb-4 inline-block">
          <div className="size-20 overflow-hidden rounded-[1.1rem] border-4 border-white bg-slate-100 shadow-md dark:border-slate-900 dark:bg-slate-800">
            {data.logoUrl ? (
              <img src={data.logoUrl} alt="Brand logo" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Building2 className="size-8 text-slate-400" />
              </div>
            )}
          </div>
        </div>

        {isEditing ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Cover image URL</label>
                <input className={inputCls} placeholder="https://…" value={draft.coverUrl} onChange={(e) => setDraft((d) => ({ ...d, coverUrl: e.target.value }))} />
              </div>
              <div>
                <label className={labelCls}>Logo URL</label>
                <input className={inputCls} placeholder="https://…" value={draft.logoUrl} onChange={(e) => setDraft((d) => ({ ...d, logoUrl: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Company name</label>
              <input className={inputCls} placeholder="Kora Studio" value={draft.companyName} onChange={(e) => setDraft((d) => ({ ...d, companyName: e.target.value }))} />
            </div>
            <div>
              <label className={labelCls}>Tagline</label>
              <input className={inputCls} placeholder="Creator-first. Always." value={draft.tagline} onChange={(e) => setDraft((d) => ({ ...d, tagline: e.target.value }))} />
            </div>
            <div>
              <label className={labelCls}>Description</label>
              <textarea className={`${inputCls} min-h-20 resize-none`} placeholder="What your brand does and how you work with creators…" value={draft.description} onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))} />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className={labelCls}>Headquarters</label>
                <input className={inputCls} placeholder="Bangalore, India" value={draft.headquarters} onChange={(e) => setDraft((d) => ({ ...d, headquarters: e.target.value }))} />
              </div>
              <div>
                <label className={labelCls}>Founded</label>
                <input className={inputCls} placeholder="2019" value={draft.foundedYear} onChange={(e) => setDraft((d) => ({ ...d, foundedYear: e.target.value }))} />
              </div>
              <div>
                <label className={labelCls}>Company size</label>
                <input className={inputCls} placeholder="11–50 employees" value={draft.companySize} onChange={(e) => setDraft((d) => ({ ...d, companySize: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Website</label>
              <input className={inputCls} placeholder="https://yoursite.com" value={draft.websiteUrl} onChange={(e) => setDraft((d) => ({ ...d, websiteUrl: e.target.value }))} />
            </div>
            <ChipEditor label="Industry" items={draft.industry} onChange={(industry) => setDraft((d) => ({ ...d, industry }))} placeholder="Add industry…" />
            <ChipEditor label="Trust chips" items={draft.trustChips} onChange={(trustChips) => setDraft((d) => ({ ...d, trustChips }))} placeholder="Add signal…" />
            <div>
              <label className={labelCls}>Partnership status</label>
              <select
                className={inputCls}
                value={draft.partnershipStatus}
                onChange={(e) => setDraft((d) => ({ ...d, partnershipStatus: e.target.value as BrandPartnershipStatus }))}
              >
                <option value="open">Open for partnerships</option>
                <option value="selective">Selectively partnering</option>
                <option value="closed">Not taking new partnerships</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Partnership note</label>
              <input className={inputCls} placeholder="e.g. Actively sourcing for Q3 campaigns" value={draft.partnershipNote} onChange={(e) => setDraft((d) => ({ ...d, partnershipNote: e.target.value }))} />
            </div>
            <div className="flex gap-2 pt-1">
              <Button size="sm" onClick={handleSave} className="rounded-full bg-slate-900 text-white hover:bg-slate-800">
                <Save className="mr-1 size-3.5" /> Save
              </Button>
              <Button size="sm" variant="outline" onClick={cancelEdit} className="rounded-full">
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Industry pills */}
            <div className="mb-3 flex flex-wrap gap-1.5">
              {data.industry.map((ind) => (
                <Badge key={ind} variant="secondary" className="bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300">
                  {ind}
                </Badge>
              ))}
            </div>

            {/* Name + tagline */}
            <h1 className="font-heading text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              {data.companyName}
            </h1>
            <p className="mt-1 text-base font-medium text-slate-500 dark:text-slate-400">
              {data.tagline}
            </p>

            {/* Meta row */}
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
              {data.headquarters && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-3.5" />
                  {data.headquarters}
                </span>
              )}
              {data.foundedYear && (
                <span className="flex items-center gap-1.5">
                  <Building2 className="size-3.5" />
                  Est. {data.foundedYear}
                </span>
              )}
              {data.websiteUrl && (
                <a
                  href={data.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-cyan-600 hover:underline dark:text-cyan-400"
                >
                  <Globe className="size-3.5" />
                  {data.websiteUrl.replace(/^https?:\/\/(www\.)?/, "")}
                </a>
              )}
            </div>

            {/* Description */}
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {data.description}
            </p>

            {/* Trust chips */}
            {data.trustChips.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {data.trustChips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            )}

            {/* Partnership status */}
            <div className={cn("mt-5 flex items-start gap-3 rounded-2xl border px-4 py-3", statusConfig.cls)}>
              <Zap className="mt-0.5 size-4 shrink-0" />
              <div>
                <p className="text-sm font-semibold">{statusConfig.label}</p>
                {data.partnershipNote && (
                  <p className="mt-0.5 text-xs opacity-80">{data.partnershipNote}</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
