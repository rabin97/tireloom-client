"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Briefcase, Check, MessageSquare, Pencil, Plus, Save, Star, Trash2, Trophy, Wrench, Zap } from "lucide-react";
import { toast } from "sonner";

import { ApiError, fetchCurrentUser, updateCurrentUser } from "@/features/auth/api";
import type { CurrentUser } from "@/features/auth/types";
import { creatorProfileApi } from "@/features/profile-new/api";
import type { CreatorProfileFull } from "@/features/profile-new/api/creator-profile.api";
import { buildInboxRecipientHref } from "@/features/profile/profile-routing";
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
import {
  type CareerEntry,
  type CredentialEntry,
  type PortfolioEntry,
  type ProfileNewData,
  type ProofItem,
  type SkillEntry,
} from "@/features/profile-new/types";
import {
  WORK_HIGHLIGHT_COVER_IMAGE_MAX_MB,
  WORK_HIGHLIGHT_COVER_IMAGE_MAX_BYTES,
  WORK_HIGHLIGHT_COVER_IMAGE_TYPES,
} from "@/features/profile-new/upload-constraints";
import { getUnifiedProfile } from "@/features/profile-unified/api";
import type { ProfileApiResponse, ProfileUser } from "@/features/profile-unified/types";
import type { SessionPayload } from "@/lib/session-verify";
import { UserApi } from "@/redux/features/auth/authApi";
import {
  useFollowUserMutation,
  useUnfollowUserMutation,
} from "@/redux/features/social/socialApi";
import { useAppDispatch } from "@/redux/hooks";

import { ActivitySection } from "./activity-section";
import { AudienceIntelligence } from "./audience-intelligence";
import { CareerArc } from "./career-arc";
import { ContextRail } from "./context-rail";
import { EducationCertifications } from "./education-certifications";
import { FeaturedProofRack } from "./featured-proof-rack";
import { HeroIdentityCanvas } from "./hero-identity-canvas";
import { PortfolioGallery } from "./portfolio-gallery";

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

type CreatorProfileGatewayProps = {
  session: SessionPayload;
  user: CurrentUser;
  username?: string;
  viewOnly?: boolean;
  viewedProfile?: ProfileApiResponse;
};

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError || error instanceof Error) {
    return error.message;
  }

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

type ServiceItem = {
  icon: ReactNode;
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
    price: "INR 45,000",
    features: ["Creative direction", "Shot list and caption angles", "Usage notes included"],
  },
  {
    icon: <Zap className="size-4" />,
    name: "Reels production bundle",
    duration: "2 weeks",
    price: "INR 85,000",
    features: ["3 short-form videos", "Raw clips handoff", "One revision round"],
  },
  {
    icon: <Star className="size-4" />,
    name: "Launch day takeover",
    duration: "1 day live plus prep",
    price: "INR 1.2L",
    features: ["Stories and live coverage", "Audience Q&A prompts", "Performance recap"],
  },
  {
    icon: <Wrench className="size-4" />,
    name: "UGC asset pack",
    duration: "7 days",
    price: "INR 38,000",
    features: ["5 product-led assets", "Hook variants", "Paid usage add-on ready"],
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
    title: "Tech haul - December",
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
    title: "Walk with me - Bandra",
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

type CollaborationSource = "tierloom" | "outside";

type CollaborationBrand = {
  name: string;
  source: CollaborationSource;
};

const demoCollaborationBrands: CollaborationBrand[] = [
  { name: "Mamaearth", source: "outside" },
  { name: "SUGAR", source: "tierloom" },
  { name: "NYKAA", source: "outside" },
  { name: "PLUM", source: "tierloom" },
  { name: "boAt", source: "outside" },
  { name: "Mivi", source: "outside" },
  { name: "PIXEL", source: "tierloom" },
  { name: "CINDER", source: "tierloom" },
];

const COLLABORATION_STYLES = ["serif", "bold", "caps", "spaced"] as const;
type CollaborationStyle = (typeof COLLABORATION_STYLES)[number];

const collaborationStyleClasses: Record<CollaborationStyle, string> = {
  serif: "font-serif italic text-[20px] font-semibold",
  bold: "font-sans text-[20px] font-semibold tracking-tight",
  caps: "font-sans text-[20px] font-semibold uppercase tracking-wide",
  spaced: "font-serif text-[20px] font-semibold uppercase tracking-[0.28em]",
};

type ServicesRatesSectionProps = {
  services: ServiceItem[];
  isOwner: boolean;
};

function ServicesRatesSection({ services, isOwner }: ServicesRatesSectionProps) {
  if (services.length === 0 && !isOwner) {
    return null;
  }

  return (
    <section className="rounded-sm border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="profile-section-title font-heading text-2xl font-semibold text-slate-900 dark:text-white">
            Services &amp; rates
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Starting prices for the most-requested packages. Custom scopes welcome.
          </p>
        </div>
        {!isOwner ? (
          <button className="flex shrink-0 items-center gap-1.5 rounded-sm border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <MessageSquare className="size-3.5" />
            Discuss scope
          </button>
        ) : null}
      </div>

      {services.length === 0 ? (
        <div className="rounded-sm border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center dark:border-slate-700 dark:bg-slate-800/30">
          <Briefcase className="mx-auto mb-2 size-7 text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-medium text-slate-500">No service packages yet</p>
          <p className="mt-1 text-sm text-slate-400">Add the services you offer and starting rates.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {services.map((service) => (
            <div
              key={service.name}
              className="flex flex-col gap-2 rounded-sm border border-slate-200 bg-white p-4 transition hover:-translate-y-px hover:border-cyan-200/70 dark:border-slate-700 dark:bg-slate-800/60"
            >
              <div className="font-heading text-[20px] font-semibold text-slate-900 dark:text-white">
                {service.name}
              </div>
              <div className="text-sm text-slate-500">{service.duration}</div>
              <div className="font-heading text-[20px] font-semibold text-slate-900 dark:text-white">
                {service.price}
                <span className="ml-1.5 text-sm font-medium text-slate-400">starting</span>
              </div>
              <ul className="mt-1 flex flex-col gap-1">
                {service.features.map((feature) => (
                  <li key={feature} className="flex gap-1.5 text-sm text-slate-500">
                    <Check className="mt-0.5 size-3 shrink-0 text-emerald-500" />
                    {feature}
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

type PastCollaborationsSectionProps = {
  brands: CollaborationBrand[];
};

function PastCollaborationsSection({ brands }: PastCollaborationsSectionProps) {
  if (brands.length === 0) {
    return null;
  }

  const tierloomCount = brands.filter((brand) => brand.source === "tierloom").length;
  const outsideCount = brands.length - tierloomCount;

  return (
    <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950/70 sm:p-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="profile-section-title font-heading text-2xl font-semibold leading-tight text-slate-950 dark:text-white">
            Past collaborations
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {brands.length}+ brands trusted with creator work across Tierloom deals and outside collaborations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-sm font-bold text-cyan-700 dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-300">
            {tierloomCount} Tierloom deals
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            {outsideCount} outside app
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {brands.map((brand, index) => {
          const style = COLLABORATION_STYLES[index % COLLABORATION_STYLES.length];
          return (
            <div
              key={`${brand.source}-${brand.name}`}
              className="relative flex h-28 items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 text-slate-950 shadow-[0_1px_0_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            >
              <span className={collaborationStyleClasses[style]}>{brand.name}</span>
              <span className="absolute right-3 top-3 rounded-full bg-slate-100 px-2 py-0.5 text-sm font-bold uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                {brand.source === "tierloom" ? "Deal" : "Outside"}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

type ToolkitSectionProps = {
  skills: SkillEntry[];
  isOwner: boolean;
  onSave: (skills: SkillEntry[]) => void;
};

function ToolkitSection({ skills, isOwner, onSave }: ToolkitSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<SkillEntry[]>(skills);
  const [skillName, setSkillName] = useState("");

  if (skills.length === 0 && !isOwner) {
    return null;
  }

  function openEdit() {
    setDraft([...skills]);
    setSkillName("");
    setIsEditing(true);
  }

  function cancelEdit() {
    setDraft([...skills]);
    setSkillName("");
    setIsEditing(false);
  }

  function addSkill() {
    const name = skillName.trim();
    if (!name || draft.some((skill) => skill.name.toLowerCase() === name.toLowerCase())) {
      return;
    }

    setDraft((current) => [...current, { name, count: 0 }]);
    setSkillName("");
  }

  function removeSkill(name: string) {
    setDraft((current) => current.filter((skill) => skill.name !== name));
  }

  function saveSkills() {
    const seen = new Set<string>();
    const next = draft.filter((skill) => {
      const normalized = skill.name.trim().toLowerCase();
      if (!normalized || seen.has(normalized)) {
        return false;
      }

      seen.add(normalized);
      return true;
    });

    onSave(next);
    setIsEditing(false);
  }

  return (
    <section className="relative rounded-sm border border-slate-200/60 bg-white p-6 dark:border-slate-800">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="profile-section-title font-heading flex items-center gap-2 text-2xl font-semibold text-slate-900 dark:text-white">
          <Wrench className="size-5 text-cyan-600" />
          Toolkit
        </h3>
        {isOwner && !isEditing && (
          <button
            type="button"
            onClick={openEdit}
            className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-400 shadow-sm transition hover:border-cyan-300 hover:text-cyan-600 dark:border-slate-700 dark:bg-slate-900"
            aria-label="Edit toolkit"
          >
            <Pencil className="size-3.5" />
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-4">
          {draft.length > 0 ? (
            <div className="space-y-2">
              {draft.map((skill) => (
                <div
                  key={skill.name}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                >
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {skill.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeSkill(skill.name)}
                    className="text-slate-300 transition hover:text-rose-500"
                    aria-label={`Remove ${skill.name}`}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <div>
            <label className="mb-1.5 block text-sm font-semibold uppercase tracking-wider text-slate-500">
              Add skill
            </label>
            <div className="flex gap-2">
              <input
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                placeholder="e.g. Script writing"
                value={skillName}
                onChange={(event) => setSkillName(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && (event.preventDefault(), addSkill())}
              />
              <button
                type="button"
                onClick={addSkill}
                className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                aria-label="Add skill"
              >
                <Plus className="size-4" />
              </button>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={saveSkills}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
            >
              <Save className="size-3.5" />
              Save
            </button>
            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : skills.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              key={skill.name}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              {skill.name}
              {skill.count > 0 ? (
                <span className="rounded-full bg-cyan-50 px-1.5 py-0.5 text-sm font-bold text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300">
                  {skill.count}
                </span>
              ) : null}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Add the tools, skills, and capabilities brands should know you for.
        </p>
      )}
    </section>
  );
}

type AchievementItem = {
  title: string;
  description: string;
};

const demoAchievements: AchievementItem[] = [
  {
    title: "Featured Creator · India · Q1 2026",
    description: "Top 100 Instagram lifestyle accounts",
  },
  {
    title: "Brand Storyteller of the Year",
    description: "Tierloom Creator Awards · 2025",
  },
  {
    title: "100K subscribers · YouTube Silver",
    description: "Earned March 2025",
  },
  {
    title: "12 brand campaigns delivered",
    description: "100% on-time delivery score",
  },
];

type AchievementsSectionProps = {
  achievements: AchievementItem[];
  isOwner: boolean;
};

function AchievementsSection({ achievements, isOwner }: AchievementsSectionProps) {
  if (achievements.length === 0 && !isOwner) {
    return null;
  }

  return (
    <section className="relative rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300">
          <Trophy className="size-5" />
        </span>
        <h3 className="profile-section-title font-heading text-2xl font-semibold text-slate-900 dark:text-white">
          Achievements
        </h3>
      </div>

      {achievements.length === 0 ? (
        <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Earned achievements will appear here.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {achievements.map((achievement, index) => (
            <div key={`${achievement.title}-${index}`} className="flex items-start gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-yellow-300 to-amber-500 text-amber-900 shadow-sm">
                <Trophy className="size-5" />
              </div>
              <div>
                <div className="text-[20px] font-semibold leading-tight text-slate-900 dark:text-white">
                  {achievement.title}
                </div>
                <div className="mt-1 text-sm leading-snug text-slate-500 dark:text-slate-400">
                  {achievement.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function buildCollaborationBrands(data: ProfileNewData): CollaborationBrand[] {
  const brands = new Map<string, CollaborationBrand>();

  for (const brand of demoCollaborationBrands) {
    brands.set(brand.name.toLowerCase(), brand);
  }

  for (const item of data.proofItems) {
    const client = item.client.trim();
    if (client && !brands.has(client.toLowerCase())) {
      brands.set(client.toLowerCase(), { name: client, source: "tierloom" });
    }
  }

  for (const entry of data.careerEntries) {
    const organization = entry.organization.trim();
    if (organization && !brands.has(organization.toLowerCase())) {
      brands.set(organization.toLowerCase(), { name: organization, source: "outside" });
    }
  }

  return Array.from(brands.values());
}

export function CreatorProfileGateway({
  session,
  user,
  username,
  viewOnly = false,
  viewedProfile,
}: CreatorProfileGatewayProps) {
  const [state, setState] = useState<GatewayState>({ status: "loading" });
  const [isProfileFollowing, setIsProfileFollowing] = useState(false);
  const [isProfileFollowPending, setIsProfileFollowPending] = useState(false);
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
          setState({
            status: "ready",
            data,
            profileUser,
            errorMessage: null,
            isSaving: false,
          });
        }
      } catch (error) {
        if (active) {
          setState({ status: "error", message: getErrorMessage(error) });
        }
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [loadProfile]);

  async function reloadProfile() {
    return loadProfile();
  }

  async function commit(change: () => Promise<void>) {
    if (viewOnly || state.status !== "ready" || state.isSaving) {
      return;
    }

    setState((current) => (current.status === "ready" ? { ...current, isSaving: true, errorMessage: null } : current));

    try {
      await change();
      const { data, profileUser, isFollowing } = await reloadProfile();
      setIsProfileFollowing(isFollowing);
      setState({
        status: "ready",
        data,
        profileUser,
        errorMessage: null,
        isSaving: false,
      });
      dispatch(UserApi.util.invalidateTags(["CurrentUser"]));
    } catch (error) {
      setState((current) =>
        current.status === "ready"
          ? {
            ...current,
            isSaving: false,
            errorMessage: getErrorMessage(error),
          }
          : current,
      );
    }
  }

  function handleHeroSave(nextHero: ProfileNewData["hero"]) {
    if (state.status !== "ready") {
      return;
    }

    const previousFullName = state.data.hero.fullName;

    void commit(async () => {
      if (normalizeFullName(nextHero.fullName) !== normalizeFullName(previousFullName)) {
        await updateCurrentUser(accessToken, splitFullName(nextHero.fullName));
      }

      await creatorProfileApi.updateCreatorHero(accessToken, toCreatorHeroPayload(nextHero));
    });
  }

  async function handleProfileFollowToggle() {
    if (state.status !== "ready" || isOwner || isProfileFollowPending) {
      return;
    }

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
      toast.error("Follow failed", {
        description: "Please try again later.",
      });
    } finally {
      setIsProfileFollowPending(false);
    }
  }

  function handleHeroImageUpload(field: "coverUrl" | "avatarUrl", file: File) {
    if (state.status !== "ready") {
      return Promise.resolve();
    }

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

    return creatorProfileApi.uploadCreatorProfileImage(
      accessToken,
      file,
      {
        allowedContentTypes: WORK_HIGHLIGHT_COVER_IMAGE_TYPES,
        fallbackFileName: "work-highlight-cover.jpg",
        invalidTypeMessage:
          "Choose a PNG, JPG, GIF, WebP, or AVIF image for the cover.",
        maxBytes: WORK_HIGHLIGHT_COVER_IMAGE_MAX_BYTES,
        tooLargeMessage: `Cover image must be ${WORK_HIGHLIGHT_COVER_IMAGE_MAX_MB} MB or smaller.`,
      },
    );
  }

  function handleContextSave(nextContext: ProfileNewData["context"]) {
    void commit(async () => {
      await creatorProfileApi.updateCreatorContext(accessToken, toCreatorContextPayload(nextContext));
    });
  }

  function handleSkillsSave(nextSkills: SkillEntry[]) {
    void commit(async () => {
      await creatorProfileApi.updateCreatorContext(accessToken, {
        skills: nextSkills.map((skill) => skill.name.trim()).filter(Boolean),
      });
    });
  }

  function handleProofSave(nextItems: ProofItem[]) {
    if (state.status !== "ready") {
      return;
    }

    const previousItems = state.data.proofItems;
    void commit(async () => {
      await syncById({
        previous: previousItems,
        next: nextItems,
        create: async (item, index) => {
          await creatorProfileApi.createWorkHighlight(accessToken, toWorkHighlightPayload(item, index));
        },
        update: async (previousItem, item, index) => {
          await creatorProfileApi.updateWorkHighlight(
            accessToken,
            previousItem.id,
            toWorkHighlightPayload(item, index),
          );
        },
        remove: async (item) => {
          await creatorProfileApi.deleteWorkHighlight(accessToken, item.id);
        },
      });
    });
  }

  function handlePortfolioSave(nextItems: PortfolioEntry[]) {
    if (state.status !== "ready") {
      return;
    }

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
          const existing = profile.portfolioItems.find((portfolioItem) => portfolioItem.id === previousItem.id);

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
    if (state.status !== "ready") {
      return;
    }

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
    if (state.status !== "ready") {
      return;
    }

    const previousEducation = state.data.credentials.filter((item) => item.type === "education");
    const nextEducation = nextEntries.filter((item) => item.type === "education");
    const previousCertification = state.data.credentials.filter((item) => item.type === "certification");
    const nextCertification = nextEntries.filter((item) => item.type === "certification");

    void commit(async () => {
      await syncById({
        previous: previousEducation,
        next: nextEducation,
        create: async (item) => {
          await creatorProfileApi.createEducationEntry(accessToken, toCreatorEducationPayload(item));
        },
        update: async (previousItem, item) => {
          await creatorProfileApi.updateEducationEntry(
            accessToken,
            previousItem.id,
            toCreatorEducationPayload(item),
          );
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
          await creatorProfileApi.updateCertification(
            accessToken,
            previousItem.id,
            toCreatorCertificationPayload(item),
          );
        },
        remove: async (item) => {
          await creatorProfileApi.deleteCertification(accessToken, item.id);
        },
      });
    });
  }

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
          <h1 className="font-heading text-2xl font-semibold text-slate-900">Creator profile unavailable</h1>
          <p className="mt-2 text-sm text-slate-600">{state.message}</p>
        </div>
      </div>
    );
  }

  const { data, errorMessage, isSaving, profileUser } = state;
  const isOwner = !viewOnly;
  const messageHref = isOwner ? undefined : buildInboxRecipientHref(profileUser.username, profileUser.id);
  const creatorAchievements = demoAchievements;
  const creatorServices = demoCreatorServices;
  const hasPortfolioItems = data.portfolioItems.length > 0;
  const portfolioItems = hasPortfolioItems ? data.portfolioItems : demoPortfolioItems;
  const canEditPortfolio = isOwner && hasPortfolioItems;
  const collaborationBrands = buildCollaborationBrands(data);

  return (
    <div className="app-shell profile-new-surface min-h-screen pb-20 text-slate-900">
      <div className="app-shell-overlay pointer-events-none" />
      <div className="app-shell-grid pointer-events-none" />

      <main className="relative mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        {errorMessage ? (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm text-rose-700">
            {errorMessage}
          </div>
        ) : null}
        {isSaving ? (
          <div className="mb-6 rounded-2xl border border-cyan-200 bg-cyan-50/90 px-4 py-3 text-sm text-cyan-700">
            Saving your latest profile changes...
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="profile-stack flex flex-col gap-4 lg:col-span-8">
            <HeroIdentityCanvas
              data={data.hero}
              isOwner={isOwner}
              messageHref={messageHref}
              isFollowing={isProfileFollowing}
              isFollowPending={isProfileFollowPending}
              onToggleFollow={isOwner ? undefined : handleProfileFollowToggle}
              onSave={handleHeroSave}
              onImageUpload={handleHeroImageUpload}
            />
            <ActivitySection
              username={profileUser.username}
              displayName={data.hero.fullName}
              showPostAction={isOwner}
            />
            <ServicesRatesSection services={creatorServices} isOwner={isOwner} />
            <FeaturedProofRack
              items={data.proofItems}
              isOwner={isOwner}
              onSave={handleProofSave}
              onCoverUpload={handleProofCoverUpload}
            />
            <PastCollaborationsSection brands={collaborationBrands} />
            <PortfolioGallery items={portfolioItems} isOwner={canEditPortfolio} onSave={handlePortfolioSave} />
            <AudienceIntelligence isOwner={isOwner} metrics={data.hero.metrics} />
            <CareerArc entries={data.careerEntries} isOwner={isOwner} onSave={handleCareerSave} />
            <EducationCertifications entries={data.credentials} isOwner={isOwner} onSave={handleCredentialsSave} />
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <div className="profile-rail flex flex-col gap-6 ">
              <ContextRail
                data={data.context}
                isOwner={isOwner}
                username={profileUser.username}
                onSave={handleContextSave}
              />
              <ToolkitSection
                skills={data.skills}
                isOwner={isOwner}
                onSave={handleSkillsSave}
              />
              <AchievementsSection
                achievements={creatorAchievements}
                isOwner={isOwner}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
