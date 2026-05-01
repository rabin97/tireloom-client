"use client";

import {
  ArrowRight,
  CheckCircle2,
  Heart,
  Repeat2,
  Send,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import { CampaignSummaryCard } from "@/features/campaigns/components/campaign-summary-card";
import {
  resolveCurrentUserSession,
} from "@/features/auth/client-session";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import { getProductHomeHref } from "@/features/auth/utils";
import {
  creatorCampaignModes,
  type CampaignMode,
  type CreatorCampaign,
} from "@/features/campaigns/data";
import { fromCampaignRecordToCreatorCampaign } from "@/features/campaigns/campaign-api-mappers";
import {
  useRepostCampaignMutation,
  useSearchCampaignsQuery,
  useShareCampaignMutation,
  useToggleCampaignLikeMutation,
} from "@/redux/features/campaigns/campaignApi";
import { cn } from "@/lib/utils";

type CampaignsState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

type CampaignEngagementOverride = Pick<CreatorCampaign, "engagement" | "viewerState">;

function resolveCampaignEngagement(card: CreatorCampaign) {
  return card.engagement ?? { likes: 0, shares: 0, reposts: 0 };
}

function resolveCampaignViewerState(card: CreatorCampaign) {
  return card.viewerState ?? { liked: false, reposted: false };
}

function getCampaignFeedErrorMessage(error: unknown) {
  const status = (error as { status?: number | string } | undefined)?.status;

  if (status === 404) {
    return "Live campaigns are not available right now. Please try again shortly.";
  }

  const message = (error as { data?: { message?: string } } | undefined)?.data?.message;
  if (!message) {
    return "We could not load live campaigns right now. Please try again.";
  }

  if (/cannot get\s+\/api\//i.test(message) || /not found/i.test(message)) {
    return "Live campaigns are not available right now. Please try again shortly.";
  }

  return message;
}

function CampaignsStatePage({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-12 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <section className="space-y-6">
            <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
              {eyebrow}
            </div>
            <div className="space-y-4">
              <h1 className="font-heading max-w-2xl text-5xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-6xl">
                {title}
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                {description}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">{actions}</div>
          </section>

          <section className="grid gap-4 rounded-[2.3rem] border border-slate-200/70 bg-white/80 p-5 shadow-[0_40px_120px_rgba(2,6,23,0.35)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] sm:grid-cols-2">
            {[
              {
                label: "Compact feed",
                title: "The listing card stays small so creators can scan more campaigns without feeling boxed into a job board.",
              },
              {
                label: "Full brief",
                title: "Every campaign opens into a details page with product, deliverables, paid filters, and brand rules.",
              },
              {
                label: "Paid controls",
                title: "Location, niche, min followers, and applicant caps turn into premium brand routing controls.",
              },
              {
                label: "CTA",
                title: "Send interest stays prominent from both the feed card and the campaign details page.",
              },
            ].map((item) => (
              <article key={item.label} className="rounded-[1.7rem] app-deep-card p-5">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                  {item.label}
                </p>
                <p className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                  {item.title}
                </p>
              </article>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}

function CampaignEngagementButton({
  label,
  active = false,
  icon,
  onClick,
}: {
  label: string;
  active?: boolean;
  icon: ReactNode;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      size="icon-sm"
      variant="ghost"
      aria-label={label}
      title={label}
      className={cn(
        "h-8 w-8 rounded-full border border-slate-200/70 bg-white/84 text-slate-600 hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.1] dark:hover:text-white",
        active &&
          "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-300/20 dark:bg-sky-400/12 dark:text-sky-100",
      )}
      onClick={onClick}
    >
      {icon}
    </Button>
  );
}

function CreatorCampaignCardView({
  card,
  isInterested,
  onToggleInterest,
  onToggleLike,
  onShare,
  onRepost,
}: {
  card: CreatorCampaign;
  isInterested: boolean;
  onToggleInterest: (id: string) => void;
  onToggleLike: (card: CreatorCampaign) => void;
  onShare: (card: CreatorCampaign) => void;
  onRepost: (card: CreatorCampaign) => void;
}) {
  const viewerState = resolveCampaignViewerState(card);

  return (
    <CampaignSummaryCard
      card={card}
      secondaryAction={
        <div className="flex flex-wrap items-center gap-1.5">
          <CampaignEngagementButton
            label="Like campaign"
            active={viewerState.liked}
            icon={<Heart className={cn("size-4", viewerState.liked && "fill-current")} />}
            onClick={() => onToggleLike(card)}
          />
          <CampaignEngagementButton
            label="Repost campaign"
            active={viewerState.reposted}
            icon={<Repeat2 className="size-4" />}
            onClick={() => onRepost(card)}
          />
          <CampaignEngagementButton
            label="Share campaign"
            icon={<Send className="size-4" />}
            onClick={() => onShare(card)}
          />
          <Button
            asChild
            size="sm"
            variant="ghost"
            className="h-8 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
          >
            <Link href={`/campaigns/campaign-details/${card.id}`}>View details</Link>
          </Button>
        </div>
      }
      primaryAction={
        <Button
          size="sm"
          className={cn(
            "h-8 rounded-full px-3 text-xs font-semibold shadow-sm hover:opacity-95",
            isInterested
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/18 dark:text-emerald-100"
              : "bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100",
          )}
          onClick={() => onToggleInterest(card.id)}
        >
          {isInterested ? (
            <>
              <CheckCircle2 className="size-4" />
              Interest sent
            </>
          ) : (
            <>
              Send interest
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      }
    />
  );
}

function CampaignFilterSidebar({
  activeMode,
  campaigns,
  filteredCount,
  onModeChange,
}: {
  activeMode: CampaignMode;
  campaigns: CreatorCampaign[];
  filteredCount: number;
  onModeChange: (mode: CampaignMode) => void;
}) {
  return (
    <aside className="rounded-[1rem] border border-slate-200/70 bg-white/80 p-2.5 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] lg:sticky lg:top-20">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            Filters
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
            {filteredCount} campaigns
          </p>
        </div>
        <span className="rounded-full border border-cyan-200/70 bg-cyan-50 px-2 py-1 text-[0.68rem] font-semibold text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/10 dark:text-cyan-100">
          Live
        </span>
      </div>

      <div className="space-y-1.5">
        {creatorCampaignModes.map((mode) => {
          const count = campaigns.filter((card) => card.modes.includes(mode.value)).length;
          const active = activeMode === mode.value;

          return (
            <button
              key={mode.value}
              type="button"
              onClick={() => {
                startTransition(() => {
                  onModeChange(mode.value);
                });
              }}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-1.5 text-left text-xs transition",
                active
                  ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50"
                  : "border-transparent text-slate-600 hover:border-slate-200/70 hover:bg-white/70 hover:text-slate-950 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.06] dark:hover:text-white",
              )}
            >
              <span className="font-semibold">{mode.label}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[0.68rem] text-slate-500 dark:bg-white/[0.07] dark:text-slate-300">
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}

function CreatorCampaignView({
  campaigns,
  activeMode,
  interestedIds,
  onModeChange,
  onToggleInterest,
  onToggleLike,
  onShare,
  onRepost,
}: {
  campaigns: CreatorCampaign[];
  activeMode: CampaignMode;
  interestedIds: Set<string>;
  onModeChange: (mode: CampaignMode) => void;
  onToggleInterest: (id: string) => void;
  onToggleLike: (card: CreatorCampaign) => void;
  onShare: (card: CreatorCampaign) => void;
  onRepost: (card: CreatorCampaign) => void;
}) {
  const activeModeMeta =
    creatorCampaignModes.find((mode) => mode.value === activeMode) ??
    creatorCampaignModes[0];

  const filteredCampaigns = useMemo(
    () => campaigns.filter((card) => card.modes.includes(activeMode)),
    [activeMode, campaigns],
  );

  return (
    <div className="grid gap-4 py-4 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
      <CampaignFilterSidebar
        activeMode={activeMode}
        campaigns={campaigns}
        filteredCount={filteredCampaigns.length}
        onModeChange={onModeChange}
      />

      <section className="min-w-0 space-y-4">
        <div className="rounded-[1rem] border border-slate-200/70 bg-white/75 px-3.5 py-2.5 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            Campaign feed
          </p>
          <div className="mt-1 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-heading text-xl font-semibold tracking-[-0.035em] text-slate-950 dark:text-white">
              {activeModeMeta.label}
            </h2>
            <p className="line-clamp-1 max-w-xl text-xs leading-5 text-slate-600 dark:text-slate-300">
              {activeModeMeta.description}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {filteredCampaigns.length ? (
            filteredCampaigns.map((card) => (
              <CreatorCampaignCardView
                key={card.id}
                card={card}
                isInterested={interestedIds.has(card.id)}
                onToggleInterest={onToggleInterest}
                onToggleLike={onToggleLike}
                onShare={onShare}
                onRepost={onRepost}
              />
            ))
          ) : (
            <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/80 p-6 text-center shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-cyan-700/80 dark:text-cyan-100/80">
                No campaigns
              </p>
              <h3 className="font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                Try another filter.
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Each view uses a different visibility rule.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export function CampaignsPage() {
  const router = useRouter();
  const [state, setState] = useState<CampaignsState>({ status: "loading" });
  const [activeMode, setActiveMode] = useState<CampaignMode>("FOR_YOU");
  const [interestedIds, setInterestedIds] = useState<Set<string>>(new Set());
  const [campaignOverrides, setCampaignOverrides] = useState<
    Record<string, CampaignEngagementOverride>
  >({});
  const {
    data: searchResult,
    isLoading: isCampaignsLoading,
    error: campaignsError,
  } = useSearchCampaignsQuery(
    { page: 1, limit: 24, status: "OPEN" },
    { skip: state.status !== "ready" },
  );
  const [toggleCampaignLike] = useToggleCampaignLikeMutation();
  const [shareCampaign] = useShareCampaignMutation();
  const [repostCampaign] = useRepostCampaignMutation();
  const remoteCampaigns = useMemo(
    () => (searchResult?.data ?? []).map(fromCampaignRecordToCreatorCampaign),
    [searchResult],
  );
  const campaigns = useMemo(
    () =>
      remoteCampaigns.map((campaign) => ({
        ...campaign,
        ...campaignOverrides[campaign.id],
      })),
    [campaignOverrides, remoteCampaigns],
  );

  function updateCampaignOverride(
    id: string,
    updater: (card: CreatorCampaign) => CampaignEngagementOverride,
  ) {
    const base = campaigns.find((campaign) => campaign.id === id);

    if (!base) {
      return;
    }

    setCampaignOverrides((current) => ({
      ...current,
      [id]: updater({
        ...base,
        ...current[id],
      }),
    }));
  }

  async function handleToggleCampaignLike(card: CreatorCampaign) {
    const previousEngagement = resolveCampaignEngagement(card);
    const previousViewerState = resolveCampaignViewerState(card);
    const nextLiked = !previousViewerState.liked;

    updateCampaignOverride(card.id, (current) => ({
      engagement: {
        ...resolveCampaignEngagement(current),
        likes: Math.max(0, previousEngagement.likes + (nextLiked ? 1 : -1)),
      },
      viewerState: {
        ...resolveCampaignViewerState(current),
        liked: nextLiked,
      },
    }));

    try {
      const result = await toggleCampaignLike(card.id).unwrap();
      updateCampaignOverride(card.id, (current) => ({
        engagement: {
          ...resolveCampaignEngagement(current),
          likes: result.count,
        },
        viewerState: {
          ...resolveCampaignViewerState(current),
          liked: result.active,
        },
      }));
    } catch {
      updateCampaignOverride(card.id, () => ({
        engagement: previousEngagement,
        viewerState: previousViewerState,
      }));
    }
  }

  async function handleShareCampaign(card: CreatorCampaign) {
    const previousEngagement = resolveCampaignEngagement(card);
    const previousViewerState = resolveCampaignViewerState(card);

    updateCampaignOverride(card.id, (current) => ({
      engagement: {
        ...resolveCampaignEngagement(current),
        shares: previousEngagement.shares + 1,
      },
      viewerState: resolveCampaignViewerState(current),
    }));

    try {
      const result = await shareCampaign(card.id).unwrap();
      updateCampaignOverride(card.id, (current) => ({
        engagement: {
          ...resolveCampaignEngagement(current),
          shares: result.shareCount,
        },
        viewerState: resolveCampaignViewerState(current),
      }));
    } catch {
      updateCampaignOverride(card.id, () => ({
        engagement: previousEngagement,
        viewerState: previousViewerState,
      }));
    }
  }

  async function handleRepostCampaign(card: CreatorCampaign) {
    const previousEngagement = resolveCampaignEngagement(card);
    const previousViewerState = resolveCampaignViewerState(card);

    if (previousViewerState.reposted) {
      return;
    }

    updateCampaignOverride(card.id, (current) => ({
      engagement: {
        ...resolveCampaignEngagement(current),
        reposts: previousEngagement.reposts + 1,
      },
      viewerState: {
        ...resolveCampaignViewerState(current),
        reposted: true,
      },
    }));

    try {
      const result = await repostCampaign(card.id).unwrap();
      const repostCount =
        typeof result.repostCount === "number" ? result.repostCount : undefined;

      if (repostCount !== undefined) {
        updateCampaignOverride(card.id, (current) => ({
          engagement: {
            ...resolveCampaignEngagement(current),
            reposts: repostCount,
          },
          viewerState: resolveCampaignViewerState(current),
        }));
      }
    } catch {
      updateCampaignOverride(card.id, () => ({
        engagement: previousEngagement,
        viewerState: previousViewerState,
      }));
    }
  }

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const current = await resolveCurrentUserSession();

        if (!current) {
          if (active) {
            setState({ status: "unauthenticated" });
          }
          return;
        }

        if (current.user.systemRole !== "CREATOR") {
          if (active) {
            setState({ status: "redirecting" });
          }

          startTransition(() => {
            router.replace(getProductHomeHref());
          });
          return;
        }

        if (active) {
          setState({
            status: "ready",
            session: current.session,
            user: current.user,
          });
        }
      } catch (error) {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "We could not open campaigns right now. Please try again.",
          });
        }
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [router]);

  if (state.status === "loading") {
    return (
      <CampaignsStatePage
        eyebrow="Campaign market"
        title="Opening campaigns..."
        description="We are checking the session and loading the creator-aware campaign surface."
        actions={null}
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <CampaignsStatePage
        eyebrow="Campaign market"
        title="Routing you into onboarding..."
        description="Campaign discovery depends on role context, so we are taking you to the right setup flow first."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <CampaignsStatePage
        eyebrow="Campaign market"
        title="Campaigns open after sign-in."
        description="This page depends on live role context and profile data, so it only opens with an authenticated session."
        actions={
          <>
            <Button
              className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
              onClick={() => router.push("/login")}
            >
              Sign in
            </Button>
            <Button
              variant="ghost"
              className="rounded-full border border-slate-200/70 bg-white/80 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
              onClick={() => router.push("/register")}
            >
              Create account
            </Button>
          </>
        }
      />
    );
  }

  if (state.status === "error") {
    return (
      <CampaignsStatePage
        eyebrow="Campaign market"
        title="We could not open campaigns."
        description={state.message}
        actions={
          <>
            <Button
              className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
              onClick={() => window.location.reload()}
            >
              Try again
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-full border border-slate-200/70 bg-white/80 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
            >
              <Link href={getProductHomeHref()}>Go to Discover</Link>
            </Button>
          </>
        }
      />
    );
  }

  if (state.status === "ready" && campaignsError) {
    const message = getCampaignFeedErrorMessage(campaignsError);
    return (
      <CampaignsStatePage
        eyebrow="Campaign market"
        title="We could not load live campaigns."
        description={message}
        actions={
          <Button
            className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
            onClick={() => window.location.reload()}
          >
            Try again
          </Button>
        }
      />
    );
  }

  if (state.status === "ready" && isCampaignsLoading && campaigns.length === 0) {
    return (
      <CampaignsStatePage
        eyebrow="Campaign market"
        title="Loading live campaigns..."
        description="We are pulling the latest creator-visible campaigns from the server."
        actions={null}
      />
    );
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-violet-400/12 blur-3xl" />

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <CreatorCampaignView
          campaigns={campaigns}
          activeMode={activeMode}
          interestedIds={interestedIds}
          onModeChange={setActiveMode}
          onToggleLike={(card) => void handleToggleCampaignLike(card)}
          onShare={(card) => void handleShareCampaign(card)}
          onRepost={(card) => void handleRepostCampaign(card)}
          onToggleInterest={(id) => {
            setInterestedIds((current) => {
              const next = new Set(current);
              if (next.has(id)) {
                next.delete(id);
              } else {
                next.add(id);
              }
              return next;
            });
          }}
        />
      </div>
    </main>
  );
}
