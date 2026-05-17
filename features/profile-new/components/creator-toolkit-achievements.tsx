"use client";

import { Pencil, Plus, Save, Trophy, Wrench, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { AchievementEntry, SkillEntry } from "@/features/profile-new/types";

const TOOLKIT_COLORS = [
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#7c3aed",
  "#f43f5e",
  "#06b6d4",
  "#84cc16",
];

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500";

type CreatorToolkitSectionProps = {
  skills: SkillEntry[];
  isOwner: boolean;
  onSave?: (skills: SkillEntry[]) => void;
};

function normalizeSkill(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function toSkillEntries(skills: string[]) {
  return skills.map((name) => ({ name, count: 1 }));
}

export function CreatorToolkitSection({
  skills,
  isOwner,
  onSave,
}: CreatorToolkitSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftSkills, setDraftSkills] = useState<string[]>([]);
  const [input, setInput] = useState("");

  if (skills.length === 0 && !isOwner) {
    return null;
  }

  function openEdit() {
    setDraftSkills(skills.map((skill) => skill.name));
    setInput("");
    setIsEditing(true);
  }

  function addSkill() {
    const next = normalizeSkill(input);
    const existing = new Set(draftSkills.map((skill) => skill.toLowerCase()));

    if (!next || existing.has(next.toLowerCase())) {
      setInput("");
      return;
    }

    setDraftSkills((current) => [...current, next]);
    setInput("");
  }

  function removeSkill(skill: string) {
    setDraftSkills((current) => current.filter((item) => item !== skill));
  }

  function save() {
    onSave?.(toSkillEntries(draftSkills));
    setIsEditing(false);
  }

  return (
    <section className="app-deep-card rounded-sm border border-slate-200/60 p-6 shadow-sm dark:border-slate-800">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="font-heading flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
          <Wrench className="size-5 text-cyan-600" />
          Toolkit
        </h3>
        {isOwner && !isEditing ? (
          <Button
            type="button"
            size="icon-sm"
            variant="outline"
            onClick={openEdit}
            className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-400 shadow-sm transition hover:border-cyan-300 hover:text-cyan-600 dark:border-slate-700 dark:bg-slate-900"
            aria-label="Edit toolkit"
          >
            <Pencil className="size-3.5" />
          </Button>
        ) : null}
      </div>

      {isEditing ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {draftSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {skill}
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => removeSkill(skill)}
                  className="text-slate-400 hover:text-rose-500"
                  aria-label={`Remove ${skill}`}
                >
                  <X className="size-2.5" />
                </Button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              className={inputCls}
              placeholder="Add a skill"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addSkill();
                }
              }}
            />
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={addSkill}
              className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
              aria-label="Add skill"
            >
              <Plus className="size-4" />
            </Button>
          </div>
          <div className="flex gap-2 pt-1">
            <Button
              size="sm"
              onClick={save}
              className="rounded-full bg-slate-900 text-white hover:bg-slate-800"
            >
              <Save className="mr-1 size-3.5" /> Save
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsEditing(false)}
              className="rounded-full"
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : skills.length === 0 ? (
        <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Add the capabilities brands should remember first.
        </p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {skills.map((skill, index) => (
            <span
              key={skill.name}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-sm font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <span
                className="size-2 shrink-0 rounded-[2px]"
                style={{
                  background: TOOLKIT_COLORS[index % TOOLKIT_COLORS.length],
                }}
              />
              {skill.name}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}

type CreatorAchievementsSectionProps = {
  achievements: AchievementEntry[];
  isOwner: boolean;
};

export function CreatorAchievementsSection({
  achievements,
  isOwner,
}: CreatorAchievementsSectionProps) {
  if (achievements.length === 0 && !isOwner) {
    return null;
  }

  return (
    <section className="app-deep-card rounded-sm border border-slate-200/60 p-6 shadow-sm dark:border-slate-800">
      <div className="mb-4 flex items-center gap-2">
        <Trophy className="size-5 text-amber-600" />
        <h3 className="font-heading text-lg font-semibold text-slate-900 dark:text-white">
          Achievements
        </h3>
      </div>

      {achievements.length === 0 ? (
        <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Earned achievements will appear here.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {achievements.map((achievement) => (
            <div key={achievement.id} className="flex gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                <Trophy className="size-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                  {achievement.title}
                </div>
                <p className="mt-0.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {achievement.description}
                </p>
                {achievement.meta ? (
                  <p className="mt-1 text-xs font-semibold uppercase text-slate-400">
                    {achievement.meta}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
