"use client";

import {
  ArrowUpRight,
  Globe,
  MapPin,
  Network,
  Pencil,
  Plus,
  Save,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { AgencyContextData } from "@/features/profile-new/agency-types";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-sm font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

type AgencyContextRailProps = {
  data: AgencyContextData;
  agencyName: string;
  websiteUrl: string;
  teamSize: string;
  location: string;
  isOwner: boolean;
  onSave: (data: AgencyContextData) => void;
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

export function AgencyContextRail({
  data,
  agencyName,
  websiteUrl,
  teamSize,
  location,
  isOwner,
  onSave,
}: AgencyContextRailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<AgencyContextData>(data);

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
    <>
      {/* At a glance */}
      <section className="app-deep-card rounded-sm border border-slate-200/60 p-6 shadow-sm dark:border-slate-800">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="profile-section-title font-heading text-2xl font-semibold text-slate-900 dark:text-white">
            At a glance
          </h3>
          {isOwner && !isEditing && (
            <button
              onClick={openEdit}
              className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-400 shadow-sm hover:border-cyan-300 hover:text-cyan-600 dark:border-slate-700 dark:bg-slate-800"
            >
              <Pencil className="size-3.5" />
            </button>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-3">
            <div>
              <label className={labelCls}>Creator network size</label>
              <input className={inputCls} placeholder="200+" value={draft.creatorNetworkSize} onChange={(e) => setDraft((d) => ({ ...d, creatorNetworkSize: e.target.value }))} />
            </div>
            <ChipEditor label="Service areas" items={draft.serviceAreas} onChange={(v) => setDraft((d) => ({ ...d, serviceAreas: v }))} placeholder="Add service area…" />
            <ChipEditor label="Managed platforms" items={draft.managedPlatforms} onChange={(v) => setDraft((d) => ({ ...d, managedPlatforms: v }))} placeholder="Instagram, YouTube…" />
            <ChipEditor label="Industry focus" items={draft.industryFocus} onChange={(v) => setDraft((d) => ({ ...d, industryFocus: v }))} placeholder="D2C, SaaS…" />
            <ChipEditor label="Engagement types" items={draft.engagementTypes} onChange={(v) => setDraft((d) => ({ ...d, engagementTypes: v }))} placeholder="Campaign sprints…" />
            <div className="flex gap-2 pt-1">
              <Button size="sm" onClick={handleSave} className="rounded-full bg-slate-900 text-white hover:bg-slate-800">
                <Save className="mr-1 size-3.5" /> Save
              </Button>
              <Button size="sm" variant="outline" onClick={cancelEdit} className="rounded-full">Cancel</Button>
            </div>
          </div>
        ) : (
          <ul className="space-y-3">
            {data.creatorNetworkSize && (
              <li className="rounded-xl border border-violet-100 bg-violet-50 p-3 dark:border-violet-900/30 dark:bg-violet-950/20">
                <p className="text-sm font-semibold uppercase tracking-wider text-violet-600/70 dark:text-violet-300/70">Creator network</p>
                <p className="mt-1 text-[20px] font-semibold text-violet-800 dark:text-violet-200">
                  {data.creatorNetworkSize} creators
                </p>
              </li>
            )}
            {teamSize && (
              <li className="flex items-start gap-3">
                <div className="mt-0.5 flex items-center justify-center rounded-full bg-slate-100 p-1.5 dark:bg-slate-800">
                  <Users className="size-3.5 text-slate-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{teamSize}</p>
                  <p className="text-sm text-slate-500">Team size</p>
                </div>
              </li>
            )}
            {location && (
              <li className="flex items-start gap-3">
                <div className="mt-0.5 flex items-center justify-center rounded-full bg-slate-100 p-1.5 dark:bg-slate-800">
                  <MapPin className="size-3.5 text-slate-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{location}</p>
                  <p className="text-sm text-slate-500">Based in</p>
                </div>
              </li>
            )}
            {data.managedPlatforms.length > 0 && (
              <li className="flex items-start gap-3">
                <div className="mt-0.5 flex items-center justify-center rounded-full bg-slate-100 p-1.5 dark:bg-slate-800">
                  <Network className="size-3.5 text-slate-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{data.managedPlatforms.join(", ")}</p>
                  <p className="text-sm text-slate-500">Managed platforms</p>
                </div>
              </li>
            )}
            {websiteUrl && (
              <li>
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm font-medium text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-300"
                >
                  <Globe className="size-4 text-slate-400" />
                  <span className="truncate">{websiteUrl.replace(/^https?:\/\/(www\.)?/, "")}</span>
                  <ArrowUpRight className="ml-auto size-3.5 shrink-0 text-slate-400" />
                </a>
              </li>
            )}
          </ul>
        )}
      </section>

      {/* Service specializations */}
      {data.serviceAreas.length > 0 && (
        <section className="app-deep-card rounded-sm border border-slate-200/60 p-6 shadow-sm dark:border-slate-800">
          <div className="mb-4 flex items-center gap-2">
            <Zap className="size-4 text-violet-500" />
            <h3 className="font-heading text-[20px] font-semibold text-slate-900 dark:text-white">Specializations</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.serviceAreas.map((area) => (
              <span
                key={area}
                className="rounded-full border border-violet-200/60 bg-violet-50 px-3 py-1.5 text-sm font-medium text-violet-700 dark:border-violet-800/60 dark:bg-violet-950/30 dark:text-violet-300"
              >
                {area}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Industry focus */}
      {data.industryFocus.length > 0 && (
        <section className="app-deep-card rounded-sm border border-slate-200/60 p-5 shadow-sm dark:border-slate-800">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Industry focus
          </p>
          <div className="flex flex-wrap gap-2">
            {data.industryFocus.map((ind) => (
              <span
                key={ind}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {ind}
              </span>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
