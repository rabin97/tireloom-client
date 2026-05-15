"use client";

import { Plus, Save, X, User } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  richTextHtmlToPlainText,
  TiptapRichTextEditor,
} from "@/components/rich-text/tiptap-rich-text";
import type { HeroSectionData } from "@/features/profile-new/types";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Shared style tokens                                               */
/* ------------------------------------------------------------------ */

const inputCls =
  "w-full rounded-sm border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-[0.62rem] font-bold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500 mb-1.5";

/* ------------------------------------------------------------------ */
/*  Validation constants                                              */
/* ------------------------------------------------------------------ */

const NAME_PART_MIN_LENGTH = 2;
const NAME_PART_MAX_LENGTH = 50;
const FULL_NAME_MIN_LENGTH = NAME_PART_MIN_LENGTH * 2 + 1;
const FULL_NAME_MAX_LENGTH = NAME_PART_MAX_LENGTH * 2 + 1;
const OPTIONAL_TEXT_MIN_LENGTH = 2;
const HEADLINE_MAX_LENGTH = 160;
const BIO_MAX_LENGTH = 2000;
const LOCATION_MAX_LENGTH = 120;
const LANGUAGE_MAX_LENGTH = 40;

/* ------------------------------------------------------------------ */
/*  Validation helpers                                                */
/* ------------------------------------------------------------------ */

function getFullNameError(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);

  if (parts.length < 2) {
    return "Enter a first and last name.";
  }

  const firstName = parts.slice(0, -1).join(" ");
  const lastName = parts.at(-1) ?? "";

  if (
    firstName.length < NAME_PART_MIN_LENGTH ||
    lastName.length < NAME_PART_MIN_LENGTH
  ) {
    return "First and last name must be at least 2 characters.";
  }

  if (
    firstName.length > NAME_PART_MAX_LENGTH ||
    lastName.length > NAME_PART_MAX_LENGTH
  ) {
    return "First and last name must be 50 characters or fewer.";
  }

  return null;
}

function getOptionalLengthError(
  value: string,
  label: string,
  maxLength: number,
) {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  if (trimmed.length < OPTIONAL_TEXT_MIN_LENGTH) {
    return `${label} must be at least 2 characters.`;
  }

  if (trimmed.length > maxLength) {
    return `${label} must be ${maxLength} characters or fewer.`;
  }

  return null;
}

/* ------------------------------------------------------------------ */
/*  ProfileEditModal                                                  */
/* ------------------------------------------------------------------ */

type ProfileEditModalProps = {
  data: HeroSectionData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: HeroSectionData) => void;
};

export function ProfileEditModal({
  data,
  open,
  onOpenChange,
  onSave,
}: ProfileEditModalProps) {
  const [draft, setDraft] = useState<HeroSectionData>(data);
  const [newLanguage, setNewLanguage] = useState("");

  // Re-sync draft when modal opens with fresh data
  useEffect(() => {
    if (open) {
      setDraft({ ...data });
      setNewLanguage("");
    }
  }, [open, data]);

  /* ---- Validation ---- */

  const fullNameError = getFullNameError(draft.fullName);
  const headlineError = getOptionalLengthError(
    draft.headline,
    "Headline",
    HEADLINE_MAX_LENGTH,
  );
  const locationError = getOptionalLengthError(
    draft.location,
    "Location",
    LOCATION_MAX_LENGTH,
  );
  const draftBioPlainText = richTextHtmlToPlainText(draft.bio);
  const canSave =
    !fullNameError &&
    !headlineError &&
    !locationError &&
    draftBioPlainText.length <= BIO_MAX_LENGTH &&
    draft.location.length <= LOCATION_MAX_LENGTH;

  /* ---- Handlers ---- */

  function handleSave() {
    if (!canSave) return;
    onSave(draft);
    onOpenChange(false);
  }

  function addLanguage() {
    const val = newLanguage.trim();
    if (!val || draft.languages.includes(val)) return;
    setDraft((d) => ({ ...d, languages: [...d.languages, val] }));
    setNewLanguage("");
  }

  function removeLanguage(lang: string) {
    setDraft((d) => ({
      ...d,
      languages: d.languages.filter((l) => l !== lang),
    }));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] flex flex-col sm:max-w-2xl gap-0 p-0 rounded-sm shadow-2xl dark:border-white/10 dark:bg-[#0f1a2e] overflow-hidden">
        <DialogHeader className="shrink-0 border-b border-slate-200/70 p-5 dark:border-white/10">
          <DialogTitle className="text-base font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
            <User className="size-4 text-slate-500" />
            Edit Profile
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Update your identity details. Changes will be visible on your public profile.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-5 p-6">
          {/* Full Name */}
          <div>
            <label className={labelCls}>Full name</label>
            <input
              className={cn(
                inputCls,
                fullNameError &&
                  "border-rose-300 focus:border-rose-400 focus:ring-rose-400/20",
              )}
              placeholder="First and last name"
              value={draft.fullName}
              required
              minLength={FULL_NAME_MIN_LENGTH}
              maxLength={FULL_NAME_MAX_LENGTH}
              aria-invalid={Boolean(fullNameError)}
              aria-describedby={
                fullNameError ? "modal-full-name-error" : undefined
              }
              onChange={(e) =>
                setDraft((d) => ({ ...d, fullName: e.target.value }))
              }
            />
            {fullNameError ? (
              <p
                id="modal-full-name-error"
                className="mt-1 text-xs text-rose-600"
              >
                {fullNameError}
              </p>
            ) : null}
          </div>

          {/* Headline */}
          <div>
            <label className={labelCls}>Headline</label>
            <input
              className={cn(
                inputCls,
                headlineError &&
                  "border-rose-300 focus:border-rose-400 focus:ring-rose-400/20",
              )}
              placeholder="Your professional headline…"
              value={draft.headline}
              minLength={OPTIONAL_TEXT_MIN_LENGTH}
              maxLength={HEADLINE_MAX_LENGTH}
              aria-invalid={Boolean(headlineError)}
              aria-describedby={
                headlineError ? "modal-headline-error" : undefined
              }
              onChange={(e) =>
                setDraft((d) => ({ ...d, headline: e.target.value }))
              }
            />
            {headlineError ? (
              <p
                id="modal-headline-error"
                className="mt-1 text-xs text-rose-600"
              >
                {headlineError}
              </p>
            ) : null}
          </div>

          {/* Bio */}
          <div>
            <label className={labelCls}>Bio</label>
            <div className="rounded-sm border border-slate-200 bg-white p-1 focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-400/20 dark:border-slate-700 dark:bg-slate-900">
              <TiptapRichTextEditor
                value={draft.bio}
                placeholder="Tell brands and agencies who you are..."
                editorClassName="min-h-24 max-h-48 overflow-y-auto scrollbar-hide w-full px-2 py-1.5 text-sm leading-7 text-slate-900 dark:text-white focus:outline-none prose-composer"
                onChange={(value) =>
                  setDraft((d) => ({ ...d, bio: value }))
                }
                invalid={draftBioPlainText.length > BIO_MAX_LENGTH}
              />
            </div>
            {draftBioPlainText.length > BIO_MAX_LENGTH ? (
              <p className="mt-1 text-xs text-rose-600">
                Bio must be {BIO_MAX_LENGTH} characters or fewer.
              </p>
            ) : null}
          </div>

          {/* Location + Availability */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Location</label>
              <input
                className={cn(
                  inputCls,
                  locationError &&
                    "border-rose-300 focus:border-rose-400 focus:ring-rose-400/20",
                )}
                placeholder="City, Country"
                value={draft.location}
                minLength={OPTIONAL_TEXT_MIN_LENGTH}
                maxLength={LOCATION_MAX_LENGTH}
                aria-invalid={Boolean(locationError)}
                aria-describedby={
                  locationError ? "modal-location-error" : undefined
                }
                onChange={(e) =>
                  setDraft((d) => ({ ...d, location: e.target.value }))
                }
              />
              {locationError ? (
                <p
                  id="modal-location-error"
                  className="mt-1 text-xs text-rose-600"
                >
                  {locationError}
                </p>
              ) : null}
            </div>
            <div>
              <label className={labelCls}>Availability</label>
              <select
                className={inputCls}
                value={draft.availability}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    availability: e.target
                      .value as HeroSectionData["availability"],
                  }))
                }
              >
                <option value="open">Open for work</option>
                <option value="selective">Selective</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
          </div>

          {/* Languages */}
          <div>
            <label className={labelCls}>Languages</label>
            <div className="mb-2 flex flex-wrap gap-2">
              {draft.languages.map((lang) => (
                <span
                  key={lang}
                  className="inline-flex items-center gap-1 rounded-sm border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  {lang}
                  <button
                    type="button"
                    onClick={() => removeLanguage(lang)}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                className={cn(inputCls, "flex-1")}
                placeholder="Add a language…"
                value={newLanguage}
                maxLength={LANGUAGE_MAX_LENGTH}
                onChange={(e) => setNewLanguage(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  (e.preventDefault(), addLanguage())
                }
              />
              <button
                type="button"
                onClick={addLanguage}
                className="inline-flex shrink-0 items-center justify-center rounded-sm border border-slate-200 bg-white px-3.5 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
              >
                <Plus className="size-4" />
              </button>
            </div>
          </div>
        </div>

        <DialogFooter className="shrink-0 border-t border-slate-200/70 p-5 dark:border-white/10">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-sm text-xs font-bold uppercase tracking-wider"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={!canSave}
            className="rounded-sm bg-slate-950 text-white hover:bg-slate-900 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 text-xs font-bold uppercase tracking-wider"
          >
            <Save className="mr-1.5 size-3.5" />
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
