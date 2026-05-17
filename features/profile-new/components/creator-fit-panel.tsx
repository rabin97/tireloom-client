"use client";

import { Pencil, Plus, Save, Target, X } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { BrandContextData } from "@/features/profile-new/brand-types";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-sm font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

type CreatorFitPanelProps = {
  data: BrandContextData;
  isOwner: boolean;
  onSave: (data: BrandContextData) => void;
};

function TagEditor({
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
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium text-slate-700"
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

type FitGridProps = {
  eyebrow: string;
  chips: string[];
  accentClass: string;
};

function FitGrid({ eyebrow, chips, accentClass }: FitGridProps) {
  return (
    <div className="rounded-[1.4rem] border border-slate-200/60 bg-white/60 p-4 dark:border-slate-700/60 dark:bg-slate-800/40">
      <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{eyebrow}</p>
      <div className="flex flex-wrap gap-1.5">
        {chips.length > 0 ? (
          chips.map((chip) => (
            <Badge key={chip} variant="secondary" className={accentClass}>
              {chip}
            </Badge>
          ))
        ) : (
          <span className="text-sm text-slate-400">Not set</span>
        )}
      </div>
    </div>
  );
}

export function CreatorFitPanel({ data, isOwner, onSave }: CreatorFitPanelProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<BrandContextData>(data);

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

  return (
    <section className="app-deep-card rounded-[2rem] border border-slate-200/60 p-6 shadow-sm dark:border-slate-800">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="profile-section-title font-heading flex items-center gap-2 text-2xl font-semibold text-slate-900 dark:text-white">
            <Target className="size-5 text-amber-500" />
            Creator fit
          </h2>
          <p className="mt-1 text-sm text-slate-500">Who this brand wants to work with.</p>
        </div>
        {isOwner && !isEditing && (
          <button
            onClick={openEdit}
            className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-400 shadow-sm transition hover:border-cyan-300 hover:text-cyan-600 dark:border-slate-700 dark:bg-slate-800"
          >
            <Pencil className="size-3.5" />
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-4">
          <TagEditor label="Target niches" items={draft.targetNiches} onChange={(v) => setDraft((d) => ({ ...d, targetNiches: v }))} placeholder="Add niche…" />
          <TagEditor label="Preferred platforms" items={draft.preferredPlatforms} onChange={(v) => setDraft((d) => ({ ...d, preferredPlatforms: v }))} placeholder="Instagram, YouTube…" />
          <TagEditor label="Creator tiers" items={draft.preferredCreatorTiers} onChange={(v) => setDraft((d) => ({ ...d, preferredCreatorTiers: v }))} placeholder="Nano, Micro, Mid-tier…" />
          <TagEditor label="Audience markets" items={draft.targetAudienceMarkets} onChange={(v) => setDraft((d) => ({ ...d, targetAudienceMarkets: v }))} placeholder="India, Southeast Asia…" />
          <div className="flex gap-2 pt-1">
            <Button size="sm" onClick={handleSave} className="rounded-full bg-slate-900 text-white hover:bg-slate-800">
              <Save className="mr-1 size-3.5" /> Save
            </Button>
            <Button size="sm" variant="outline" onClick={cancelEdit} className="rounded-full">Cancel</Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <FitGrid
            eyebrow="Target niches"
            chips={data.targetNiches}
            accentClass="bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300"
          />
          <FitGrid
            eyebrow="Preferred platforms"
            chips={data.preferredPlatforms}
            accentClass="bg-cyan-50 text-cyan-700 dark:bg-cyan-950/30 dark:text-cyan-300"
          />
          <FitGrid
            eyebrow="Creator tiers"
            chips={data.preferredCreatorTiers}
            accentClass="bg-violet-50 text-violet-700 dark:bg-violet-950/30 dark:text-violet-300"
          />
          <FitGrid
            eyebrow="Audience markets"
            chips={data.targetAudienceMarkets}
            accentClass="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
          />
        </div>
      )}
    </section>
  );
}
