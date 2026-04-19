"use client";

import { ArrowUpRight, Briefcase, Calendar, Clock, GraduationCap, Pencil, PlaySquare, Plus, Save, Target, X, Zap } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ContextSectionData } from "@/features/profile-new/types";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

type ContextRailProps = {
  data: ContextSectionData;
  isOwner: boolean;
  username?: string;
  onSave: (data: ContextSectionData) => void;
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
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
          >
            {item}
            <button
              onClick={() => onChange(items.filter((i) => i !== item))}
              className="text-slate-400 hover:text-rose-500"
            >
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
        <button
          type="button"
          onClick={add}
          className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50"
        >
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}

export function ContextRail({ data, isOwner, username, onSave }: ContextRailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<ContextSectionData>(data);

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

  const d = isEditing ? draft : data;

  return (
    <>
      {/* Quick Fit Card */}
      <section className="app-deep-card relative rounded-[1.8rem] border border-slate-200/60 p-6 shadow-sm dark:border-slate-800">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-heading flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
            <Target className="size-5 text-cyan-600" />
            Quick Fit
          </h3>
          {isOwner && !isEditing && (
            <button
              onClick={openEdit}
              className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-400 shadow-sm transition hover:border-cyan-300 hover:text-cyan-600"
              aria-label="Edit context"
            >
              <Pencil className="size-3.5" />
            </button>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-4">
            <TagEditor
              label="Niches"
              items={draft.niches}
              onChange={(niches) => setDraft((d) => ({ ...d, niches }))}
              placeholder="Add a niche…"
            />
            <TagEditor
              label="Content formats"
              items={draft.formats}
              onChange={(formats) => setDraft((d) => ({ ...d, formats }))}
              placeholder="Add a format…"
            />
            <div>
              <label className={labelCls}>Work style</label>
              <textarea
                className={`${inputCls} min-h-16 resize-none`}
                placeholder="Describe how you work…"
                value={draft.workStyle}
                onChange={(e) => setDraft((d) => ({ ...d, workStyle: e.target.value }))}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Niches
              </span>
              <div className="flex flex-wrap gap-1.5">
                {d.niches.map((n) => (
                  <Badge key={n} variant="secondary" className="bg-slate-100 font-medium text-slate-700">
                    {n}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Formats
              </span>
              <div className="flex flex-wrap gap-1.5">
                {d.formats.map((f) => (
                  <Badge key={f} variant="outline" className="border-slate-200 text-slate-600">
                    {f}
                  </Badge>
                ))}
              </div>
            </div>
            {d.workStyle && (
              <div>
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Work style
                </span>
                <p className="text-sm text-slate-600 dark:text-slate-300">{d.workStyle}</p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Availability & Commercial */}
      <section className="app-deep-card rounded-[1.8rem] border border-slate-200/60 p-6 shadow-sm dark:border-slate-800">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-heading flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
            <Clock className="size-5 text-amber-500" />
            Availability & Context
          </h3>
          {isOwner && !isEditing && (
            <button
              onClick={openEdit}
              className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-400 shadow-sm transition hover:border-cyan-300 hover:text-cyan-600"
              aria-label="Edit availability"
            >
              <Pencil className="size-3.5" />
            </button>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-3">
            <div>
              <label className={labelCls}>Preferred duration</label>
              <input
                className={inputCls}
                placeholder="e.g. 3–6 month ambassadorships"
                value={draft.preferredDuration}
                onChange={(e) => setDraft((d) => ({ ...d, preferredDuration: e.target.value }))}
              />
            </div>
            <div>
              <label className={labelCls}>Exclusivity</label>
              <input
                className={inputCls}
                placeholder="e.g. Category lock-outs available"
                value={draft.exclusivity}
                onChange={(e) => setDraft((d) => ({ ...d, exclusivity: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Min rate</label>
                <input
                  className={inputCls}
                  placeholder="5000"
                  value={draft.rateMin}
                  onChange={(e) => setDraft((d) => ({ ...d, rateMin: e.target.value }))}
                />
              </div>
              <div>
                <label className={labelCls}>Max rate</label>
                <input
                  className={inputCls}
                  placeholder="25000"
                  value={draft.rateMax}
                  onChange={(e) => setDraft((d) => ({ ...d, rateMax: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>Currency</label>
              <select
                className={inputCls}
                value={draft.currency}
                onChange={(e) => setDraft((d) => ({ ...d, currency: e.target.value }))}
              >
                {["USD", "INR", "GBP", "EUR", "AED", "SGD", "AUD"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <div className="mt-0.5 flex items-center justify-center rounded-full bg-slate-100 p-1.5">
                <Calendar className="size-3.5 text-slate-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {d.preferredDuration || "Flexible engagement length"}
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="mt-0.5 flex items-center justify-center rounded-full bg-slate-100 p-1.5">
                <Briefcase className="size-3.5 text-slate-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  Long-term preferred
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {d.preferredDuration}
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="mt-0.5 flex items-center justify-center rounded-full bg-slate-100 p-1.5">
                <Zap className="size-3.5 text-slate-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {d.exclusivity || "Exclusivity optional"}
                </p>
              </div>
            </li>
            {(d.rateMin || d.rateMax) && (
              <li className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/30">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Rate range
                </p>
                <p className="mt-1 text-sm font-bold text-slate-800 dark:text-white">
                  {d.rateMin && d.rateMax
                    ? `${d.currency} ${Number(d.rateMin).toLocaleString()} – ${Number(d.rateMax).toLocaleString()}`
                    : d.rateMin
                      ? `From ${d.currency} ${Number(d.rateMin).toLocaleString()}`
                      : `Up to ${d.currency} ${Number(d.rateMax).toLocaleString()}`}
                  <span className="ml-1 text-xs font-normal text-slate-400">/ project</span>
                </p>
              </li>
            )}
          </ul>
        )}

        {isEditing && (
          <div className="mt-4 flex gap-2">
            <Button
              size="sm"
              onClick={handleSave}
              className="rounded-full bg-slate-900 text-white hover:bg-slate-800"
            >
              <Save className="mr-1 size-3.5" /> Save
            </Button>
            <Button size="sm" variant="outline" onClick={cancelEdit} className="rounded-full">
              Cancel
            </Button>
          </div>
        )}
      </section>

      {/* Media Kit Entry */}
      <section className="glass-panel group relative overflow-hidden rounded-[1.8rem] border border-cyan-100/50 shadow-sm">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-cyan-50/50 to-blue-50/50 dark:from-cyan-950/20 dark:to-blue-900/20" />
        <div className="p-6">
          <div className="mb-4 flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-md transition-transform group-hover:scale-105">
            <PlaySquare className="size-5" />
          </div>
          <h3 className="font-heading text-lg font-semibold text-slate-900 dark:text-white">
            Creator Media Kit
          </h3>
          <p className="mb-5 mt-1 text-sm text-slate-600 dark:text-slate-300">
            Full platform analytics, past campaign metrics, and detailed pricing formats.
          </p>
          <Button
            asChild
            className="w-full justify-between rounded-xl border border-slate-200 bg-white text-slate-900 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <Link href={username ? `/u/${username}/media-kit` : "/register"}>
              Open media kit <ArrowUpRight className="size-4" />
            </Link>
          </Button>
          <p className="mt-3 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Updated 2 days ago
          </p>
        </div>
      </section>

      {/* Context note (visitor-facing) */}
      {!isOwner && (
        <section className="rounded-[1.8rem] border border-slate-100 bg-slate-50 p-5 text-center dark:border-slate-800/60 dark:bg-slate-900/30">
          <GraduationCap className="mx-auto mb-2 size-6 text-slate-400" />
          <p className="text-xs font-medium text-slate-500">
            You share{" "}
            <span className="font-semibold text-slate-900 dark:text-white">
              {data.niches.slice(0, 2).join(" & ") || "2 niches"}
            </span>{" "}
            with this creator and may overlap in target audiences.
          </p>
        </section>
      )}
    </>
  );
}
