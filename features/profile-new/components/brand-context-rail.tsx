"use client";

import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Globe,
  MapPin,
  Pencil,
  Plus,
  Save,
  Wallet,
  X,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { BrandContextData } from "@/features/profile-new/brand-types";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-sm font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

type BrandContextRailProps = {
  data: BrandContextData;
  websiteUrl: string;
  isOwner: boolean;
  onSave: (data: BrandContextData) => void;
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

export function BrandContextRail({ data, websiteUrl, isOwner, onSave }: BrandContextRailProps) {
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

  const readinessRows = [
    { label: "Budget disclosed", value: Boolean(data.avgBudget) },
    { label: "Payment method set", value: Boolean(data.paymentMethod) },
    { label: "Website linked", value: Boolean(websiteUrl) },
    { label: "Target niches set", value: data.targetNiches.length > 0 },
    { label: "Creator tier preference set", value: data.preferredCreatorTiers.length > 0 },
    { label: "Platforms specified", value: data.preferredPlatforms.length > 0 },
  ];

  return (
    <>
      {/* Budget & payment card */}
      <section className="app-deep-card rounded-sm border border-slate-200/60 p-6 shadow-sm dark:border-slate-800">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="profile-section-title font-heading flex items-center gap-2 text-2xl font-semibold text-slate-900 dark:text-white">
            <Wallet className="size-5 text-amber-500" />
            Budget & payment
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Avg budget</label>
                <input className={inputCls} placeholder="75,000" value={draft.avgBudget} onChange={(e) => setDraft((d) => ({ ...d, avgBudget: e.target.value }))} />
              </div>
              <div>
                <label className={labelCls}>Currency</label>
                <select className={inputCls} value={draft.currency} onChange={(e) => setDraft((d) => ({ ...d, currency: e.target.value }))}>
                  {["INR", "USD", "GBP", "EUR", "AED", "SGD"].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className={labelCls}>Payment method</label>
              <input className={inputCls} placeholder="Bank Transfer, UPI, Wire…" value={draft.paymentMethod} onChange={(e) => setDraft((d) => ({ ...d, paymentMethod: e.target.value }))} />
            </div>
            <ChipEditor
              label="Operating in"
              items={draft.operatingIn}
              onChange={(v) => setDraft((d) => ({ ...d, operatingIn: v }))}
              placeholder="India, Southeast Asia…"
            />
            <div className="flex gap-2 pt-1">
              <Button size="sm" onClick={handleSave} className="rounded-full bg-slate-900 text-white hover:bg-slate-800">
                <Save className="mr-1 size-3.5" /> Save
              </Button>
              <Button size="sm" variant="outline" onClick={cancelEdit} className="rounded-full">Cancel</Button>
            </div>
          </div>
        ) : (
          <ul className="space-y-3">
            {data.avgBudget && (
              <li className="rounded-xl border border-amber-100 bg-amber-50 p-3 dark:border-amber-900/30 dark:bg-amber-950/20">
                <p className="text-sm font-semibold uppercase tracking-wider text-amber-600/70 dark:text-amber-300/70">Avg campaign budget</p>
                <p className="mt-1 text-[20px] font-semibold text-amber-800 dark:text-amber-200">
                  {data.currency} {data.avgBudget}
                </p>
              </li>
            )}
            {data.paymentMethod && (
              <li className="flex items-start gap-3">
                <div className="mt-0.5 flex items-center justify-center rounded-full bg-slate-100 p-1.5 dark:bg-slate-800">
                  <Clock className="size-3.5 text-slate-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{data.paymentMethod}</p>
                  <p className="text-sm text-slate-500">Payment method</p>
                </div>
              </li>
            )}
            {data.operatingIn.length > 0 && (
              <li className="flex items-start gap-3">
                <div className="mt-0.5 flex items-center justify-center rounded-full bg-slate-100 p-1.5 dark:bg-slate-800">
                  <MapPin className="size-3.5 text-slate-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{data.operatingIn.join(", ")}</p>
                  <p className="text-sm text-slate-500">Operating markets</p>
                </div>
              </li>
            )}
            {websiteUrl && (
              <li>
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm font-medium text-slate-700 transition hover:border-cyan-200 hover:bg-cyan-50 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-300"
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

      {/* Creator readiness */}
      <section className="app-deep-card rounded-sm border border-slate-200/60 p-6 shadow-sm dark:border-slate-800">
        <h3 className="profile-section-title font-heading mb-4 text-2xl font-semibold text-slate-900 dark:text-white">
          Before you pitch
        </h3>
        <ul className="space-y-2">
          {readinessRows.map((row) => (
            <li
              key={row.label}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/30"
            >
              <span className="text-sm text-slate-700 dark:text-slate-300">{row.label}</span>
              <CheckCircle2
                className={
                  row.value
                    ? "size-4 shrink-0 text-emerald-500"
                    : "size-4 shrink-0 text-slate-300 dark:text-slate-600"
                }
              />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
