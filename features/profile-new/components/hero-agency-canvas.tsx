"use client";

import {
  Briefcase,
  Globe,
  ImageIcon,
  MapPin,
  Pencil,
  Plus,
  Save,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AgencyHeroData, AgencyPartnershipStatus } from "@/features/profile-new/agency-types";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-sm font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

const STATUS_CONFIG: Record<AgencyPartnershipStatus, { label: string; cls: string }> = {
  open: {
    label: "Accepting new brand mandates",
    cls: "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300",
  },
  selective: {
    label: "Selectively onboarding brands",
    cls: "bg-violet-50 border-violet-200 text-violet-700 dark:bg-violet-950/30 dark:border-violet-800 dark:text-violet-300",
  },
  closed: {
    label: "Not taking new mandates",
    cls: "bg-slate-100 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400",
  },
};

type HeroAgencyCanvasProps = {
  data: AgencyHeroData;
  isOwner: boolean;
  onSave: (data: AgencyHeroData) => void;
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
          <span key={item} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium text-slate-700">
            {item}
            <button onClick={() => onChange(items.filter((i) => i !== item))} className="text-slate-400 hover:text-rose-500">
              <X className="size-2.5" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input className={inputCls} placeholder={placeholder} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())} />
        <button type="button" onClick={add} className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50">
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}

export function HeroAgencyCanvas({ data, isOwner, onSave }: HeroAgencyCanvasProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<AgencyHeroData>(data);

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
          <img src={data.coverUrl} alt="Agency cover" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ImageIcon className="size-8 text-slate-400" />
          </div>
        )}
        {isOwner && !isEditing && (
          <button
            onClick={openEdit}
            className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full border border-white/30 bg-black/40 px-3 py-1.5 text-sm font-medium text-white backdrop-blur-sm hover:bg-black/60"
          >
            <Pencil className="size-3" /> Edit profile
          </button>
        )}
      </div>

      {/* Logo + identity */}
      <div className="relative px-6 pb-6">
        <div className="-mt-10 mb-4 inline-block">
          <div className="size-20 overflow-hidden rounded-[1.1rem] border-4 border-white bg-slate-100 shadow-md dark:border-slate-900 dark:bg-slate-800">
            {data.logoUrl ? (
              <img src={data.logoUrl} alt="Agency logo" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Briefcase className="size-8 text-slate-400" />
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
              <label className={labelCls}>Agency name</label>
              <input className={inputCls} placeholder="Drift Talent Agency" value={draft.agencyName} onChange={(e) => setDraft((d) => ({ ...d, agencyName: e.target.value }))} />
            </div>
            <div>
              <label className={labelCls}>Tagline</label>
              <input className={inputCls} placeholder="We build creator programs that convert." value={draft.tagline} onChange={(e) => setDraft((d) => ({ ...d, tagline: e.target.value }))} />
            </div>
            <div>
              <label className={labelCls}>Description</label>
              <textarea className={`${inputCls} min-h-20 resize-none`} placeholder="What your agency does and how you work with brands and creators…" value={draft.description} onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))} />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className={labelCls}>Location</label>
                <input className={inputCls} placeholder="Mumbai, India" value={draft.location} onChange={(e) => setDraft((d) => ({ ...d, location: e.target.value }))} />
              </div>
              <div>
                <label className={labelCls}>Founded</label>
                <input className={inputCls} placeholder="2018" value={draft.foundedYear} onChange={(e) => setDraft((d) => ({ ...d, foundedYear: e.target.value }))} />
              </div>
              <div>
                <label className={labelCls}>Team size</label>
                <input className={inputCls} placeholder="21–50" value={draft.teamSize} onChange={(e) => setDraft((d) => ({ ...d, teamSize: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Website</label>
              <input className={inputCls} placeholder="https://youragency.com" value={draft.websiteUrl} onChange={(e) => setDraft((d) => ({ ...d, websiteUrl: e.target.value }))} />
            </div>
            <ChipEditor label="Specializations" items={draft.specializations} onChange={(specializations) => setDraft((d) => ({ ...d, specializations }))} placeholder="Add specialization…" />
            <ChipEditor label="Trust chips" items={draft.trustChips} onChange={(trustChips) => setDraft((d) => ({ ...d, trustChips }))} placeholder="Add signal…" />
            <div>
              <label className={labelCls}>Partnership status</label>
              <select className={inputCls} value={draft.partnershipStatus} onChange={(e) => setDraft((d) => ({ ...d, partnershipStatus: e.target.value as AgencyPartnershipStatus }))}>
                <option value="open">Accepting new brand mandates</option>
                <option value="selective">Selectively onboarding brands</option>
                <option value="closed">Not taking new mandates</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Partnership note</label>
              <input className={inputCls} placeholder="e.g. Minimum campaign budget ₹5L" value={draft.partnershipNote} onChange={(e) => setDraft((d) => ({ ...d, partnershipNote: e.target.value }))} />
            </div>
            <div className="flex gap-2 pt-1">
              <Button size="sm" onClick={handleSave} className="rounded-full bg-slate-900 text-white hover:bg-slate-800">
                <Save className="mr-1 size-3.5" /> Save
              </Button>
              <Button size="sm" variant="outline" onClick={cancelEdit} className="rounded-full">Cancel</Button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {data.specializations.map((spec) => (
                <Badge key={spec} variant="secondary" className="bg-violet-50 text-violet-700 dark:bg-violet-950/30 dark:text-violet-300">
                  {spec}
                </Badge>
              ))}
            </div>

            <h1 className="font-heading text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              {data.agencyName}
            </h1>
            <p className="mt-1 text-base font-medium text-slate-500 dark:text-slate-400">{data.tagline}</p>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
              {data.location && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-3.5" />
                  {data.location}
                </span>
              )}
              {data.teamSize && (
                <span className="flex items-center gap-1.5">
                  <Users className="size-3.5" />
                  {data.teamSize} people
                </span>
              )}
              {data.websiteUrl && (
                <a href={data.websiteUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-cyan-600 hover:underline dark:text-cyan-400">
                  <Globe className="size-3.5" />
                  {data.websiteUrl.replace(/^https?:\/\/(www\.)?/, "")}
                </a>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{data.description}</p>

            {data.trustChips.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {data.trustChips.map((chip) => (
                  <span key={chip} className="rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {chip}
                  </span>
                ))}
              </div>
            )}

            <div className={cn("mt-5 flex items-start gap-3 rounded-2xl border px-4 py-3", statusConfig.cls)}>
              <Zap className="mt-0.5 size-4 shrink-0" />
              <div>
                <p className="text-sm font-semibold">{statusConfig.label}</p>
                {data.partnershipNote && (
                  <p className="mt-0.5 text-sm opacity-80">{data.partnershipNote}</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
