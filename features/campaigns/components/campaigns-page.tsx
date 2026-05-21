"use client";

import {
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import {
  startTransition,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CampaignSummaryCard } from "@/features/campaigns/components/campaign-summary-card";
import {
  creatorCampaignModes,
  type CampaignMode,
  type CreatorCampaign,
} from "@/features/campaigns/data";
import { fromCampaignRecordToCreatorCampaign } from "@/features/campaigns/campaign-api-mappers";
import {
  type CampaignApplicationState,
  useApplyToCampaignMutation,
  useSearchCampaignsQuery,
} from "@/redux/features/campaigns/campaignApi";
import { cn } from "@/lib/utils";

const campaignApplicationStateByMode: Record<CampaignMode, CampaignApplicationState> = {
  FOR_YOU: "FOR_YOU",
  OPEN_CALL: "OPEN_CALL",
  PREMIUM_TARGETED: "PREMIUM_TARGETED",
  APPLIED: "APPLIED",
};

function resolveCampaignViewerState(card: CreatorCampaign) {
  return card.viewerState ?? { hasApplied: false };
}

function getApiErrorStatus(error: unknown) {
  const apiError = error as
    | { status?: number | string; data?: { statusCode?: number | string } }
    | undefined;

  const status = apiError?.status ?? apiError?.data?.statusCode;
  return typeof status === "string" ? Number(status) : status;
}

function getCampaignFeedErrorMessage(error: unknown) {
  const status = getApiErrorStatus(error);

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

          <section className="grid gap-4 rounded-[2.3rem] border border-slate-200/70 bg-white/80 p-5 backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] sm:grid-cols-2">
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

function CreatorCampaignCardView({
  card,
  isApplied,
  isSendingInterest,
  onSendInterest,
}: {
  card: CreatorCampaign;
  isApplied: boolean;
  isSendingInterest: boolean;
  onSendInterest: (card: CreatorCampaign) => void;
}) {
  return (
    <CampaignSummaryCard
      card={card}
      secondaryAction={
        <div className="flex flex-wrap items-center gap-1.5">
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
            "h-8 rounded-full px-3 text-xs font-semibold hover:opacity-95",
            isApplied
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/18 dark:text-emerald-100"
              : "bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100",
          )}
          disabled={isApplied || isSendingInterest}
          onClick={() => onSendInterest(card)}
        >
          {isApplied ? (
            <>
              <CheckCircle2 className="size-4" />
              Interest sent
            </>
          ) : isSendingInterest ? (
            "Sending..."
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

function CampaignViewSidebar({
  activeMode,
  campaignCount,
  onModeChange,
}: {
  activeMode: CampaignMode;
  campaignCount: number;
  onModeChange: (mode: CampaignMode) => void;
}) {
  return (
    <aside className="md:rounded-[1rem] md:border md:border-slate-200/70 md:bg-white/80 md:p-2.5 md:backdrop-blur-xl md:dark:border-white/10 md:dark:bg-white/[0.04] lg:sticky lg:top-20">
      <div className="mb-2 hidden items-center justify-between gap-3 md:flex">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            Views
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
            {campaignCount} campaigns
          </p>
        </div>
        <span className="rounded-full border border-cyan-200/70 bg-cyan-50 px-2 py-1 text-[0.68rem] font-semibold text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/10 dark:text-cyan-100">
          Live
        </span>
      </div>

      <div className="flex flex-wrap gap-2 md:block md:space-y-1.5">
        {creatorCampaignModes.map((mode) => {
          const active = activeMode === mode.value;

          return (
            <div
              key={mode.value}
              className={mode.value === "APPLIED" ? "md:border-t md:border-slate-200/70 md:pt-1.5 md:dark:border-white/10" : undefined}
            >
              <button
                type="button"
                onClick={() => {
                  startTransition(() => {
                    onModeChange(mode.value);
                  });
                }}
                className={cn(
                  "inline-flex items-center justify-center rounded-full border px-3 py-1.5 text-left text-xs transition md:flex md:w-full md:justify-between md:gap-3 md:rounded-xl",
                  active
                    ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50"
                    : "border-slate-200/70 bg-white/70 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-white/20 dark:hover:bg-white/[0.08] dark:hover:text-white md:border-transparent md:bg-transparent md:hover:border-slate-200/70 md:hover:bg-white/70 md:dark:border-transparent md:dark:bg-transparent md:dark:hover:border-white/10 md:dark:hover:bg-white/[0.06]",
                )}
              >
                <span className="font-semibold">{mode.label}</span>
              </button>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

function CreatorCampaignView({
  campaigns,
  campaignCount,
  activeMode,
  sendingInterestIds,
  onModeChange,
  onSendInterest,
}: {
  campaigns: CreatorCampaign[];
  campaignCount: number;
  activeMode: CampaignMode;
  sendingInterestIds: Set<string>;
  onModeChange: (mode: CampaignMode) => void;
  onSendInterest: (card: CreatorCampaign) => void;
}) {
  const activeModeMeta =
    creatorCampaignModes.find((mode) => mode.value === activeMode) ??
    creatorCampaignModes[0];

  const emptyTitle =
    activeMode === "APPLIED" ? "No applied campaigns yet." : "No campaigns in this view.";
  const emptyDescription =
    activeMode === "APPLIED"
      ? "Campaigns move here after you send interest."
      : "No campaigns match this view right now.";

  return (
    <div className="grid gap-3 py-3 md:gap-4 md:py-4 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
      <CampaignViewSidebar
        activeMode={activeMode}
        campaignCount={campaignCount}
        onModeChange={onModeChange}
      />

      <section className="min-w-0 space-y-4">
        <div className="hidden rounded-[1rem] border border-slate-200/70 bg-white/75 px-3.5 py-2.5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] md:block">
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

        <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {campaigns.length ? (
            campaigns.map((card) => (
              <CreatorCampaignCardView
                key={card.id}
                card={card}
                isApplied={
                  activeMode === "APPLIED" ||
                  resolveCampaignViewerState(card).hasApplied
                }
                isSendingInterest={sendingInterestIds.has(card.id)}
                onSendInterest={onSendInterest}
              />
            ))
          ) : (
            <div className="col-span-full rounded-[1.5rem] border border-slate-200/70 bg-white/80 p-6 text-center backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-cyan-700/80 dark:text-cyan-100/80">
                No campaigns
              </p>
              <h3 className="font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                {emptyTitle}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {emptyDescription}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function CampaignsLoadingView() {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-[68px] pt-[68px] md:pb-14 md:pt-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 py-4 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
          <aside className="rounded-[1rem] border border-slate-200/70 bg-white/80 p-2.5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-8 w-14 rounded-full" />
            </div>

            <div className="flex flex-col gap-2">
              <Skeleton className="h-9 w-full rounded-xl" />
              <Skeleton className="h-9 w-full rounded-xl" />
              <Skeleton className="h-9 w-full rounded-xl" />
              <div className="border-t border-slate-200/70 pt-2 dark:border-white/10">
                <Skeleton className="h-9 w-full rounded-xl" />
              </div>
            </div>
          </aside>

          <section className="min-w-0">
            <div className="rounded-[1rem] border border-slate-200/70 bg-white/75 px-3.5 py-2.5 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <Skeleton className="h-3 w-28" />
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <Skeleton className="h-7 w-36" />
                <Skeleton className="h-4 w-full max-w-xl" />
              </div>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <article
                  key={index}
                  className="flex min-h-[18.5rem] flex-col overflow-hidden rounded-[1.1rem] border border-slate-200/70 bg-white dark:border-white/10 dark:bg-slate-950"
                >
                  <Skeleton className="h-[4.8rem] rounded-none" />
                  <div className="flex items-start gap-2.5 px-3.5 pb-1 pt-3">
                    <Skeleton className="size-10 shrink-0 rounded-xl" />
                    <div className="flex flex-1 flex-col gap-2 pt-2">
                      <Skeleton className="h-3 w-28" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 px-3.5 pb-3 pt-2">
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-4/5" />
                    <Skeleton className="h-4 w-2/3" />
                    <div className="flex gap-2">
                      <Skeleton className="h-6 w-20 rounded-full" />
                      <Skeleton className="h-6 w-24 rounded-full" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-slate-100 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.06]">
                    <div className="flex items-center gap-2">
                      <Skeleton className="size-7 rounded-full" />
                      <div className="flex flex-col gap-2">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                    <Skeleton className="h-8 w-24 rounded-full" />
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export function CampaignsPage() {
  const [activeMode, setActiveMode] = useState<CampaignMode>("FOR_YOU");
  const [sendingInterestIds, setSendingInterestIds] = useState<Set<string>>(new Set());
  const applicationState = campaignApplicationStateByMode[activeMode];
  const campaignStatus = activeMode === "APPLIED" ? undefined : "OPEN";
  const {
    data: searchResult,
    isLoading: isCampaignsLoading,
    error: campaignsError,
  } = useSearchCampaignsQuery(
    { page: 1, limit: 24, status: campaignStatus, applicationState },
    { refetchOnMountOrArgChange: true },
  );
  const [applyToCampaign] = useApplyToCampaignMutation();
  const campaigns = useMemo(
    () => (searchResult?.data ?? []).map(fromCampaignRecordToCreatorCampaign),
    [searchResult],
  );
  const campaignCount = searchResult?.meta.total ?? campaigns.length;

  function showAppliedCampaigns() {
    startTransition(() => {
      setActiveMode("APPLIED");
    });
  }

  async function handleSendInterest(card: CreatorCampaign) {
    if (
      sendingInterestIds.has(card.id) ||
      resolveCampaignViewerState(card).hasApplied
    ) {
      return;
    }

    setSendingInterestIds((current) => {
      const next = new Set(current);
      next.add(card.id);
      return next;
    });

    try {
      await applyToCampaign({ campaignId: card.id }).unwrap();
      showAppliedCampaigns();
    } catch (error) {
      const status = getApiErrorStatus(error);
      if (status === 409) {
        showAppliedCampaigns();
      }
    } finally {
      setSendingInterestIds((current) => {
        if (!current.has(card.id)) {
          return current;
        }

        const next = new Set(current);
        next.delete(card.id);
        return next;
      });
    }
  }

  if (campaignsError) {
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

  if (isCampaignsLoading && campaigns.length === 0) {
    return <CampaignsLoadingView />;
  }

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl" />
      <div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-violet-400/12 blur-3xl" />

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-[68px] pt-[68px] md:pb-14 md:pt-4 sm:px-6 lg:px-8">
        <CreatorCampaignView
          campaigns={campaigns}
          campaignCount={campaignCount}
          activeMode={activeMode}
          sendingInterestIds={sendingInterestIds}
          onModeChange={setActiveMode}
          onSendInterest={(card) => void handleSendInterest(card)}
        />
      </div>
    </main>
  );
}
