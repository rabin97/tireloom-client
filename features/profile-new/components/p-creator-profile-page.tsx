"use client";

import {
  Briefcase,
  Download,
  MessageSquare,
  Send,
  Star,
  Trophy,
  Wrench,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { ApiError, fetchCurrentUser, updateCurrentUser } from "@/features/auth/api";
import type { CurrentUser } from "@/features/auth/types";
import { creatorProfileApi } from "@/features/profile-new/api";
import type { CreatorProfileFull } from "@/features/profile-new/api/creator-profile.api";
import {
  mapCreatorProfileToProfileNewData,
  toCreatorCareerPayload,
  toCreatorCertificationPayload,
  toCreatorContextPayload,
  toCreatorEducationPayload,
  toCreatorHeroPayload,
  toCreatorPortfolioPayload,
  toWorkHighlightPayload,
} from "@/features/profile-new/data-mappers";
import { syncById } from "@/features/profile-new/sync";
import type {
  CareerEntry,
  CredentialEntry,
  PortfolioEntry,
  ProfileNewData,
  ProofItem,
} from "@/features/profile-new/types";
import {
  WORK_HIGHLIGHT_COVER_IMAGE_MAX_BYTES,
  WORK_HIGHLIGHT_COVER_IMAGE_MAX_MB,
  WORK_HIGHLIGHT_COVER_IMAGE_TYPES,
} from "@/features/profile-new/upload-constraints";
import { getUnifiedProfile } from "@/features/profile-unified/api";
import type { ProfileApiResponse, ProfileUser } from "@/features/profile-unified/types";
import { buildInboxRecipientHref } from "@/features/profile/profile-routing";
import { UserApi } from "@/redux/features/auth/authApi";
import {
  useFollowUserMutation,
  useUnfollowUserMutation,
} from "@/redux/features/social/socialApi";
import { useAppDispatch } from "@/redux/hooks";
import { SessionPayload } from "@/lib/session-verify";

import { ActivitySection } from "./activity-section";
import { AudienceIntelligence } from "./audience-intelligence";
import { CareerArc } from "./career-arc";
import { ContextRail } from "./context-rail";
import { EducationCertifications } from "./education-certifications";
import { FeaturedProofRack } from "./featured-proof-rack";
import { HeroIdentityCanvas } from "./hero-identity-canvas";
import { PortfolioGallery } from "./portfolio-gallery";
import { ProfileEditModal } from "./profile-edit-modal";

// ─── Hire Card ────────────────────────────────────────────────────────────────

type HireCardProps = {
  firstName: string;
  rateMin: string;
  rateMax: string;
  currency: string;
  availability: ProfileNewData["hero"]["availability"];
  availabilityNote: string;
  messageHref: string;
  offerHref: string;
};

function HireCard({
  firstName,
  rateMin,
  rateMax,
  currency,
  availability,
  availabilityNote,
  messageHref,
  offerHref,
}: HireCardProps) {
  const isAvailable = availability === "open";
  const currencySymbol = currency === "INR" ? "₹" : currency === "USD" ? "$" : currency;

  const rateLabel =
    rateMin && rateMax
      ? `${currencySymbol}${rateMin} – ${currencySymbol}${rateMax}`
      : rateMin
        ? `From ${currencySymbol}${rateMin}`
        : "Rate on request";

  const eyebrow = isAvailable
    ? "Available for work"
    : availability === "selective"
      ? "Selective availability"
      : "Currently unavailable";

  return (
    <div
      className="relative overflow-hidden rounded-2xl p-5 text-white shadow-lg"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.523 0.128 223), oklch(0.46 0.13 223) 60%, oklch(0.4 0.13 230))",
      }}
    >
      {/* decorative circle */}
      <div className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full bg-white/[0.07]" />

      <p className="text-sm font-bold uppercase tracking-widest opacity-75">{eyebrow}</p>
      <h3 className="font-heading mt-1.5 text-xl font-semibold leading-tight">
        Hire {firstName}
      </h3>
      {availabilityNote && (
        <p className="mt-1 text-sm opacity-90">
          <strong className="font-bold">{availabilityNote}</strong>
        </p>
      )}

      <div className="relative z-10 mt-4 space-y-0 divide-y divide-white/15">
        <div className="flex items-center justify-between py-2.5 text-sm">
          <span className="opacity-75">Rate range</span>
          <span className="font-bold tabular-nums">{rateLabel}</span>
        </div>
        <div className="flex items-center justify-between py-2.5 text-sm">
          <span className="opacity-75">Earliest start</span>
          <span className="font-bold">This week</span>
        </div>
        <div className="flex items-center justify-between py-2.5 text-sm">
          <span className="opacity-75">Booked through</span>
          <span className="font-bold">3 weeks</span>
        </div>
      </div>

      <div className="relative z-10 mt-4 flex flex-col gap-2.5">
        <Link
          href={offerHref}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-white font-bold text-[oklch(0.4_0.13_230)] transition hover:bg-slate-100"
        >
          <Send className="size-4" />
          Send an offer
        </Link>
        <Link
          href={messageHref}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/45 font-semibold text-white transition hover:bg-white/10"
        >
          <MessageSquare className="size-4" />
          Message first
        </Link>
      </div>
    </div>
  );
}

// ─── Collaborations Wall ───────────────────────────────────────────────────────

const BRAND_STYLES = ["serif", "bold", "mono", "caps"] as const;
type BrandStyle = (typeof BRAND_STYLES)[number];

const brandStyleClasses: Record<BrandStyle, string> = {
  serif: "font-serif italic text-[20px] font-medium",
  bold: "font-sans text-[20px] font-semibold tracking-tight",
  mono: "font-mono text-sm tracking-wide uppercase",
  caps: "font-sans text-sm font-bold uppercase tracking-widest",
};

type CollaborationsWallProps = {
  brands: string[];
};

function CollaborationsWall({ brands }: CollaborationsWallProps) {
  if (brands.length === 0) return null;

  return (
    <section className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
      <div className="mb-4">
        <h2 className="profile-section-title font-heading text-2xl font-semibold text-slate-900 dark:text-white">
          Past collaborations
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {brands.length}+ brands trusted with creator work.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
        {brands.map((brand, i) => {
          const style = BRAND_STYLES[i % BRAND_STYLES.length];
          return (
            <div
              key={brand}
              className={`flex h-16 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-800 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 ${brandStyleClasses[style]}`}
            >
              {brand}
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ─── Toolkit Sidebar Card ──────────────────────────────────────────────────────

type ToolkitCardProps = {
  niches: string[];
  formats: string[];
};

function QuickFitSidebarCard({ niches, formats }: ToolkitCardProps) {
  if (niches.length === 0 && formats.length === 0) return null;

  return (
    <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600 dark:bg-cyan-950/40 dark:text-cyan-400">
          <Zap className="size-3.5" />
        </span>
        <h3 className="font-heading text-[20px] font-semibold text-slate-900 dark:text-white">
          Quick fit
        </h3>
      </div>
      {niches.length > 0 && (
        <div className="mb-3">
          <p className="mb-1.5 text-sm font-bold uppercase tracking-wider text-slate-400">
            Niches
          </p>
          <div className="flex flex-wrap gap-1.5">
            {niches.map((n, i) => (
              <span
                key={n}
                className={`rounded-full border px-2.5 py-1 text-sm font-medium ${
                  i < 3
                    ? "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-300"
                    : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {n}
              </span>
            ))}
          </div>
        </div>
      )}
      {formats.length > 0 && (
        <div>
          <p className="mb-1.5 text-sm font-bold uppercase tracking-wider text-slate-400">
            Formats
          </p>
          <div className="flex flex-wrap gap-1.5">
            {formats.map((f) => (
              <span
                key={f}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {f}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Media Kit Sidebar Card ────────────────────────────────────────────────────

function MediaKitCard() {
  return (
    <div className="rounded-2xl border border-violet-100/80 bg-gradient-to-br from-violet-50/60 to-cyan-50/60 p-5 dark:border-violet-900/30 dark:from-violet-950/20 dark:to-cyan-950/20">
      <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 text-white shadow">
        <Download className="size-5" />
      </div>
      <h4 className="font-heading text-[20px] font-semibold text-slate-900 dark:text-white">
        Creator media kit
      </h4>
      <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        Platform-by-platform breakdown — stats, rates, audience, and case studies in one PDF.
      </p>
      <button
        disabled
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-400 opacity-60 dark:border-slate-700 dark:bg-slate-800"
        title="Coming soon"
      >
        <Download className="size-3.5" />
        Download media kit
      </button>
    </div>
  );
}

// ─── Services & Rates Section ──────────────────────────────────────────────────

const SVC_ICON_BG = [
  "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-400",
  "bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-400",
  "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400",
  "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
];

type ServiceItem = {
  icon: React.ReactNode;
  name: string;
  duration: string;
  price: string;
  features: string[];
};

const demoCreatorServices: ServiceItem[] = [
  {
    icon: <Briefcase className="size-4" />,
    name: "Campaign concept sprint",
    duration: "3-5 days",
    price: "₹45,000",
    features: ["Creative direction", "Shot list + caption angles", "Usage notes included"],
  },
  {
    icon: <Zap className="size-4" />,
    name: "Reels production bundle",
    duration: "2 weeks",
    price: "₹85,000",
    features: ["3 short-form videos", "Raw clips handoff", "One revision round"],
  },
  {
    icon: <Star className="size-4" />,
    name: "Launch day takeover",
    duration: "1 day live + prep",
    price: "₹1.2L",
    features: ["Stories + live coverage", "Audience Q&A prompts", "Performance recap"],
  },
  {
    icon: <Wrench className="size-4" />,
    name: "UGC asset pack",
    duration: "7 days",
    price: "₹38,000",
    features: ["5 product-led assets", "Hook variants", "Paid usage add-on ready"],
  },
];

type ServicesRatesSectionProps = {
  services: ServiceItem[];
  isOwner: boolean;
};

function ServicesRatesSection({ services, isOwner }: ServicesRatesSectionProps) {
  if (services.length === 0 && !isOwner) return null;

  return (
    <section className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="profile-section-title font-heading text-2xl font-semibold text-slate-900 dark:text-white">
            Services &amp; rates
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Starting prices for the most-requested packages. Custom scopes welcome.
          </p>
        </div>
        <button className="flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <MessageSquare className="size-3.5" /> Discuss scope
        </button>
      </div>

      {services.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center dark:border-slate-700 dark:bg-slate-800/30">
          <Briefcase className="mx-auto mb-2 size-7 text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-medium text-slate-500">No service packages yet</p>
          <p className="mt-1 text-sm text-slate-400">Add the services you offer and starting rates.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {services.map((svc, i) => (
            <div
              key={svc.name}
              className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 transition hover:-translate-y-px hover:border-cyan-200/70 dark:border-slate-700 dark:bg-slate-800/60"
            >
              <div
                className={`flex size-9 items-center justify-center rounded-[10px] ${SVC_ICON_BG[i % SVC_ICON_BG.length]}`}
              >
                {svc.icon}
              </div>
              <div className="font-heading text-[20px] font-semibold text-slate-900 dark:text-white">
                {svc.name}
              </div>
              <div className="text-sm text-slate-500">{svc.duration}</div>
              <div className="font-heading text-[20px] font-semibold text-slate-900 dark:text-white">
                {svc.price}
                <span className="ml-1.5 text-sm font-medium text-slate-400">starting</span>
              </div>
              <ul className="mt-1 flex flex-col gap-1">
                {svc.features.map((f) => (
                  <li key={f} className="flex gap-1.5 text-sm text-slate-500">
                    <span className="mt-px font-bold text-emerald-500">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// ─── Testimonials (What partners say) ─────────────────────────────────────────

type TestimonialItem = {
  stars: number;
  quote: string;
  name: string;
  role: string;
  initials: string;
};

const demoCreatorTestimonials: TestimonialItem[] = [
  {
    stars: 5,
    quote:
      "Clear strategy, fast delivery, and the final assets felt native to the audience from day one.",
    name: "Rhea Kapoor",
    role: "Brand Lead, GlowHaus",
    initials: "RK",
  },
  {
    stars: 5,
    quote:
      "The creator read the brief deeply and still brought a sharper angle than we had planned.",
    name: "Arjun Mehta",
    role: "Founder, Trail Pantry",
    initials: "AM",
  },
];

const demoPortfolioItems: PortfolioEntry[] = [
  {
    id: "demo-portfolio-reel",
    type: "video",
    title: "Skincare routine on a budget",
    platform: "Instagram",
    date: "Apr 2026",
    url: "",
    brand: "GlowHaus",
    thumbnailUrl: "/discover/ugc-reel.svg",
    likesCount: "2.1M",
    commentsCount: "",
  },
  {
    id: "demo-portfolio-tech-haul",
    type: "post",
    title: "Tech haul · December",
    platform: "Instagram",
    date: "Dec 2025",
    url: "",
    brand: "Nova Kit",
    thumbnailUrl: "/discover/design-board.svg",
    likesCount: "1.8M",
    commentsCount: "",
  },
  {
    id: "demo-portfolio-walk",
    type: "video",
    title: "Walk with me · Bandra",
    platform: "Reels",
    date: "Nov 2025",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/product-demo.svg",
    likesCount: "1.6M",
    commentsCount: "",
  },
  {
    id: "demo-portfolio-breakfast",
    type: "video",
    title: "Sunday breakfast in 30s",
    platform: "Instagram",
    date: "Oct 2025",
    url: "",
    brand: "Trail Pantry",
    thumbnailUrl: "/discover/ugc-reel.svg",
    likesCount: "1.2M",
    commentsCount: "",
  },
  {
    id: "demo-portfolio-tokyo",
    type: "carousel",
    title: "10 days in Tokyo",
    platform: "Series",
    date: "Sep 2025",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/design-board.svg",
    likesCount: "",
    commentsCount: "Featured",
  },
  {
    id: "demo-portfolio-pixel",
    type: "post",
    title: "Why I switched to Pixel",
    platform: "YouTube Shorts",
    date: "Aug 2025",
    url: "",
    brand: "Pixel",
    thumbnailUrl: "/discover/product-demo.svg",
    likesCount: "920K",
    commentsCount: "",
  },
];

const demoCareerEntries: CareerEntry[] = [
  {
    id: "demo-career-creative-lead",
    title: "Creator Partner",
    organization: "GlowHaus",
    dateRange: "2025 - Present",
    location: "Mumbai / Remote",
    description:
      "Built always-on skincare storytelling formats across launch reels, education carousels, and UGC testing sprints.",
    isVerified: true,
  },
  {
    id: "demo-career-ambassador",
    title: "Brand Ambassador",
    organization: "Trail Pantry",
    dateRange: "2024 - 2025",
    location: "Bengaluru",
    description:
      "Led creator-first product narratives for outdoor food drops, including launch coverage and paid social asset packs.",
    isVerified: true,
  },
  {
    id: "demo-career-strategist",
    title: "Content Strategist",
    organization: "Freelance Studio",
    dateRange: "2022 - 2024",
    location: "Remote",
    description:
      "Developed repeatable short-form systems for lifestyle, beauty, and wellness brands moving from organic to paid channels.",
    isVerified: false,
  },
];

const demoCredentialEntries: CredentialEntry[] = [
  {
    id: "demo-credential-strategy",
    type: "certification",
    title: "Advanced Creator Strategy",
    institution: "Tierloom Academy",
    date: "Issued Jan 2026",
    credentialUrl: "",
  },
  {
    id: "demo-credential-marketing",
    type: "education",
    title: "B.A. Media & Communication",
    institution: "Christ University",
    date: "Class of 2021",
    credentialUrl: "",
  },
  {
    id: "demo-credential-analytics",
    type: "certification",
    title: "Social Analytics for Brand Growth",
    institution: "Meta Blueprint",
    date: "Issued Sep 2025",
    credentialUrl: "",
  },
];

type TestimonialsSectionProps = {
  testimonials: TestimonialItem[];
  isOwner: boolean;
};

function TestimonialsSection({ testimonials, isOwner }: TestimonialsSectionProps) {
  if (testimonials.length === 0 && !isOwner) return null;

  return (
    <section className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="profile-section-title font-heading text-2xl font-semibold text-slate-900 dark:text-white">
            What partners say
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Verified reviews from completed deals on Tierloom.
          </p>
        </div>
        {testimonials.length > 0 && (
          <button className="flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            All reviews
          </button>
        )}
      </div>

      {testimonials.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center dark:border-slate-700 dark:bg-slate-800/30">
          <Star className="mx-auto mb-2 size-7 text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-medium text-slate-500">No reviews yet</p>
          <p className="mt-1 text-sm text-slate-400">
            Reviews appear here after completed brand deals.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="flex flex-col gap-2.5 rounded-xl border border-slate-200 p-4 dark:border-slate-700"
            >
              <div className="flex gap-0.5 text-amber-400">
                {Array.from({ length: t.stars }).map((_, j) => (
                  <Star key={j} className="size-3.5 fill-current" />
                ))}
              </div>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-orange-400 text-sm font-bold text-slate-900">
                  {t.initials}
                </span>
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t.name}
                  </div>
                  <div className="text-sm text-slate-500">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// ─── Toolkit Sidebar Card ─────────────────────────────────────────────────────

const TOOLKIT_COLORS = [
  "#7c3aed", "#06b6d4", "#f43f5e", "#0ea5e9",
  "#a855f7", "#10b981", "#f59e0b", "#ec4899", "#fb923c", "#22d3ee",
];

type ToolkitSidebarCardProps = {
  skills: { name: string; count: number }[];
};

function ToolkitSidebarCard({ skills }: ToolkitSidebarCardProps) {
  if (skills.length === 0) return null;

  return (
    <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600 dark:bg-cyan-950/40 dark:text-cyan-400">
          <Wrench className="size-3.5" />
        </span>
        <h3 className="font-heading text-[20px] font-semibold text-slate-900 dark:text-white">
          Toolkit
        </h3>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {skills.map((skill, i) => (
          <span
            key={skill.name}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-sm font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <span
              className="size-2 shrink-0 rounded-[2px]"
              style={{ background: TOOLKIT_COLORS[i % TOOLKIT_COLORS.length] }}
            />
            {skill.name}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Achievements Sidebar Card ─────────────────────────────────────────────────

type AchievementItem = {
  title: string;
  description: string;
};

type AchievementsSidebarCardProps = {
  achievements: AchievementItem[];
  isOwner: boolean;
};

function AchievementsSidebarCard({ achievements, isOwner }: AchievementsSidebarCardProps) {
  if (achievements.length === 0 && !isOwner) return null;

  return (
    <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
          <Trophy className="size-3.5" />
        </span>
        <h3 className="font-heading text-[20px] font-semibold text-slate-900 dark:text-white">
          Achievements
        </h3>
      </div>

      {achievements.length === 0 ? (
        <p className="text-sm text-slate-400 dark:text-slate-500">
          Earned achievements will appear here.
        </p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {achievements.map((a, i) => (
            <div key={i} className="flex gap-2.5">
              <div className="flex size-[30px] shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-yellow-300 to-amber-400 text-amber-900">
                <Trophy className="size-3.5" />
              </div>
              <div>
                <div className="text-[20px] font-semibold leading-snug text-slate-900 dark:text-white">
                  {a.title}
                </div>
                <div className="mt-0.5 text-sm text-slate-500">{a.description}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Gateway state + helpers ───────────────────────────────────────────────────

type GatewayState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      data: ProfileNewData;
      profileUser: CurrentUser;
      errorMessage: string | null;
      isSaving: boolean;
    };

type PCreatorProfilePageProps = {
  session: SessionPayload;
  user: CurrentUser;
  username?: string;
  viewOnly?: boolean;
  viewedProfile?: ProfileApiResponse;
};

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return "We could not save your profile changes right now.";
}

function normalizeFullName(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function splitFullName(value: string) {
  const parts = normalizeFullName(value).split(" ").filter(Boolean);
  return {
    firstName: parts.slice(0, -1).join(" "),
    lastName: parts.at(-1) ?? "",
  };
}

function createReadonlyCurrentUser(profileUser: ProfileUser): CurrentUser {
  return {
    id: profileUser.id,
    email: "",
    username: profileUser.username,
    firstName: profileUser.firstName,
    lastName: profileUser.lastName,
    avatarUrl: profileUser.avatarUrl,
    coverImageUrl: profileUser.coverImageUrl ?? null,
    systemRole: profileUser.systemRole,
    creatorProfile: null,
    brandProfile: null,
    agencyProfile: null,
    ownedWorkspaces: [],
  };
}

function mapTrackedCreatorProfile(response: ProfileApiResponse) {
  if (response.profileType !== "CREATOR" || !response.profile) {
    throw new Error("This creator profile is not available publicly yet.");
  }

  const profileUser = createReadonlyCurrentUser(response.user);
  const profile = {
    ...(response.profile as unknown as CreatorProfileFull),
    avatarUrl: response.user.avatarUrl,
  };

  return {
    data: mapCreatorProfileToProfileNewData(profile, profileUser),
    profileUser,
    isFollowing: response.viewerContext.isFollowing,
  };
}

/** Extract unique non-empty client names from proof items + career orgs */
function deriveCollaborationBrands(data: ProfileNewData): string[] {
  const brands = new Set<string>();

  for (const item of data.proofItems) {
    const client = item.client?.trim();
    if (client) brands.add(client);
  }

  for (const entry of data.careerEntries) {
    const org = entry.organization?.trim();
    if (org) brands.add(org);
  }

  return Array.from(brands);
}

// ─── Main component ────────────────────────────────────────────────────────────

export function PCreatorProfilePage({
  session,
  user,
  username,
  viewOnly = false,
  viewedProfile,
}: PCreatorProfilePageProps) {
  const [state, setState] = useState<GatewayState>({ status: "loading" });
  const [isProfileFollowing, setIsProfileFollowing] = useState(false);
  const [isProfileFollowPending, setIsProfileFollowPending] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const dispatch = useAppDispatch();
  const [followUser] = useFollowUserMutation();
  const [unfollowUser] = useUnfollowUserMutation();
  const accessToken = session.accessToken ?? "";

  const loadProfile = useCallback(async () => {
    if (viewOnly && username) {
      return mapTrackedCreatorProfile(
        viewedProfile ?? (await getUnifiedProfile(accessToken, username)),
      );
    }

    const [profile, freshUser] = await Promise.all([
      creatorProfileApi.getCreatorProfile(accessToken),
      fetchCurrentUser(accessToken),
    ]);
    const profileUser = freshUser.username ? freshUser : user;

    return {
      data: mapCreatorProfileToProfileNewData(profile, profileUser),
      profileUser,
      isFollowing: false,
    };
  }, [accessToken, user, username, viewOnly, viewedProfile]);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const { data, profileUser, isFollowing } = await loadProfile();
        if (active) {
          setIsProfileFollowing(isFollowing);
          setState({ status: "ready", data, profileUser, errorMessage: null, isSaving: false });
        }
      } catch (error) {
        if (active) {
          setState({ status: "error", message: getErrorMessage(error) });
        }
      }
    }

    void bootstrap();
    return () => { active = false; };
  }, [loadProfile]);

  async function commit(change: () => Promise<void>) {
    if (viewOnly || state.status !== "ready" || state.isSaving) return;

    setState((cur) => cur.status === "ready" ? { ...cur, isSaving: true, errorMessage: null } : cur);

    try {
      await change();
      const { data, profileUser, isFollowing } = await loadProfile();
      setIsProfileFollowing(isFollowing);
      setState({ status: "ready", data, profileUser, errorMessage: null, isSaving: false });
      dispatch(UserApi.util.invalidateTags(["CurrentUser"]));
    } catch (error) {
      setState((cur) =>
        cur.status === "ready" ? { ...cur, isSaving: false, errorMessage: getErrorMessage(error) } : cur,
      );
    }
  }

  function handleHeroSave(nextHero: ProfileNewData["hero"]) {
    if (state.status !== "ready") return;
    const previousFullName = state.data.hero.fullName;
    void commit(async () => {
      if (normalizeFullName(nextHero.fullName) !== normalizeFullName(previousFullName)) {
        await updateCurrentUser(accessToken, splitFullName(nextHero.fullName));
      }
      await creatorProfileApi.updateCreatorHero(accessToken, toCreatorHeroPayload(nextHero));
    });
  }

  async function handleProfileFollowToggle() {
    if (state.status !== "ready" || isOwner || isProfileFollowPending) return;

    const targetUserId = state.profileUser.id;
    const previous = isProfileFollowing;
    const next = !previous;

    setIsProfileFollowing(next);
    setIsProfileFollowPending(true);

    try {
      const result = next
        ? await followUser(targetUserId).unwrap()
        : await unfollowUser(targetUserId).unwrap();
      setIsProfileFollowing(result.isFollowing);
    } catch {
      setIsProfileFollowing(previous);
      toast.error("Follow failed", { description: "Please try again later." });
    } finally {
      setIsProfileFollowPending(false);
    }
  }

  function handleHeroImageUpload(field: "coverUrl" | "avatarUrl", file: File) {
    if (state.status !== "ready") return Promise.resolve();
    const nextHero = { ...state.data.hero };
    return commit(async () => {
      const imageUrl = await creatorProfileApi.uploadCreatorProfileImage(accessToken, file);
      await creatorProfileApi.updateCreatorHero(
        accessToken,
        toCreatorHeroPayload({ ...nextHero, [field]: imageUrl }),
      );
    });
  }

  async function handleProofCoverUpload(file: File) {
    if (viewOnly || state.status !== "ready" || state.isSaving) {
      throw new Error("Image upload is unavailable right now.");
    }
    return creatorProfileApi.uploadCreatorProfileImage(accessToken, file, {
      allowedContentTypes: WORK_HIGHLIGHT_COVER_IMAGE_TYPES,
      fallbackFileName: "work-highlight-cover.jpg",
      invalidTypeMessage: "Choose a PNG, JPG, GIF, WebP, or AVIF image for the cover.",
      maxBytes: WORK_HIGHLIGHT_COVER_IMAGE_MAX_BYTES,
      tooLargeMessage: `Cover image must be ${WORK_HIGHLIGHT_COVER_IMAGE_MAX_MB} MB or smaller.`,
    });
  }

  function handleContextSave(nextContext: ProfileNewData["context"]) {
    void commit(async () => {
      await creatorProfileApi.updateCreatorContext(accessToken, toCreatorContextPayload(nextContext));
    });
  }

  function handleProofSave(nextItems: ProofItem[]) {
    if (state.status !== "ready") return;
    const previousItems = state.data.proofItems;
    void commit(async () => {
      await syncById({
        previous: previousItems,
        next: nextItems,
        create: async (item, index) => {
          await creatorProfileApi.createWorkHighlight(accessToken, toWorkHighlightPayload(item, index));
        },
        update: async (previousItem, item, index) => {
          await creatorProfileApi.updateWorkHighlight(accessToken, previousItem.id, toWorkHighlightPayload(item, index));
        },
        remove: async (item) => {
          await creatorProfileApi.deleteWorkHighlight(accessToken, item.id);
        },
      });
    });
  }

  function handlePortfolioSave(nextItems: PortfolioEntry[]) {
    if (state.status !== "ready") return;
    const previousItems = state.data.portfolioItems;
    void commit(async () => {
      const profile = await creatorProfileApi.getCreatorProfile(accessToken);
      await syncById({
        previous: previousItems,
        next: nextItems,
        create: async (item) => {
          await creatorProfileApi.createPortfolioItem(accessToken, toCreatorPortfolioPayload(item));
        },
        update: async (previousItem, item) => {
          const existing = profile.portfolioItems.find((p) => p.id === previousItem.id);
          await creatorProfileApi.updatePortfolioItem(
            accessToken,
            previousItem.id,
            toCreatorPortfolioPayload(item, existing),
          );
        },
        remove: async (item) => {
          await creatorProfileApi.deletePortfolioItem(accessToken, item.id);
        },
      });
    });
  }

  function handleCareerSave(nextEntries: CareerEntry[]) {
    if (state.status !== "ready") return;
    const previousEntries = state.data.careerEntries;
    void commit(async () => {
      await syncById({
        previous: previousEntries,
        next: nextEntries,
        create: async (item) => {
          await creatorProfileApi.createCareerEntry(accessToken, toCreatorCareerPayload(item));
        },
        update: async (previousItem, item) => {
          await creatorProfileApi.updateCareerEntry(accessToken, previousItem.id, toCreatorCareerPayload(item));
        },
        remove: async (item) => {
          await creatorProfileApi.deleteCareerEntry(accessToken, item.id);
        },
      });
    });
  }

  function handleCredentialsSave(nextEntries: CredentialEntry[]) {
    if (state.status !== "ready") return;
    const previousEducation = state.data.credentials.filter((i) => i.type === "education");
    const nextEducation = nextEntries.filter((i) => i.type === "education");
    const previousCertification = state.data.credentials.filter((i) => i.type === "certification");
    const nextCertification = nextEntries.filter((i) => i.type === "certification");

    void commit(async () => {
      await syncById({
        previous: previousEducation,
        next: nextEducation,
        create: async (item) => {
          await creatorProfileApi.createEducationEntry(accessToken, toCreatorEducationPayload(item));
        },
        update: async (previousItem, item) => {
          await creatorProfileApi.updateEducationEntry(accessToken, previousItem.id, toCreatorEducationPayload(item));
        },
        remove: async (item) => {
          await creatorProfileApi.deleteEducationEntry(accessToken, item.id);
        },
      });

      await syncById({
        previous: previousCertification,
        next: nextCertification,
        create: async (item) => {
          await creatorProfileApi.createCertification(accessToken, toCreatorCertificationPayload(item));
        },
        update: async (previousItem, item) => {
          await creatorProfileApi.updateCertification(accessToken, previousItem.id, toCreatorCertificationPayload(item));
        },
        remove: async (item) => {
          await creatorProfileApi.deleteCertification(accessToken, item.id);
        },
      });
    });
  }

  // ── Loading / error states ──────────────────────────────────────────────────

  if (state.status === "loading") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center">
        <div className="app-shell-overlay" />
        <div className="size-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center px-4">
        <div className="app-shell-overlay" />
        <div className="relative max-w-md rounded-[2rem] border border-rose-200 bg-white/95 p-6 text-center shadow-xl">
          <h1 className="font-heading text-2xl font-semibold text-slate-900">
            Creator profile unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-600">{state.message}</p>
        </div>
      </div>
    );
  }

  // ── Ready ───────────────────────────────────────────────────────────────────

  const { data, errorMessage, isSaving, profileUser } = state;
  const isOwner = !viewOnly;
  const firstName = data.hero.fullName.trim().split(" ")[0] ?? profileUser.firstName ?? "Creator";
  const messageHref = buildInboxRecipientHref(profileUser.username, profileUser.id);
  const offerHref = buildInboxRecipientHref(profileUser.username, profileUser.id);
  const collaborationBrands = deriveCollaborationBrands(data);

  // Demo-only until service packages and partner reviews are backed by API models.
  const creatorServices = demoCreatorServices;
  const creatorTestimonials = demoCreatorTestimonials;
  // Achievements: no API model yet — empty until wired up
  const creatorAchievements: AchievementItem[] = [];
  const portfolioItems = data.portfolioItems.length > 0 ? data.portfolioItems : demoPortfolioItems;
  const careerEntries = data.careerEntries.length > 0 ? data.careerEntries : demoCareerEntries;
  const credentialEntries = data.credentials.length > 0 ? data.credentials : demoCredentialEntries;
  const canEditPortfolio = isOwner && data.portfolioItems.length > 0;
  const canEditCareer = isOwner && data.careerEntries.length > 0;
  const canEditCredentials = isOwner && data.credentials.length > 0;

  return (
    <div className="app-shell profile-new-surface min-h-screen pb-20 text-slate-900">
      <div className="app-shell-overlay pointer-events-none" />
      <div className="app-shell-grid pointer-events-none" />

      <main className="relative mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Status banners */}
        {errorMessage ? (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm text-rose-700">
            {errorMessage}
          </div>
        ) : null}
        {isSaving ? (
          <div className="mb-6 rounded-2xl border border-cyan-200 bg-cyan-50/90 px-4 py-3 text-sm text-cyan-700">
            Saving your latest profile changes…
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* ── Left: main content ─────────────────────────────────────── */}
          <div className="profile-stack flex flex-col gap-5 lg:col-span-8">
            <HeroIdentityCanvas
              data={data.hero}
              isOwner={isOwner}
              messageHref={isOwner ? undefined : messageHref}
              isFollowing={isProfileFollowing}
              isFollowPending={isProfileFollowPending}
              onToggleFollow={isOwner ? undefined : handleProfileFollowToggle}
              onEditClick={() => setIsEditModalOpen(true)}
              onImageUpload={handleHeroImageUpload}
            />
            {isOwner && (
              <ProfileEditModal
                data={data.hero}
                open={isEditModalOpen}
                onOpenChange={setIsEditModalOpen}
                onSave={handleHeroSave}
              />
            )}

            <ActivitySection
              username={profileUser.username}
              displayName={data.hero.fullName}
              showPostAction={isOwner}
            />

            {/* Services & rates */}
            <ServicesRatesSection services={creatorServices} isOwner={isOwner} />

            {/* Portfolio */}
            <PortfolioGallery
              items={portfolioItems}
              isOwner={canEditPortfolio}
              username={profileUser.username}
              onSave={handlePortfolioSave}
            />

            {/* Proven work highlights */}
            <FeaturedProofRack
              items={data.proofItems}
              isOwner={isOwner}
              onSave={handleProofSave}
              onCoverUpload={handleProofCoverUpload}
            />

            {/* Past collaborations — derived from proof items & career entries */}
            <CollaborationsWall brands={collaborationBrands} />

            {/* Career arc */}
            <CareerArc
              entries={careerEntries}
              isOwner={canEditCareer}
              onSave={handleCareerSave}
            />

            {/* Credentials */}
            <EducationCertifications
              entries={credentialEntries}
              isOwner={canEditCredentials}
              onSave={handleCredentialsSave}
            />

            {/* Audience Intelligence — always render; shows empty state when no socials */}
            <AudienceIntelligence isOwner={isOwner} />

            {/* What partners say */}
            <TestimonialsSection testimonials={creatorTestimonials} isOwner={isOwner} />
          </div>

          {/* ── Right: sidebar ─────────────────────────────────────────── */}
          <div className="flex flex-col gap-5 lg:col-span-4">
            <div className="profile-rail sticky top-20 flex flex-col gap-5">
              {/* Hire card — only shown to non-owners */}
              {!isOwner && (
                <HireCard
                  firstName={firstName}
                  rateMin={data.context.rateMin}
                  rateMax={data.context.rateMax}
                  currency={data.context.currency}
                  availability={data.hero.availability}
                  availabilityNote={data.hero.availabilityNote}
                  messageHref={messageHref}
                  offerHref={offerHref}
                />
              )}

              {/* Quick fit / niches + formats */}
              {(data.context.niches.length > 0 || data.context.formats.length > 0) && (
                <QuickFitSidebarCard
                  niches={data.context.niches}
                  formats={data.context.formats}
                />
              )}

              {/* Toolkit — derived from skills */}
              <ToolkitSidebarCard skills={data.skills} />

              {/* Achievements */}
              <AchievementsSidebarCard
                achievements={creatorAchievements}
                isOwner={isOwner}
              />

              {/* Full editable context rail (includes work style, rate, etc.) */}
              <ContextRail
                data={data.context}
                isOwner={isOwner}
                username={profileUser.username}
                onSave={handleContextSave}
              />

              {/* Media kit download */}
              <MediaKitCard />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
