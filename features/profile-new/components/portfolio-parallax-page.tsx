"use client";

import { Eye, Film, Layers, Image as ImageIcon, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ApiError, fetchCurrentUser } from "@/features/auth/api";
import type { CurrentUser } from "@/features/auth/types";
import { creatorProfileApi } from "@/features/profile-new/api";
import type { CreatorProfileFull } from "@/features/profile-new/api/creator-profile.api";
import { mapCreatorProfileToProfileNewData } from "@/features/profile-new/data-mappers";
import type { PortfolioEntry, ProfileNewData } from "@/features/profile-new/types";
import { getUnifiedProfile } from "@/features/profile-unified/api";
import type { ProfileApiResponse, ProfileUser } from "@/features/profile-unified/types";
import { SessionPayload } from "@/lib/session-verify";
import { cn } from "@/lib/utils";

const portfolioGradients = [
  "from-orange-400 via-rose-500 to-pink-700",
  "from-cyan-700 via-cyan-500 to-teal-300",
  "from-violet-700 via-purple-500 to-fuchsia-300",
  "from-emerald-800 via-emerald-500 to-teal-200",
  "from-orange-700 via-amber-500 to-yellow-200",
  "from-blue-900 via-blue-600 to-sky-300",
];

// Re-using the same demo items if real data is empty
const demoPortfolioItems: PortfolioEntry[] = [
  {
    id: "demo-portfolio-1",
    type: "video",
    title: "1M views: The Future of Remote Work",
    platform: "TikTok",
    date: "Nov 2025",
    url: "",
    brand: "Acme Corp",
    thumbnailUrl: "/discover/workspace.svg",
    likesCount: "120K",
    commentsCount: "4K",
  },
  {
    id: "demo-portfolio-2",
    type: "carousel",
    title: "Design System Fundamentals",
    platform: "LinkedIn",
    date: "Oct 2025",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/design-board.svg",
    likesCount: "15K",
    commentsCount: "300",
  },
  {
    id: "demo-portfolio-3",
    type: "post",
    title: "My favorite mechanical keyboards",
    platform: "X",
    date: "Sep 2025",
    url: "",
    brand: "Keychron",
    thumbnailUrl: "/discover/product-demo.svg",
    likesCount: "5K",
    commentsCount: "100",
  },
  {
    id: "demo-portfolio-4",
    type: "image",
    title: "Setup Tour 2025",
    platform: "Instagram",
    date: "Aug 2025",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/workspace.svg",
    likesCount: "25K",
    commentsCount: "800",
  },
  {
    id: "demo-portfolio-5",
    type: "video",
    title: "How to negotiate your salary",
    platform: "YouTube",
    date: "Jul 2025",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/design-board.svg",
    likesCount: "500K",
    commentsCount: "5K",
  },
  {
    id: "demo-portfolio-6",
    type: "post",
    title: "Why I stopped using Tailwind (Just kidding)",
    platform: "LinkedIn",
    date: "Jun 2025",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/product-demo.svg",
    likesCount: "8K",
    commentsCount: "420",
  },
  {
    id: "demo-portfolio-7",
    type: "video",
    title: "Day in the life of a Frontend Engineer",
    platform: "TikTok",
    date: "May 2025",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/workspace.svg",
    likesCount: "350K",
    commentsCount: "2K",
  },
  {
    id: "demo-portfolio-8",
    type: "image",
    title: "Conference speaking at ReactMiami",
    platform: "Instagram",
    date: "Apr 2025",
    url: "",
    brand: "ReactMiami",
    thumbnailUrl: "/discover/design-board.svg",
    likesCount: "12K",
    commentsCount: "150",
  },
  {
    id: "demo-portfolio-9",
    type: "carousel",
    title: "10 VSCode extensions for 10x productivity",
    platform: "LinkedIn",
    date: "Mar 2025",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/product-demo.svg",
    likesCount: "45K",
    commentsCount: "1.2K",
  },
  {
    id: "demo-portfolio-10",
    type: "post",
    title: "Just launched my new course!",
    platform: "X",
    date: "Feb 2025",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/workspace.svg",
    likesCount: "3K",
    commentsCount: "85",
  },
  {
    id: "demo-portfolio-11",
    type: "video",
    title: "Reviewing the new M5 MacBook Pro",
    platform: "YouTube",
    date: "Jan 2025",
    url: "",
    brand: "Apple",
    thumbnailUrl: "/discover/design-board.svg",
    likesCount: "800K",
    commentsCount: "9K",
  },
  {
    id: "demo-portfolio-12",
    type: "image",
    title: "Desk setup night mode",
    platform: "Instagram",
    date: "Dec 2024",
    url: "",
    brand: "Grovemade",
    thumbnailUrl: "/discover/product-demo.svg",
    likesCount: "18K",
    commentsCount: "210",
  },
  {
    id: "demo-portfolio-13",
    type: "video",
    title: "Why your UI needs whitespace",
    platform: "TikTok",
    date: "Nov 2024",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/workspace.svg",
    likesCount: "250K",
    commentsCount: "3K",
  },
  {
    id: "demo-portfolio-14",
    type: "post",
    title: "10 CSS tricks I wish I knew earlier",
    platform: "X",
    date: "Oct 2024",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/product-demo.svg",
    likesCount: "12K",
    commentsCount: "450",
  },
  {
    id: "demo-portfolio-15",
    type: "carousel",
    title: "Building a Design System from scratch",
    platform: "LinkedIn",
    date: "Sep 2024",
    url: "",
    brand: "Figma",
    thumbnailUrl: "/discover/design-board.svg",
    likesCount: "60K",
    commentsCount: "2.1K",
  },
  {
    id: "demo-portfolio-16",
    type: "image",
    title: "My custom NeoVim setup",
    platform: "Instagram",
    date: "Aug 2024",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/workspace.svg",
    likesCount: "15K",
    commentsCount: "180",
  },
  {
    id: "demo-portfolio-17",
    type: "video",
    title: "Reviewing the best monitors of 2024",
    platform: "YouTube",
    date: "Jul 2024",
    url: "",
    brand: "LG",
    thumbnailUrl: "/discover/product-demo.svg",
    likesCount: "1.2M",
    commentsCount: "12K",
  },
  {
    id: "demo-portfolio-18",
    type: "post",
    title: "The reality of being a creator",
    platform: "LinkedIn",
    date: "Jun 2024",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/design-board.svg",
    likesCount: "4K",
    commentsCount: "320",
  },
  {
    id: "demo-portfolio-19",
    type: "carousel",
    title: "UI Breakdowns: Spotify",
    platform: "Instagram",
    date: "May 2024",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/workspace.svg",
    likesCount: "45K",
    commentsCount: "890",
  },
  {
    id: "demo-portfolio-20",
    type: "video",
    title: "Day in my life as a Tech Lead",
    platform: "TikTok",
    date: "Apr 2024",
    url: "",
    brand: "",
    thumbnailUrl: "/discover/product-demo.svg",
    likesCount: "600K",
    commentsCount: "4.5K",
  }
];

type GatewayState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      data: ProfileNewData;
      profileUser: CurrentUser;
    };

type PortfolioParallaxPageProps = {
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
  return "Could not load portfolio.";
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
  };
}

function portfolioKind(item: PortfolioEntry) {
  if (item.type === "video") return { label: "Reel", icon: Film };
  if (item.type === "carousel") return { label: "Series", icon: Layers };
  return { label: item.type === "image" ? "Image" : "Post", icon: ImageIcon };
}

function portfolioMetric(item: PortfolioEntry) {
  return item.likesCount ? `${item.likesCount} views` : item.commentsCount || "Featured";
}

export function PortfolioParallaxPage({
  session,
  user,
  username,
  viewOnly = false,
  viewedProfile,
}: PortfolioParallaxPageProps) {
  const [state, setState] = useState<GatewayState>({ status: "loading" });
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
    };
  }, [accessToken, user, username, viewOnly, viewedProfile]);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const { data, profileUser } = await loadProfile();
        if (active) setState({ status: "ready", data, profileUser });
      } catch (error) {
        if (active) setState({ status: "error", message: getErrorMessage(error) });
      }
    }
    void bootstrap();
    return () => {
      active = false;
    };
  }, [loadProfile]);

  if (state.status === "loading") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="size-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
        <div className="relative w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-xl dark:border-rose-900/50 dark:bg-slate-900">
          <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-white">
            Portfolio unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{state.message}</p>
        </div>
      </div>
    );
  }

  const { data, profileUser } = state;
  const portfolioItems = data.portfolioItems.length > 0 ? data.portfolioItems : demoPortfolioItems;
  const displayName = data.hero.fullName.trim() || profileUser.username;

  return (
    <div className="app-shell min-h-screen bg-slate-50 pb-20 dark:bg-slate-950">
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link
            href={`/profile-new/${profileUser.username}`}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80"
          >
            <ArrowLeft className="size-4" />
            Back to Profile
          </Link>
          <div className="mt-8">
            <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              {displayName}'s Portfolio
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
              A complete collection of reels, series, and posts showcasing creative impact and reach.
            </p>
          </div>
        </div>

        {/* Masonry Parallax Grid */}
        <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 xl:columns-4">
          {portfolioItems.map((item, index) => {
            const kind = portfolioKind(item);
            const KindIcon = kind.icon;
            
            let itemHeight = "h-[300px]"; // default fallback
            if (item.type === "video") {
              // Reels have almost same height (very tall)
              const videoHeights = ["h-[450px]", "h-[460px]"];
              itemHeight = videoHeights[index % videoHeights.length];
            } else if (item.type === "post") {
              // Posts will have different, generally shorter heights
              const postHeights = ["h-[240px]", "h-[280px]", "h-[320px]"];
              itemHeight = postHeights[index % postHeights.length];
            } else {
              // Images and carousels
              const mediaHeights = ["h-[380px]", "h-[400px]", "h-[340px]"];
              itemHeight = mediaHeights[index % mediaHeights.length];
            }

            return (
              <div
                key={item.id}
                style={{ animationDelay: `${index * 60}ms`, animationFillMode: "backwards" }}
                className={cn(
                  "group relative mb-6 break-inside-avoid isolate flex w-full flex-col overflow-hidden rounded-2xl bg-gradient-to-br shadow-sm transition-all duration-500 ease-out hover:-translate-y-2 hover:shadow-2xl dark:shadow-none animate-in fade-in slide-in-from-bottom-8",
                  portfolioGradients[index % portfolioGradients.length],
                  itemHeight
                )}
              >
                {item.thumbnailUrl && (
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    className="absolute inset-0 -z-10 h-full w-full object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-110 group-hover:opacity-30"
                    aria-hidden="true"
                  />
                )}
                
                {/* Overlay gradient for readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/5 pointer-events-none" />

                {/* Badge */}
                <div className="absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-white backdrop-blur-md transition-transform duration-500 ease-out group-hover:-translate-y-0.5">
                  <KindIcon className="size-3.5" />
                  {kind.label}
                </div>

                {/* Content */}
                <div className="relative z-10 mt-auto flex flex-col justify-end p-6 text-white transition-transform duration-500 ease-out group-hover:-translate-y-1">
                  <h3 className="font-heading text-xl font-bold leading-tight drop-shadow-md">
                    {item.title}
                  </h3>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-white/90">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 backdrop-blur-sm">
                      <Eye className="size-4" />
                      {portfolioMetric(item)}
                    </span>
                    {item.platform && (
                      <span className="font-semibold text-white/80">{item.platform}</span>
                    )}
                    {item.date && (
                      <span className="text-white/60">{item.date}</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
