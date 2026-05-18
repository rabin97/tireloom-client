import {
  Activity,
  BarChart3,
  BriefcaseBusiness,
  CheckCircle2,
  ExternalLink,
  FilePlus2,
  Globe2,
  Link as LinkIcon,
  LockKeyhole,
  Mail,
  MapPin,
  PenLine,
  Plus,
  Settings,
  Sparkles,
  Star,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { TiptapRichTextPreview } from "@/components/rich-text/tiptap-rich-text";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { resolveProfileCoverImageUrl } from "@/features/profile/cover-image";
import type {
  ProfileAction,
  ProfileCollaborationItem,
  ProfileLink,
  ProfileMediaItem,
  ProfileStat,
  ProfileTab,
  ProfileViewModel,
} from "@/features/profile-unified/types";
import { profileTypeLabel } from "@/features/profile-unified/view-model";

type UnifiedProfilePageProps = {
  profile: ProfileViewModel;
};

const LINKEDIN_FONT_FAMILY = "-apple-system, system-ui, BlinkMacSystemFont, 'Segoe UI', sans-serif";

function initials(value: string) {
  const parts = value.split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "T";
  const second = parts[1]?.[0] ?? "";

  return `${first}${second}`.toUpperCase();
}

function ActionIcon({ id }: { id: string }) {
  if (id.includes("edit")) return <PenLine className="size-4" />;
  if (id.includes("add")) return <FilePlus2 className="size-4" />;
  if (id.includes("analytics")) return <BarChart3 className="size-4" />;
  if (id.includes("settings")) return <Settings className="size-4" />;
  if (id.includes("message")) return <Mail className="size-4" />;
  if (id.includes("follow")) return <UserPlus className="size-4" />;
  if (id.includes("save")) return <Star className="size-4" />;
  return <Sparkles className="size-4" />;
}

function actionClassName(tone: ProfileAction["tone"]) {
  if (tone === "primary") {
    return "bg-primary text-primary-foreground hover:bg-primary/85";
  }

  if (tone === "secondary") {
    return "border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]";
  }

  return "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.08]";
}

function ProfileActionButton({ action }: { action: ProfileAction }) {
  return (
    <Button
      asChild
      variant={action.tone === "primary" ? "default" : action.tone === "secondary" ? "outline" : "ghost"}
      className={cn("h-9 rounded-md px-3", actionClassName(action.tone))}
    >
      <Link href={action.href}>
        <ActionIcon id={action.id} />
        {action.label}
      </Link>
    </Button>
  );
}

function SectionHeader({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: ProfileAction }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-4">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-950 dark:text-white">{title}</h2>
      </div>
      {action ? <ProfileActionButton action={action} /> : null}
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white/60 px-4 py-6 text-sm text-slate-500 dark:border-white/15 dark:bg-white/[0.03] dark:text-slate-400">
      {label}
    </div>
  );
}

export function ProfileTabs({ tabs }: { tabs: ProfileTab[] }) {
  return (
    <nav className="flex min-w-0 gap-1 overflow-x-auto py-2" aria-label="Profile sections">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={`#${tab.id}`}
          className="shrink-0 rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.07] dark:hover:text-white"
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

export function ProfileHeader({ profile }: { profile: ProfileViewModel }) {
  return (
    <div className="sticky top-14 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-white/10 dark:bg-[#0a1220]/95">
      <div className="mx-auto flex max-w-[1180px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <div className="hidden min-w-0 items-center gap-2 sm:flex">
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200">
            {profileTypeLabel(profile.profileType)}
          </span>
          {profile.mode === "self" ? (
            <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-200">
              Owner view
            </span>
          ) : null}
        </div>
        <ProfileTabs tabs={profile.tabs} />
      </div>
    </div>
  );
}

export function ProfileHero({ profile }: { profile: ProfileViewModel }) {
  const hero = profile.hero;
  const roleLabel = profileTypeLabel(profile.profileType);
  const actions = profile.primaryActions;
  const coverImageUrl = resolveProfileCoverImageUrl(hero.coverImageUrl);

  return (
    <section
      id="top"
      className="scroll-mt-28 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
    >
      <div className="h-40 bg-cover bg-center sm:h-56" style={{ backgroundImage: `url(${coverImageUrl})` }} />
      <div className="px-4 pb-5 sm:px-6">
        <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex size-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-slate-900 text-2xl font-semibold text-white shadow-md dark:border-[#0a1220] sm:size-28">
              {hero.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={hero.avatarUrl} alt={`${hero.displayName} avatar`} className="size-full object-cover" />
              ) : (
                initials(hero.displayName)
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {actions.map((action) => (
              <ProfileActionButton key={action.id} action={action} />
            ))}
          </div>
        </div>

        <div className="mt-4 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 dark:bg-white/[0.08] dark:text-slate-200">
              {roleLabel}
            </p>
            {hero.verified ? (
              <p className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-400/10 dark:text-sky-200">
                <CheckCircle2 className="size-3.5" />
                Verified
              </p>
            ) : null}
            {hero.availabilityLabel ? (
              <p className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-200">
                {hero.availabilityLabel}
              </p>
            ) : null}
          </div>

          <h1 className="mt-3 break-words text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            {hero.displayName}
          </h1>
          <p className="mt-1 break-words text-base font-medium text-slate-700 dark:text-slate-200">
            {hero.tagline || hero.headline}
          </p>
          {hero.description ? (
            <p className="mt-3 max-w-3xl break-words text-sm leading-6 text-slate-600 dark:text-slate-300">
              {hero.description}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500 dark:text-slate-400">
            <span>@{hero.username}</span>
            {hero.location ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-4" />
                {hero.location}
              </span>
            ) : null}
            {hero.websiteUrl ? (
              <Link
                href={hero.websiteUrl}
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                <Globe2 className="size-4" />
                Website
              </Link>
            ) : null}
          </div>

          {hero.trustChips.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {hero.trustChips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                >
                  {chip}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function StatsCards({ stats }: { stats: ProfileStat[] }) {
  if (!stats.length) {
    return null;
  }

  return (
    <section id="stats" className="scroll-mt-28">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.id}
            className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
          >
            <p className="text-xs font-medium uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              {stat.label}
            </p>
            <p className="mt-2 break-words text-2xl font-semibold text-slate-950 dark:text-white">{stat.value}</p>
            {stat.hint ? (
              <p className="mt-1 break-words text-xs text-slate-500 dark:text-slate-400">{stat.hint}</p>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}

export function AboutSection({ profile }: { profile: ProfileViewModel }) {
  return (
    <section
      id="about"
      className="scroll-mt-28 rounded-lg border border-slate-200 bg-white px-4 py-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:px-6"
    >
      <SectionHeader
        title={profile.about.title}
        action={
          profile.permissions.canEditProfile
            ? {
                id: "edit-about",
                label: "Edit",
                href: `/profile-new/${encodeURIComponent(profile.hero.username)}?section=about&from=${encodeURIComponent(`/profile-new/${profile.hero.username}`)}`,
                tone: "ghost",
              }
            : undefined
        }
      />
      {profile.about.body ? (
        <TiptapRichTextPreview
          fallbackHtml={profile.about.body}
          className="discover-post-body break-words text-sm leading-6 text-slate-600 dark:text-slate-300"
        />
      ) : (
        <EmptyState label="No public about details yet." />
      )}
      {profile.about.chips.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {profile.about.chips.map((chip) => (
            <span
              key={chip}
              className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-white/[0.08] dark:text-slate-200"
            >
              {chip}
            </span>
          ))}
        </div>
      ) : null}
      {profile.about.details.length ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {profile.about.details.map((detail) => (
            <div key={detail.id} className="border-t border-slate-200 pt-3 dark:border-white/10">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                {detail.label}
              </p>
              <p className="mt-1 break-words text-sm font-medium text-slate-900 dark:text-white">{detail.value}</p>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function MediaCard({ item }: { item: ProfileMediaItem }) {
  const content = (
    <>
      <div className="aspect-[16/10] overflow-hidden rounded-md bg-slate-100 dark:bg-white/[0.06]">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.title}
            className="size-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-slate-400">
            <Activity className="size-8" />
          </div>
        )}
      </div>
      <div className="mt-3">
        <p className="break-words text-sm font-semibold text-slate-950 dark:text-white">{item.title}</p>
        {item.description ? (
          <p className="mt-1 line-clamp-2 break-words text-sm text-slate-600 dark:text-slate-300">{item.description}</p>
        ) : null}
        {item.meta ? <p className="mt-2 break-words text-xs text-slate-500 dark:text-slate-400">{item.meta}</p> : null}
      </div>
    </>
  );

  if (!item.href) {
    return (
      <article className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        {content}
      </article>
    );
  }

  return (
    <Link
      href={item.href}
      className="group rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/20"
    >
      {content}
    </Link>
  );
}

function CollaborationCard({ item }: { item: ProfileCollaborationItem }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words text-sm font-semibold text-slate-950 dark:text-white">{item.title}</p>
          {item.meta ? (
            <p className="mt-1 break-words text-xs font-medium text-slate-500 dark:text-slate-400">{item.meta}</p>
          ) : null}
        </div>
        <BriefcaseBusiness className="mt-0.5 size-4 shrink-0 text-slate-400" />
      </div>
      {item.description ? (
        <p className="mt-3 break-words text-sm leading-6 text-slate-600 dark:text-slate-300">{item.description}</p>
      ) : null}
      {item.tags.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600 dark:bg-white/[0.08] dark:text-slate-300"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}
    </article>
  );
}

export function FeaturedContent({ profile }: { profile: ProfileViewModel }) {
  const hasFeatured = profile.featured.length > 0;
  const fallbackItems = profile.collaborations.slice(0, 4);

  return (
    <section id="featured" className="scroll-mt-28">
      <SectionHeader
        eyebrow="Proof"
        title="Featured"
        action={
          profile.permissions.canManageSections
            ? {
                id: "add-featured",
                label: "Add",
                href: `/profile-new/${encodeURIComponent(profile.hero.username)}?section=featured&from=${encodeURIComponent(`/profile-new/${profile.hero.username}`)}`,
                tone: "secondary",
              }
            : undefined
        }
      />
      {hasFeatured ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {profile.featured.map((item) => (
            <MediaCard key={item.id} item={item} />
          ))}
        </div>
      ) : fallbackItems.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {fallbackItems.map((item) => (
            <CollaborationCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <EmptyState label="No public featured items yet." />
      )}
    </section>
  );
}

export function BrandSection({ profile }: { profile: ProfileViewModel }) {
  if (!profile.brand) {
    return null;
  }

  return (
    <section className="scroll-mt-28">
      <SectionHeader
        eyebrow="Brand"
        title="Campaign Fit"
        action={
          profile.permissions.canManageSections
            ? {
                id: "edit-brand-fit",
                label: "Edit",
                href: `/profile-new/${encodeURIComponent(profile.hero.username)}?section=brand&from=${encodeURIComponent(`/profile-new/${profile.hero.username}`)}`,
                tone: "ghost",
              }
            : undefined
        }
      />
      {profile.brand.campaignPreferences.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {profile.brand.campaignPreferences.map((stat) => (
            <div
              key={stat.id}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                {stat.label}
              </p>
              <p className="mt-2 break-words text-sm font-medium text-slate-900 dark:text-white">{stat.value}</p>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState label="No public campaign preferences yet." />
      )}
      {profile.brand.campaigns.length ? (
        <div className="mt-5 grid gap-3">
          {profile.brand.campaigns.map((item) => (
            <CollaborationCard key={item.id} item={item} />
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function AgencySection({ profile }: { profile: ProfileViewModel }) {
  if (!profile.agency) {
    return null;
  }

  return (
    <section className="scroll-mt-28">
      <SectionHeader
        eyebrow="Agency"
        title="Services"
        action={
          profile.permissions.canManageSections
            ? {
                id: "edit-agency-services",
                label: "Edit",
                href: `/profile-new/${encodeURIComponent(profile.hero.username)}?section=agency&from=${encodeURIComponent(`/profile-new/${profile.hero.username}`)}`,
                tone: "ghost",
              }
            : undefined
        }
      />
      {profile.agency.services.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {profile.agency.services.map((item) => (
            <CollaborationCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <EmptyState label="No public services yet." />
      )}
      {profile.agency.clients.length ? (
        <div className="mt-5">
          <SectionHeader title="Clients" />
          <div className="grid gap-3">
            {profile.agency.clients.map((item) => (
              <CollaborationCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function ActivityFeed({ profile }: { profile: ProfileViewModel }) {
  return (
    <section id="activity" className="scroll-mt-28">
      <SectionHeader
        eyebrow="Activity"
        title="Recent Activity"
        action={
          profile.permissions.canManageSections
            ? {
                id: "add-activity",
                label: "Post",
                href: "/discover",
                tone: "secondary",
              }
            : undefined
        }
      />
      {profile.activity.length ? (
        <div className="space-y-3">
          {profile.activity.map((item) => (
            <article
              key={item.id}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
            >
              <p className="break-words text-sm font-semibold text-slate-950 dark:text-white">{item.title}</p>
              {item.body ? (
                <p className="mt-2 break-words text-sm leading-6 text-slate-600 dark:text-slate-300">{item.body}</p>
              ) : null}
              {item.meta ? <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{item.meta}</p> : null}
            </article>
          ))}
        </div>
      ) : (
        <EmptyState label="No public activity yet." />
      )}
    </section>
  );
}

export function ExperienceSection({ profile }: { profile: ProfileViewModel }) {
  if (!profile.experience.length && !profile.credentials.length) {
    return null;
  }

  return (
    <section
      id="experience"
      className="scroll-mt-28 rounded-[14px] border border-[#d6d9dc] bg-white px-5 py-5 shadow-none dark:border-white/10 dark:bg-white/[0.04] sm:px-6 sm:py-6"
      style={{ fontFamily: LINKEDIN_FONT_FAMILY }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-[20px] font-semibold leading-7 tracking-[0] text-[#191919] dark:text-white">
            Career arc
          </h2>
          <p className="mt-1 max-w-3xl break-words text-[14px] leading-5 tracking-[0] text-[#666666] dark:text-slate-300">
            Past roles, brand partnerships, and the relationships that shaped how I work today.
          </p>
        </div>
        {profile.permissions.canManageSections ? (
          <ProfileActionButton
            action={{
              id: "add-experience",
              label: "Add",
              href: `/profile-new/${encodeURIComponent(profile.hero.username)}?section=experience&from=${encodeURIComponent(`/profile-new/${profile.hero.username}`)}`,
              tone: "secondary",
            }}
          />
        ) : null}
      </div>

      {profile.experience.length ? (
        <ol className="relative mt-6 space-y-8 pl-9 before:absolute before:bottom-0 before:left-[10px] before:top-0 before:w-[3px] before:rounded-full before:bg-[#e6e8eb] dark:before:bg-white/10">
          {profile.experience.map((item) => (
            <li key={item.id} className="relative min-h-24">
              <span className="absolute -left-[35px] top-1 flex size-[28px] items-center justify-center rounded-full bg-white dark:bg-[#101827]">
                <span className="size-[22px] rounded-full border-[3px] border-[#0a86a8] bg-white dark:bg-[#101827]" />
              </span>
              {item.period ? (
                <p className="break-words text-[14px] font-semibold uppercase leading-5 tracking-[0.16em] text-[#666666] dark:text-slate-400">
                  {item.period}
                </p>
              ) : null}
              <h3 className="mt-2 break-words text-[14px] font-semibold leading-5 tracking-[0] text-[#191919] dark:text-white">
                {item.title}
              </h3>
              {item.organization ? (
                <p className="mt-1 break-words text-[14px] leading-5 tracking-[0] text-[#666666] dark:text-slate-300">
                  {item.organization}
                </p>
              ) : null}
              {item.location ? (
                <p className="mt-1 break-words text-[14px] leading-5 tracking-[0] text-[#666666] dark:text-slate-300">
                  {item.location}
                </p>
              ) : null}
              {item.description ? (
                <p className="mt-3 break-words text-[14px] leading-6 tracking-[0] text-[#666666] dark:text-slate-300">
                  {item.description}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      ) : null}

      {profile.credentials.length ? (
        <div className="mt-6 border-t border-[#e0e0e0] pt-5 dark:border-white/10">
          <h3 className="text-[20px] font-semibold leading-7 tracking-[0] text-[#191919] dark:text-white">
            Credentials
          </h3>
          <div className="mt-3 space-y-3">
            {profile.credentials.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-words text-[14px] font-semibold leading-5 tracking-[0] text-[#191919] dark:text-white">
                    {item.title}
                  </p>
                  <p className="mt-1 break-words text-[14px] leading-5 tracking-[0] text-[#666666] dark:text-slate-300">
                    {[item.issuer, item.period].filter(Boolean).join(" · ")}
                  </p>
                </div>
                {item.href ? (
                  <Link
                    href={item.href}
                    className="shrink-0 text-[#666666] transition hover:text-primary dark:text-slate-400"
                  >
                    <ExternalLink className="size-4" />
                  </Link>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function SocialLinks({ links }: { links: ProfileLink[] }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
      <SectionHeader title="Links" />
      {links.length ? (
        <div className="space-y-2">
          {links.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              className="flex min-w-0 items-center justify-between gap-3 rounded-md px-2 py-2 text-sm text-slate-700 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/[0.06]"
            >
              <span className="inline-flex min-w-0 items-center gap-2">
                <LinkIcon className="size-4 shrink-0 text-slate-400" />
                <span className="truncate">{link.label}</span>
              </span>
              {link.meta ? (
                <span className="hidden shrink-0 text-xs text-slate-500 dark:text-slate-400 sm:inline">
                  {link.meta}
                </span>
              ) : (
                <ExternalLink className="size-4 shrink-0 text-slate-400" />
              )}
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState label="No public links yet." />
      )}
    </section>
  );
}

function OwnerWorkspacePanel({ profile }: { profile: ProfileViewModel }) {
  if (profile.mode !== "self") {
    return null;
  }

  return (
    <section className="rounded-lg border border-amber-200 bg-amber-50 p-4 shadow-sm dark:border-amber-300/20 dark:bg-amber-300/10">
      <div className="flex items-center gap-2">
        <LockKeyhole className="size-4 text-amber-700 dark:text-amber-200" />
        <h2 className="text-sm font-semibold text-amber-950 dark:text-amber-100">Owner workspace</h2>
      </div>
      {profile.onboardingPrompts.length ? (
        <div className="mt-4 space-y-2">
          {profile.onboardingPrompts.slice(0, 4).map((prompt) => (
            <Link
              key={prompt}
              href={`/profile-new/${encodeURIComponent(profile.hero.username)}?from=${encodeURIComponent(`/profile-new/${profile.hero.username}`)}`}
              className="flex items-center gap-2 rounded-md bg-white/70 px-3 py-2 text-sm font-medium text-amber-950 transition hover:bg-white dark:bg-white/[0.06] dark:text-amber-50 dark:hover:bg-white/[0.1]"
            >
              <Plus className="size-4 shrink-0" />
              <span className="break-words">{prompt}</span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm text-amber-900 dark:text-amber-100">Profile workspace is ready.</p>
      )}
      <div className="mt-4 grid gap-2">
        {profile.ownerActions.slice(2).map((action) => (
          <ProfileActionButton key={action.id} action={action} />
        ))}
      </div>
    </section>
  );
}

export function UnifiedProfilePage({ profile }: UnifiedProfilePageProps) {
  return (
    <div className="app-shell min-h-screen pb-16 text-slate-950 dark:text-white">
      <ProfileHeader profile={profile} />
      <main className="relative mx-auto max-w-[1180px] px-4 py-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-5">
            <ProfileHero profile={profile} />
            <StatsCards stats={profile.stats} />
            <AboutSection profile={profile} />
            <FeaturedContent profile={profile} />
            <BrandSection profile={profile} />
            <AgencySection profile={profile} />
            <ActivityFeed profile={profile} />
            <ExperienceSection profile={profile} />
          </div>

          <aside className="min-w-0 space-y-5 lg:sticky lg:top-32 lg:self-start">
            <OwnerWorkspacePanel profile={profile} />
            <SocialLinks links={profile.links} />
          </aside>
        </div>
      </main>
    </div>
  );
}

export function ProfilePageSkeleton() {
  return (
    <div className="app-shell min-h-screen pb-16">
      <div className="border-b border-slate-200 bg-white/95 dark:border-white/10 dark:bg-[#0a1220]/95">
        <div className="mx-auto flex max-w-[1180px] gap-2 px-4 py-3 sm:px-6 lg:px-8">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-8 w-20 animate-pulse rounded-md bg-slate-200 dark:bg-white/[0.08]" />
          ))}
        </div>
      </div>
      <main className="mx-auto max-w-[1180px] px-4 py-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-5">
            <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
              <div className="h-48 animate-pulse bg-slate-200 dark:bg-white/[0.08]" />
              <div className="px-5 pb-5">
                <div className="-mt-12 size-24 animate-pulse rounded-full border-4 border-white bg-slate-300 dark:border-[#0a1220] dark:bg-white/[0.12]" />
                <div className="mt-5 h-8 w-64 animate-pulse rounded-md bg-slate-200 dark:bg-white/[0.08]" />
                <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded-md bg-slate-200 dark:bg-white/[0.08]" />
                <div className="mt-2 h-4 w-full max-w-md animate-pulse rounded-md bg-slate-200 dark:bg-white/[0.08]" />
              </div>
            </section>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-28 animate-pulse rounded-lg border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.04]"
                />
              ))}
            </div>
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-48 animate-pulse rounded-lg border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.04]"
              />
            ))}
          </div>
          <aside className="space-y-5">
            <div className="h-40 animate-pulse rounded-lg border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.04]" />
            <div className="h-56 animate-pulse rounded-lg border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.04]" />
          </aside>
        </div>
      </main>
    </div>
  );
}

export function ProfileStatePage({
  title,
  description,
  actionHref = "/discover",
  actionLabel = "Back to Discover",
  children,
}: {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
  children?: ReactNode;
}) {
  return (
    <div className="app-shell flex min-h-screen items-center justify-center px-4 py-16 text-slate-950 dark:text-white">
      <section className="w-full max-w-xl rounded-lg border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
        <div className="mx-auto flex size-11 items-center justify-center rounded-md bg-slate-100 text-slate-600 dark:bg-white/[0.08] dark:text-slate-200">
          <LockKeyhole className="size-5" />
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>
        {children ? (
          <div className="mt-6 flex justify-center">{children}</div>
        ) : (
          <Button asChild className="mt-6 rounded-md bg-primary px-4 text-primary-foreground hover:bg-primary/85">
            <Link href={actionHref}>{actionLabel}</Link>
          </Button>
        )}
      </section>
    </div>
  );
}
