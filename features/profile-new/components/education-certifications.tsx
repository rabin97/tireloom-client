"use client";

import { Award, ExternalLink, GraduationCap, Pencil, Plus, Save, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CredentialEntry } from "@/features/profile-new/types";
import { genId } from "@/features/profile-new/utils";
import { cn } from "@/lib/utils";

const inputCls =
  "w-full rounded-full border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-sm font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

type EducationCertificationsProps = {
  entries: CredentialEntry[];
  isOwner: boolean;
  onSave: (entries: CredentialEntry[]) => void;
};

const emptyEntry: Omit<CredentialEntry, "id"> = {
  type: "education",
  title: "",
  institution: "",
  date: "",
  credentialUrl: "",
};

function CredentialForm({
  initial,
  onConfirm,
  onCancel,
}: {
  initial: Omit<CredentialEntry, "id">;
  onConfirm: (data: Omit<CredentialEntry, "id">) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState(initial);

  return (
    <div className="space-y-3 rounded-sm border border-cyan-200/60 bg-cyan-50/40 p-5 dark:border-cyan-900/30 dark:bg-cyan-950/20">
      <div>
        <label className={labelCls}>Type</label>
        <div className="flex gap-3">
          {(["education", "certification"] as const).map((t) => (
            <Button
              key={t}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setForm((f) => ({ ...f, type: t }))}
              className={cn(
                "flex-1 rounded-full text-sm font-medium",
                form.type === t
                  ? "border-slate-900 bg-slate-900 text-white hover:bg-slate-800"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
              )}
            >
              {t === "education" ? "Education" : "Certification"}
            </Button>
          ))}
        </div>
      </div>
      <div>
        <label className={labelCls}>Title / Degree</label>
        <input
          className={inputCls}
          placeholder="e.g. B.S. Computer Science / Advanced Marketing"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
        />
      </div>
      <div>
        <label className={labelCls}>{form.type === "education" ? "Institution" : "Issued by"}</label>
        <input
          className={inputCls}
          placeholder={form.type === "education" ? "e.g. Stanford University" : "e.g. Reforge / Google"}
          value={form.institution}
          onChange={(e) => setForm((f) => ({ ...f, institution: e.target.value }))}
        />
      </div>
      <div>
        <label className={labelCls}>{form.type === "education" ? "Graduation year" : "Issue date"}</label>
        <input
          className={inputCls}
          placeholder={form.type === "education" ? "e.g. Class of 2020" : "e.g. Issued Nov 2023"}
          value={form.date}
          onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
        />
      </div>
      {form.type === "certification" && (
        <div>
          <label className={labelCls}>Credential URL (optional)</label>
          <input
            className={inputCls}
            placeholder="https://…"
            value={form.credentialUrl}
            onChange={(e) => setForm((f) => ({ ...f, credentialUrl: e.target.value }))}
          />
        </div>
      )}
      <div className="flex gap-2 pt-1">
        <Button
          size="sm"
          onClick={() => onConfirm(form)}
          disabled={!form.title.trim() || !form.institution.trim()}
          className="rounded-full bg-slate-900 text-white hover:bg-slate-800"
        >
          <Save className="mr-1 size-3.5" /> Save
        </Button>
        <Button size="sm" variant="outline" onClick={onCancel} className="rounded-full">
          Cancel
        </Button>
      </div>
    </div>
  );
}

export function EducationCertifications({ entries, isOwner, onSave }: EducationCertificationsProps) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  function addEntry(data: Omit<CredentialEntry, "id">) {
    onSave([...entries, { id: genId(), ...data }]);
    setAdding(false);
  }

  function updateEntry(id: string, data: Omit<CredentialEntry, "id">) {
    onSave(entries.map((e) => (e.id === id ? { id, ...data } : e)));
    setEditingId(null);
  }

  function removeEntry(id: string) {
    onSave(entries.filter((e) => e.id !== id));
  }

  return (
    <section className="app-deep-card rounded-sm border border-slate-200/60 p-6 shadow-sm dark:border-slate-800">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="profile-section-title font-heading text-2xl font-semibold text-slate-900 dark:text-white">
            Credentials
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Degrees, certifications, and courses that back up your expertise — helpful signals for brands evaluating category fit.
          </p>
        </div>
        {isOwner && (
          <div className="flex shrink-0 items-center gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setAdding(true)}
              className="rounded-full border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:border-cyan-300 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <Plus className="size-3.5" /> Add credential
            </Button>
          </div>
        )}
      </div>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="max-h-[90vh] flex flex-col sm:max-w-xl gap-0 p-0 rounded-sm shadow-2xl dark:border-white/10 dark:bg-[#0f1a2e] overflow-hidden">
          <DialogHeader className="shrink-0 border-b border-slate-200/70 p-5 dark:border-white/10">
            <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
              Add Credential
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto p-6">
            <CredentialForm
              initial={emptyEntry}
              onConfirm={addEntry}
              onCancel={() => setAdding(false)}
            />
          </div>
        </DialogContent>
      </Dialog>

      {entries.length === 0 && !adding && isOwner && (
        <div className="mb-4 rounded-sm border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center dark:border-slate-700 dark:bg-slate-800/30">
          <GraduationCap className="mx-auto mb-3 size-8 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No credentials yet</p>
          <p className="mt-1 text-sm text-slate-500">Add degrees, certifications, and courses that back your expertise.</p>
          <Button
            type="button"
            size="sm"
            onClick={() => setAdding(true)}
            className="mt-4 rounded-full bg-slate-900 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="size-3.5" /> Add your first credential
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {entries.map((entry) => (
          <div key={entry.id}>
            <Dialog open={editingId === entry.id} onOpenChange={(open) => !open && setEditingId(null)}>
              <DialogContent className="max-h-[90vh] flex flex-col sm:max-w-xl gap-0 p-0 rounded-sm shadow-2xl dark:border-white/10 dark:bg-[#0f1a2e] overflow-hidden">
                <DialogHeader className="shrink-0 border-b border-slate-200/70 p-5 dark:border-white/10">
                  <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
                    Edit Credential
                  </DialogTitle>
                </DialogHeader>
                <div className="flex-1 overflow-y-auto p-6">
                  <CredentialForm
                    initial={{ type: entry.type, title: entry.title, institution: entry.institution, date: entry.date, credentialUrl: entry.credentialUrl }}
                    onConfirm={(data) => updateEntry(entry.id, data)}
                    onCancel={() => setEditingId(null)}
                  />
                </div>
              </DialogContent>
            </Dialog>

            <div className="group relative flex h-full flex-col rounded-xl border border-[#d6d9dc] bg-white p-5 shadow-none transition-all dark:border-slate-700/60 dark:bg-slate-800/40">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#f3f2ef] dark:bg-white/5">
                  {entry.type === "education" ? (
                    <GraduationCap className="size-6 text-[#666666] dark:text-slate-400" />
                  ) : (
                    <Award className="size-6 text-[#666666] dark:text-slate-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="break-words text-[16px] font-semibold leading-snug text-[#191919] dark:text-white">
                        {entry.title}
                      </h3>
                      <p className="mt-0.5 break-words text-[14px] leading-snug text-[#191919] dark:text-white">
                        {entry.institution}
                      </p>
                      <p className="mt-0.5 text-[14px] leading-snug text-[#666666] dark:text-slate-400">
                        {entry.date}
                      </p>
                    </div>
                    {isOwner && (
                      <div className="ml-4 flex shrink-0 gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => setEditingId(entry.id)}
                          className="h-8 w-8 rounded-full text-[#666666] transition hover:bg-[#f3f2ef] hover:text-[#191919] dark:text-slate-300 dark:hover:bg-white/[0.08]"
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => removeEntry(entry.id)}
                          className="h-8 w-8 rounded-full text-[#666666] transition hover:bg-[#f3f2ef] hover:text-rose-600 dark:text-slate-300 dark:hover:bg-white/[0.08]"
                        >
                          <X className="size-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                  {entry.credentialUrl && (
                    <div className="mt-3">
                      <a
                        href={entry.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#666666] px-3 py-1 font-semibold text-[#666666] transition hover:bg-[#666666]/10 hover:text-[#191919] dark:border-slate-400 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white text-[14px]"
                      >
                        Show credential <ExternalLink className="size-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
