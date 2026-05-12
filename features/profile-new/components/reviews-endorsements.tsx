"use client";

import { Info, MessageSquareQuote, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SkillEntry } from "@/features/profile-new/types";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-sm font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

type ReviewsEndorsementsProps = {
  skills: SkillEntry[];
  isOwner: boolean;
  onSave: (skills: SkillEntry[]) => void;
};

export function ReviewsEndorsements({ skills, isOwner, onSave }: ReviewsEndorsementsProps) {
  const [isEditingSkills, setIsEditingSkills] = useState(false);
  const [skillDraft, setSkillDraft] = useState<SkillEntry[]>(skills);
  const [newSkillName, setNewSkillName] = useState("");

  function openEditSkills() {
    setSkillDraft([...skills]);
    setIsEditingSkills(true);
  }

  function saveSkills() {
    onSave(skillDraft.filter((skill) => skill.name.trim()));
    setIsEditingSkills(false);
  }

  function cancelSkills() {
    setSkillDraft([...skills]);
    setIsEditingSkills(false);
  }

  function addSkill() {
    const name = newSkillName.trim();
    if (!name || skillDraft.some((skill) => skill.name === name)) return;
    setSkillDraft((draft) => [...draft, { name, count: 0 }]);
    setNewSkillName("");
  }

  function removeSkill(name: string) {
    setSkillDraft((draft) => draft.filter((skill) => skill.name !== name));
  }

  return (
    <section>
      <div className="mb-6 px-1">
        <h2 className="profile-section-title font-heading text-2xl font-semibold text-slate-900 dark:text-white">
          Collaboration Trust
        </h2>
        <p className="mt-1 text-sm text-slate-500">Verified reviews and peer endorsements.</p>
      </div>

      {isOwner && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200/60 bg-amber-50/60 p-4 dark:border-amber-900/30 dark:bg-amber-950/20">
          <Info className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              Reviews appear after completed deals
            </p>
            <p className="mt-1 text-sm text-amber-700/80 dark:text-amber-400/80">
              When a brand completes a campaign with you on Tierloom, they are prompted to leave a
              review. Reviews are verified against deal records and cannot be manually written.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="flex flex-col gap-4 md:col-span-8">
          <div className="app-panel rounded-sm border border-dashed border-slate-200/80 p-8 text-center dark:border-slate-800">
            <MessageSquareQuote className="mx-auto mb-3 size-8 text-slate-300" />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              No verified reviews yet
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Reviews will appear after completed Tierloom deals.
            </p>
          </div>
        </div>

        <div className="md:col-span-4">
          <div className="sticky top-28 app-deep-card rounded-sm border border-slate-200/60 p-6 dark:border-slate-800">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-heading text-[20px] font-semibold text-slate-900 dark:text-white">
                Top Capabilities
              </h3>
              {isOwner && !isEditingSkills && (
                <button
                  onClick={openEditSkills}
                  className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-400 shadow-sm transition hover:border-cyan-300 hover:text-cyan-600"
                  aria-label="Edit skills"
                >
                  <Pencil className="size-3.5" />
                </button>
              )}
            </div>

            {isEditingSkills ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  {skillDraft.map((skill) => (
                    <div key={skill.name} className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {skill.name}
                      </span>
                      <button
                        onClick={() => removeSkill(skill.name)}
                        className="text-slate-300 hover:text-rose-500"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div>
                  <label className={labelCls}>Add skill</label>
                  <div className="flex gap-2">
                    <input
                      className={inputCls}
                      placeholder="e.g. Script Writing..."
                      value={newSkillName}
                      onChange={(event) => setNewSkillName(event.target.value)}
                      onKeyDown={(event) => event.key === "Enter" && (event.preventDefault(), addSkill())}
                    />
                    <button
                      type="button"
                      onClick={addSkill}
                      className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                </div>
                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm"
                    onClick={saveSkills}
                    className="rounded-full bg-slate-900 text-white hover:bg-slate-800"
                  >
                    <Save className="mr-1 size-3.5" /> Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={cancelSkills} className="rounded-full">
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                {skills.length ? (
                  <div className="space-y-4">
                    {skills.map((skill) => (
                      <div key={skill.name} className="group flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          {skill.name}
                        </span>
                        {skill.count > 0 && (
                          <Badge
                            variant="secondary"
                            className="min-w-8 justify-center border border-cyan-100 bg-cyan-50 font-bold text-cyan-700"
                          >
                            {skill.count}
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No capabilities listed yet.</p>
                )}
                {isOwner && (
                  <p className="mt-5 text-sm text-slate-400">
                    Endorsement counts grow as collaborators endorse your skills after completed campaigns.
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
