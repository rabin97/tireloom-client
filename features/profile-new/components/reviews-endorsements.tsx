"use client";

import { Info, MessageSquareQuote, Pencil, Plus, Save, Star, Trash2, X } from "lucide-react";
import { useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SkillEntry } from "@/features/profile-new/types";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

const REVIEWS = [
  {
    rating: 5,
    quote:
      "Elena completely transformed how we pitch our product. Her video not only drove 15k high-intent visitors in week one, but we still use fragments of her script for our ads.",
    giverName: "Michael Chen",
    giverRole: "CMO at Acme Corp",
    context: "Product Launch Video Campaign",
    avatar:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop",
  },
  {
    rating: 5,
    quote:
      "Probably the most professional creator I've ever worked with. Delivered early, took one round of feedback gracefully, and outperformed our internal benchmarks.",
    giverName: "Sarah Jenkins",
    giverRole: "Growth Lead at Converge",
    context: "SaaS Explainer Series",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop",
  },
];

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
    onSave(skillDraft.filter((s) => s.name.trim()));
    setIsEditingSkills(false);
  }

  function cancelSkills() {
    setSkillDraft([...skills]);
    setIsEditingSkills(false);
  }

  function addSkill() {
    const name = newSkillName.trim();
    if (!name || skillDraft.some((s) => s.name === name)) return;
    setSkillDraft((d) => [...d, { name, count: 0 }]);
    setNewSkillName("");
  }

  function removeSkill(name: string) {
    setSkillDraft((d) => d.filter((s) => s.name !== name));
  }

  return (
    <section>
      <div className="mb-6 px-1">
        <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
          Collaboration Trust
        </h2>
        <p className="mt-1 text-sm text-slate-500">Verified reviews and peer endorsements.</p>
      </div>

      {/* Owner instruction for reviews */}
      {isOwner && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200/60 bg-amber-50/60 p-4 dark:border-amber-900/30 dark:bg-amber-950/20">
          <Info className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              Reviews appear after completed deals
            </p>
            <p className="mt-1 text-sm text-amber-700/80 dark:text-amber-400/80">
              When a brand completes a campaign with you on Tierloom, they are prompted to leave a
              review. Reviews are verified against deal records — they cannot be manually written or
              requested. The skills and capabilities panel below is yours to curate.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        {/* Reviews column */}
        <div className="flex flex-col gap-4 md:col-span-8">
          {REVIEWS.map((review, idx) => (
            <div
              key={idx}
              className="app-panel rounded-[1.8rem] border border-slate-200/60 p-6 dark:border-slate-800"
            >
              <div className="mb-4 flex items-start justify-between">
                <div className="flex gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`size-4 ${i < review.rating ? "fill-current" : "text-slate-200 dark:text-slate-700"}`}
                    />
                  ))}
                </div>
                {review.context && (
                  <Badge
                    variant="outline"
                    className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500"
                  >
                    {review.context}
                  </Badge>
                )}
              </div>

              <div className="relative">
                <MessageSquareQuote className="absolute -left-2 -top-1 -z-10 size-8 -scale-x-100 text-slate-100 dark:text-slate-800" />
                <p className="relative z-10 mb-6 text-base font-medium leading-relaxed text-slate-800 dark:text-slate-200">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>

              <div className="flex items-center gap-3 border-t border-slate-100 pt-4 dark:border-slate-800/60">
                <Avatar className="size-10 border border-slate-200">
                  <AvatarImage src={review.avatar} />
                  <AvatarFallback>{review.giverName[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="flex items-center gap-1 text-sm font-bold text-slate-900 dark:text-white">
                    {review.giverName}
                  </p>
                  <p className="text-xs font-medium text-slate-500">{review.giverRole}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Skills & Endorsements column */}
        <div className="md:col-span-4">
          <div className="sticky top-28 app-deep-card rounded-[1.8rem] border border-slate-200/60 p-6 dark:border-slate-800">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-slate-900 dark:text-white">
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
                      placeholder="e.g. Script Writing…"
                      value={newSkillName}
                      onChange={(e) => setNewSkillName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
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
                {isOwner && (
                  <p className="mt-5 text-[11px] text-slate-400">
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
