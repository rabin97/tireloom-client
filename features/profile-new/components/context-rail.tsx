"use client";

import { ArrowUpRight, GraduationCap, Pencil, PlaySquare, Plus, Save, Target, X } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ComingSoonLock } from "@/features/profile-new/components/coming-soon-lock";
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
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              onClick={() => onChange(items.filter((i) => i !== item))}
              className="text-slate-400 hover:text-rose-500"
            >
              <X className="size-2.5" />
            </Button>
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
        <Button
          type="button"
          size="icon"
          variant="outline"
          onClick={add}
          className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50"
        >
          <Plus className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export function ContextRail({ data, isOwner, onSave }: ContextRailProps) {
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
      <section className="app-deep-card relative rounded-sm border border-slate-200/60 p-6 shadow-sm dark:border-slate-800">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-heading flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
            <Target className="size-5 text-cyan-600" />
            Quick Fit
          </h3>
          {isOwner && !isEditing && (
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              onClick={openEdit}
              className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-400 shadow-sm transition hover:border-cyan-300 hover:text-cyan-600"
              aria-label="Edit context"
            >
              <Pencil className="size-3.5" />
            </Button>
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
            <div className="flex gap-2 pt-1">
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
          </div>
        ) : d.niches.length === 0 && d.formats.length === 0 && !d.workStyle ? (
          <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            A quick-glance summary of your niches, content formats, and how you collaborate — the signal brands skim first to decide if you are a fit.
          </p>
        ) : (
          <div className="space-y-4">
            {d.niches.length > 0 && (
              <div>
                <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Niches
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {d.niches.map((n) => (
                    <span key={n} className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-sm font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {n}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {d.formats.length > 0 && (
              <div>
                <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Formats
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {d.formats.map((f) => (
                    <span key={f} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}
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

      {/* Media Kit Entry */}
      <section className="glass-panel group relative overflow-hidden rounded-sm border border-cyan-100/50 shadow-sm dark:border-cyan-900/40">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-cyan-50/50 to-blue-50/50 dark:from-cyan-950/20 dark:to-blue-900/20" />
        <ComingSoonLock className="min-h-0 rounded-sm">
          <div className="p-6">
            <div className="mb-4 flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-md">
              <PlaySquare className="size-5" />
            </div>
            <h3 className="font-heading text-lg font-semibold text-slate-900 dark:text-white">
              Creator Media Kit
            </h3>
            <p className="mb-5 mt-1 text-sm text-slate-600 dark:text-slate-300">
              Full platform analytics, past campaign metrics, and detailed pricing formats.
            </p>
            <Button
              disabled
              className="w-full justify-between rounded-xl border border-slate-200 bg-white text-slate-900 shadow-sm disabled:cursor-not-allowed disabled:opacity-55 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              Open media kit <ArrowUpRight className="size-4" />
            </Button>
            <p className="mt-3 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Updated 2 days ago
            </p>
          </div>
        </ComingSoonLock>
      </section>

      {/* Context note (visitor-facing) */}
      {!isOwner && data.niches.length > 0 && (
        <section className="rounded-sm border border-slate-100 bg-slate-50 p-5 text-center dark:border-slate-800/60 dark:bg-slate-900/30">
          <GraduationCap className="mx-auto mb-2 size-6 text-slate-400" />
          <p className="text-xs font-medium text-slate-500">
            You share{" "}
            <span className="font-semibold text-slate-900 dark:text-white">
              {data.niches.slice(0, 2).join(" & ")}
            </span>{" "}
            with this creator and may overlap in target audiences.
          </p>
        </section>
      )}
    </>
  );
}
