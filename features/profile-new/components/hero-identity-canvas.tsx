"use client";

import {
  Camera,
  CheckCircle2,
  Globe,
  ImageIcon,
  MapPin,
  MessageSquare,
  Pencil,
  Plus,
  Share,
  Bookmark,
  X,
  Zap,
  Save,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState, type ChangeEvent } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { VerifiedBadge } from "@/features/profile-new/components/verified-badge";
import { TierBadge } from "@/features/profile-new/components/tier-badge";
import type { HeroSectionData } from "@/features/profile-new/types";

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const labelCls =
  "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5";

type HeroIdentityCanvasProps = {
  data: HeroSectionData;
  isOwner: boolean;
  messageHref?: string;
  onSave: (data: HeroSectionData) => void;
  onImageUpload?: (
    field: "coverUrl" | "avatarUrl",
    file: File,
  ) => Promise<void> | void;
};

function getInitials(headline: string) {
  const words = headline.trim().split(" ");
  return words
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function MessageButtonContents() {
  return (
    <>
      <MessageSquare className="mr-1.5 size-3.5" /> Message
    </>
  );
}

export function HeroIdentityCanvas({
  data,
  isOwner,
  messageHref,
  onSave,
  onImageUpload,
}: HeroIdentityCanvasProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<HeroSectionData>(data);
  const [newChip, setNewChip] = useState("");
  const [newLanguage, setNewLanguage] = useState("");
  const [uploadingField, setUploadingField] = useState<"coverUrl" | "avatarUrl" | null>(null);
  const coverFileRef = useRef<HTMLInputElement>(null);
  const avatarFileRef = useRef<HTMLInputElement>(null);

  function openEdit() {
    setDraft({ ...data });
    setIsEditing(true);
  }

  function cancelEdit() {
    setDraft({ ...data });
    setIsEditing(false);
  }

  function handleSave() {
    onSave(draft);
    setIsEditing(false);
  }

  async function handleImageUpload(
    event: ChangeEvent<HTMLInputElement>,
    field: "coverUrl" | "avatarUrl",
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (onImageUpload) {
      setUploadingField(field);
      try {
        await onImageUpload(field, file);
      } finally {
        setUploadingField(null);
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") return;
      onSave({ ...data, [field]: result });
    };
    reader.readAsDataURL(file);
  }

  function addChip() {
    const val = newChip.trim();
    if (!val || draft.trustChips.includes(val)) return;
    setDraft((d) => ({ ...d, trustChips: [...d.trustChips, val] }));
    setNewChip("");
  }

  function removeChip(chip: string) {
    setDraft((d) => ({ ...d, trustChips: d.trustChips.filter((c) => c !== chip) }));
  }

  function addLanguage() {
    const val = newLanguage.trim();
    if (!val || draft.languages.includes(val)) return;
    setDraft((d) => ({ ...d, languages: [...d.languages, val] }));
    setNewLanguage("");
  }

  function removeLanguage(lang: string) {
    setDraft((d) => ({ ...d, languages: d.languages.filter((l) => l !== lang) }));
  }

  const displayData = isEditing ? draft : data;

  function renderMessageButton(className: string) {
    if (messageHref) {
      return (
        <Button asChild size="sm" className={className}>
          <Link href={messageHref}>
            <MessageButtonContents />
          </Link>
        </Button>
      );
    }

    return (
      <Button size="sm" className={className}>
        <MessageButtonContents />
      </Button>
    );
  }

  return (
    <section className="app-deep-card overflow-hidden rounded-sm shadow-sm">
      {/* Cover Image */}
      <div className="group relative h-36 w-full overflow-hidden bg-slate-900 sm:h-44 md:h-48">
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-slate-900/60 to-transparent" />
        <img
          src={displayData.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop"}
          alt="Profile cover"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {isOwner && (
          <>
            <input
              ref={coverFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => handleImageUpload(event, "coverUrl")}
            />
            <Button
              size="sm"
              variant="secondary"
              disabled={uploadingField === "coverUrl"}
              onClick={() => coverFileRef.current?.click()}
              className="absolute right-4 top-4 z-20 flex border-white/10 bg-white/20 text-white backdrop-blur-md hover:bg-white/30"
            >
              <ImageIcon className="mr-1.5 size-3.5" />
              {uploadingField === "coverUrl" ? "Uploading..." : "Edit Cover"}
            </Button>
          </>
        )}
      </div>

      <div className="relative px-6 pb-8 pt-0 sm:px-8">
        {/* Avatar Overlay */}
        <div className="relative -mt-12 z-20 mb-4 flex items-end justify-between sm:-mt-16">
          <div className="relative inline-block">
            <Avatar className="h-24 w-24 rounded-full border-4 border-white bg-white shadow-xl dark:border-slate-900 sm:h-32 sm:w-32">
              <AvatarImage
                src={displayData.avatarUrl || ""}
                alt="Profile avatar"
              />
              <AvatarFallback className="bg-gradient-to-br from-cyan-400 to-blue-600 text-2xl font-bold text-white sm:text-3xl">
                {getInitials(displayData.headline)}
              </AvatarFallback>
            </Avatar>

            {displayData.isVerified && (
              <div className="absolute bottom-2 right-2">
                <VerifiedBadge size={26} />
              </div>
            )}

            {isOwner && (
              <>
                <input
                  ref={avatarFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => handleImageUpload(event, "avatarUrl")}
                />
                <button
                  type="button"
                  disabled={uploadingField === "avatarUrl"}
                  onClick={() => avatarFileRef.current?.click()}
                  className="absolute bottom-1 left-1 flex size-9 items-center justify-center rounded-full bg-slate-900/75 text-white shadow transition hover:bg-slate-900 disabled:opacity-60 sm:inset-0 sm:size-auto sm:bg-slate-900/0 sm:opacity-0 sm:hover:bg-slate-900/40 sm:hover:opacity-100"
                  aria-label={uploadingField === "avatarUrl" ? "Uploading avatar" : "Edit avatar"}
                >
                  <Camera className="size-7 text-white drop-shadow" />
                </button>
              </>
            )}
          </div>

          {/* Right: tier badge + actions */}
          <div className="flex flex-col items-end gap-3">
            <TierBadge tier={displayData.tier} size={36} showLabel />
            <div className="hidden items-center gap-2 sm:flex">
              <Button variant="outline" size="sm" className="rounded-full shadow-sm">
                <Share className="mr-1.5 size-3.5" /> Share
              </Button>
              <Button variant="outline" size="sm" className="rounded-full shadow-sm">
                <Bookmark className="mr-1.5 size-3.5" /> Save
              </Button>
              {renderMessageButton(
                "rounded-full bg-cyan-600 text-white shadow-md hover:bg-cyan-700",
              )}
            </div>
          </div>
        </div>

        {/* Edit mode form */}
        {isOwner && isEditing ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-cyan-200/60 bg-cyan-50/50 p-5 dark:border-cyan-900/30 dark:bg-cyan-950/20">
              <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                Editing identity
              </p>
              <div className="space-y-4">
                <div>
                  <label className={labelCls}>Headline</label>
                  <input
                    className={inputCls}
                    placeholder="Your professional headline…"
                    value={draft.headline}
                    onChange={(e) => setDraft((d) => ({ ...d, headline: e.target.value }))}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tagline</label>
                  <input
                    className={inputCls}
                    placeholder="A short, punchy description…"
                    value={draft.tagline}
                    onChange={(e) => setDraft((d) => ({ ...d, tagline: e.target.value }))}
                  />
                </div>
                <div>
                  <label className={labelCls}>Bio</label>
                  <textarea
                    className={cn(inputCls, "min-h-24 resize-y")}
                    placeholder="Tell brands and agencies who you are…"
                    value={draft.bio}
                    onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Location</label>
                    <input
                      className={inputCls}
                      placeholder="City, Country"
                      value={draft.location}
                      onChange={(e) => setDraft((d) => ({ ...d, location: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Availability</label>
                    <select
                      className={inputCls}
                      value={draft.availability}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          availability: e.target.value as HeroSectionData["availability"],
                        }))
                      }
                    >
                      <option value="open">Open for work</option>
                      <option value="selective">Selective</option>
                      <option value="unavailable">Unavailable</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Availability Note</label>
                  <input
                    className={inputCls}
                    placeholder="e.g. Available Q3 & Q4…"
                    value={draft.availabilityNote}
                    onChange={(e) => setDraft((d) => ({ ...d, availabilityNote: e.target.value }))}
                  />
                </div>

                {/* Languages */}
                <div>
                  <label className={labelCls}>Languages</label>
                  <div className="mb-2 flex flex-wrap gap-2">
                    {draft.languages.map((lang) => (
                      <span
                        key={lang}
                        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700"
                      >
                        {lang}
                        <button onClick={() => removeLanguage(lang)} className="text-slate-400 hover:text-rose-500">
                          <X className="size-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      className={inputCls}
                      placeholder="Add a language…"
                      value={newLanguage}
                      onChange={(e) => setNewLanguage(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLanguage())}
                    />
                    <button
                      type="button"
                      onClick={addLanguage}
                      className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                </div>

                {/* Trust chips */}
                <div>
                  <label className={labelCls}>Trust signals</label>
                  <div className="mb-2 flex flex-wrap gap-2">
                    {draft.trustChips.map((chip) => (
                      <span
                        key={chip}
                        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700"
                      >
                        {chip}
                        <button onClick={() => removeChip(chip)} className="text-slate-400 hover:text-rose-500">
                          <X className="size-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      className={inputCls}
                      placeholder="e.g. Media kit ready…"
                      value={newChip}
                      onChange={(e) => setNewChip(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addChip())}
                    />
                    <button
                      type="button"
                      onClick={addChip}
                      className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleSave}
                className="rounded-full bg-slate-900 text-white hover:bg-slate-800"
              >
                <Save className="mr-1.5 size-4" />
                Save changes
              </Button>
              <Button
                variant="outline"
                onClick={cancelEdit}
                className="rounded-full"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          /* View mode */
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h1 className="font-heading flex items-center gap-2 text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
                  {displayData.headline.split(" ").slice(0, 3).join(" ")}
                  {displayData.isVerified && <VerifiedBadge size={28} />}
                </h1>
                <p className="text-lg font-medium text-slate-700 dark:text-slate-200 sm:text-xl">
                  {displayData.headline}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                  {displayData.tagline}
                </p>
              </div>
              {isOwner && (
                <button
                  onClick={openEdit}
                  className="shrink-0 rounded-full border border-slate-200 bg-white p-2 text-slate-400 shadow-sm transition hover:border-cyan-300 hover:text-cyan-600"
                  aria-label="Edit profile"
                >
                  <Pencil className="size-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
              {displayData.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="size-4 text-slate-400" />
                  {displayData.location}
                </div>
              )}
              {displayData.location && displayData.languages.length > 0 && (
                <span className="text-slate-300">•</span>
              )}
              {displayData.languages.length > 0 && (
                <div className="flex items-center gap-1">
                  <Globe className="size-4 text-slate-400" />
                  {displayData.languages.join(", ")}
                </div>
              )}
              {displayData.availability !== "unavailable" && (
                <>
                  <span className="text-slate-300">•</span>
                  <div
                    className={cn(
                      "flex items-center gap-1 font-medium",
                      displayData.availability === "open"
                        ? "text-cyan-600"
                        : "text-amber-600",
                    )}
                  >
                    <span
                      className={cn(
                        "size-2 rounded-full",
                        displayData.availability === "open"
                          ? "animate-pulse bg-cyan-500"
                          : "bg-amber-500",
                      )}
                    />
                    {displayData.availabilityNote || "Available"}
                  </div>
                </>
              )}
            </div>

            {/* Trust chips */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {displayData.trustChips.map((chip) => (
                <Badge
                  key={chip}
                  variant="outline"
                  className="rounded-full border-slate-200 bg-slate-50 text-slate-600"
                >
                  {chip === "Media kit ready" && <CheckCircle2 className="mr-1.5 size-3 text-emerald-500" />}
                  {chip === "Fast responder" && <Zap className="mr-1.5 size-3 text-amber-500" />}
                  {chip}
                </Badge>
              ))}
            </div>

            {/* Mobile actions */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-2 sm:hidden">
              {renderMessageButton(
                "shrink-0 rounded-full bg-cyan-600 text-white shadow-md hover:bg-cyan-700",
              )}
              <Button variant="outline" size="sm" className="shrink-0 rounded-full shadow-sm">
                <Bookmark className="mr-1.5 size-3.5" /> Save
              </Button>
            </div>

            {/* Bio */}
            {displayData.bio && (
              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {displayData.bio}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Metrics strip */}
      <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-5 dark:bg-slate-900/50 sm:px-8">
        <div className="grid grid-cols-2 gap-4 divide-x divide-slate-200/60 dark:divide-slate-800 sm:grid-cols-4">
          {[
            { icon: Globe, label: "Reach", value: "1.2M", sub: "Verified followers" },
            { icon: null, label: "Engagement", value: "4.8%", sub: "Average cross-platform" },
            { icon: null, label: "Rating", value: "4.9/5", sub: "From 24 past deals" },
            { icon: CheckCircle2, label: "Completed", value: "42", sub: "Campaigns on Tierloom" },
          ].map((stat) => (
            <div key={stat.label} className="px-2 first:pl-0 sm:px-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                {stat.icon && <stat.icon className="size-3.5" />}
                {stat.label}
              </div>
              <div className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {stat.value}
              </div>
              <div className="mt-1 text-xs text-slate-400">{stat.sub}</div>
            </div>
          ))}
        </div>
        {isOwner && (
          <p className="mt-4 text-[11px] text-slate-400">
            Reach, engagement and campaign stats are pulled from connected social accounts and completed deals on Tierloom.
          </p>
        )}
      </div>
    </section>
  );
}
