"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Link2,
  PlaySquare,
  RefreshCw,
  Trash2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  useBeginConnectMutation,
  useDisconnectConnectionMutation,
  useGetConnectionsQuery,
  useSyncConnectionMutation,
  type SocialConnection,
  type SocialPlatform,
  type SocialPlatformSlug,
} from "@/redux/features/social/socialApi";

type CallbackStatus = "success" | "error" | null;

type SocialConnectionsPageProps = {
  callback: {
    status: CallbackStatus;
    platform: string | null;
    handle: string | null;
    reason: string | null;
  };
};

type PlatformPresentation = {
  label: string;
  badgeClassName: string;
};

const PLATFORM_META: Record<string, PlatformPresentation> = {
  YOUTUBE: {
    label: "YouTube",
    badgeClassName:
      "border-red-200 bg-red-50 text-red-700 dark:border-red-950 dark:bg-red-950/30 dark:text-red-200",
  },
  INSTAGRAM: {
    label: "Instagram",
    badgeClassName:
      "border-pink-200 bg-pink-50 text-pink-700 dark:border-pink-950 dark:bg-pink-950/30 dark:text-pink-200",
  },
  FACEBOOK: {
    label: "Facebook",
    badgeClassName:
      "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-950 dark:bg-blue-950/30 dark:text-blue-200",
  },
  TWITTER_X: {
    label: "Twitter / X",
    badgeClassName:
      "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200",
  },
};

const CONNECTABLE_PLATFORMS: Array<{
  slug: SocialPlatformSlug;
  platformKey: keyof typeof PLATFORM_META;
  label: string;
  description: string;
}> = [
  {
    slug: "youtube",
    platformKey: "YOUTUBE",
    label: "YouTube",
    description: "Verify channel ownership, subscribers, and video engagement via Google OAuth.",
  },
  {
    slug: "instagram",
    platformKey: "INSTAGRAM",
    label: "Instagram",
    description: "Sync profile presence and roll up audience signals from your connected account.",
  },
  {
    slug: "facebook",
    platformKey: "FACEBOOK",
    label: "Facebook",
    description: "Bring in page-level reach and connected audience trust signals for review.",
  },
  {
    slug: "twitter",
    platformKey: "TWITTER_X",
    label: "Twitter / X",
    description: "Verify handle ownership and keep profile metrics current from the official API.",
  },
];

function resolvePlatformKey(
  platform: SocialPlatform | string | null | undefined,
): keyof typeof PLATFORM_META | null {
  if (!platform) return null;

  switch (platform.toUpperCase()) {
    case "YOUTUBE":
      return "YOUTUBE";
    case "INSTAGRAM":
      return "INSTAGRAM";
    case "FACEBOOK":
      return "FACEBOOK";
    case "TWITTER":
    case "X":
    case "TWITTER_X":
      return "TWITTER_X";
    default:
      return null;
  }
}

function getPlatformPresentation(platform: SocialPlatform | string | null | undefined): PlatformPresentation {
  const normalizedPlatform = resolvePlatformKey(platform);

  if (!platform) {
    return {
      label: "Social",
      badgeClassName:
        "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200",
    };
  }

  return (
    (normalizedPlatform ? PLATFORM_META[normalizedPlatform] : null) ?? {
      label: toTitleCase(platform),
      badgeClassName:
        "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200",
    }
  );
}

function formatCompactNumber(value: number | null | undefined) {
  if (value == null) return "—";

  return new Intl.NumberFormat("en-US", {
    notation: value >= 1000 ? "compact" : "standard",
    maximumFractionDigits: value >= 1000 ? 1 : 0,
  }).format(value);
}

function formatPercent(value: number | null | undefined) {
  if (value == null) return "—";
  return `${value.toFixed(value >= 10 ? 1 : 2)}%`;
}

function formatDateTime(value: string | null) {
  if (!value) return "Not synced yet";

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function toTitleCase(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatReason(reason: string | null) {
  if (!reason) return "The provider did not complete the OAuth exchange.";
  if (reason === "exchange_failed") {
    return "Tierloom reached the provider, but the token exchange failed. Try the connection again.";
  }
  if (reason === "access_denied") {
    return "The provider denied access before the account could be linked.";
  }
  if (reason === "unsupported_platform") {
    return "This provider is not currently supported by the backend connection module.";
  }

  return toTitleCase(reason);
}

function extractErrorMessage(error: unknown) {
  if (
    error &&
    typeof error === "object" &&
    "data" in error &&
    error.data &&
    typeof error.data === "object" &&
    "message" in error.data
  ) {
    const message = error.data.message;

    if (Array.isArray(message)) {
      return message.join(", ");
    }

    if (typeof message === "string") {
      return message;
    }
  }

  return "We could not start the OAuth flow. Please try again.";
}

function getVerificationTone(status: SocialConnection["verificationStatus"]) {
  switch (status) {
    case "VERIFIED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-200";
    case "PENDING":
      return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-950 dark:bg-amber-950/30 dark:text-amber-200";
    case "REJECTED":
    case "EXPIRED":
      return "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-950 dark:bg-rose-950/30 dark:text-rose-200";
    default:
      return "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200";
  }
}

function getSyncTone(status: SocialConnection["syncStatus"]) {
  switch (status) {
    case "SUCCESS":
      return "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-950 dark:bg-cyan-950/30 dark:text-cyan-200";
    case "PENDING":
    case "RATE_LIMITED":
      return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-950 dark:bg-amber-950/30 dark:text-amber-200";
    case "ERROR":
    case "TOKEN_EXPIRED":
      return "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-950 dark:bg-rose-950/30 dark:text-rose-200";
    default:
      return "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200";
  }
}

function CallbackNotice({ callback }: { callback: SocialConnectionsPageProps["callback"] }) {
  if (!callback.status) return null;

  const platformLabel = getPlatformPresentation(callback.platform).label;

  if (callback.status === "success") {
    return (
      <section className="rounded-[2rem] border border-emerald-200/80 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-emerald-950/60 dark:bg-white/[0.04]">
        <div className="flex items-start gap-4">
          <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200">
            <CheckCircle2 className="size-6" />
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-200">
                Connection complete
              </Badge>
              <Badge className={getPlatformPresentation(callback.platform).badgeClassName}>
                {platformLabel}
              </Badge>
            </div>
            <h1 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white sm:text-4xl">
              {platformLabel} is now linked to your Tierloom profile.
            </h1>
            <p className="max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              {callback.handle
                ? `The account @${callback.handle} has been connected successfully.`
                : "The provider returned successfully and your account has been connected."}{" "}
              You can sync fresh analytics below or head back to your profile workspace.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-[2rem] border border-rose-200/80 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-rose-950/60 dark:bg-white/[0.04]">
      <div className="flex items-start gap-4">
        <div className="rounded-2xl bg-rose-100 p-3 text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
          <AlertCircle className="size-6" />
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-950 dark:bg-rose-950/30 dark:text-rose-200">
              Connection error
            </Badge>
            {callback.platform ? (
              <Badge className={getPlatformPresentation(callback.platform).badgeClassName}>
                {platformLabel}
              </Badge>
            ) : null}
          </div>
          <h1 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white sm:text-4xl">
            The social connection did not complete.
          </h1>
          <p className="max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            {formatReason(callback.reason)}
          </p>
        </div>
      </div>
    </section>
  );
}

function ConnectionMetric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 dark:border-white/10 dark:bg-white/[0.03]">
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
        {value}
      </p>
    </div>
  );
}

export function SocialConnectionsPage({ callback }: SocialConnectionsPageProps) {
  const {
    data: connections = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetConnectionsQuery();
  const [beginConnect, { isLoading: isBeginningConnect }] = useBeginConnectMutation();
  const [syncConnection, { isLoading: isSyncing }] = useSyncConnectionMutation();
  const [disconnectConnection, { isLoading: isDisconnecting }] =
    useDisconnectConnectionMutation();
  const [activePlatform, setActivePlatform] = useState<SocialPlatformSlug | null>(null);
  const [activeConnectionId, setActiveConnectionId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const connectedPlatforms = useMemo(
    () => new Set(connections.map((connection) => connection.platform)),
    [connections],
  );

  async function handleConnect(platform: SocialPlatformSlug) {
    setActionError(null);
    setActivePlatform(platform);

    try {
      const result = await beginConnect(platform).unwrap();
      window.location.assign(result.url);
    } catch (error) {
      setActionError(extractErrorMessage(error));
      setActivePlatform(null);
    }
  }

  async function handleSync(connectionId: string) {
    setActionError(null);
    setActiveConnectionId(connectionId);

    try {
      await syncConnection(connectionId).unwrap();
    } catch {
      setActionError("The sync request failed. Please retry in a moment.");
    } finally {
      setActiveConnectionId(null);
    }
  }

  async function handleDisconnect(connection: SocialConnection) {
    const confirmed = window.confirm(
      `Disconnect ${getPlatformPresentation(connection.platform).label} from @${connection.handle}?`,
    );

    if (!confirmed) return;

    setActionError(null);
    setActiveConnectionId(connection.id);

    try {
      await disconnectConnection(connection.id).unwrap();
    } catch {
      setActionError("The disconnect request failed. Please try again.");
    } finally {
      setActiveConnectionId(null);
    }
  }

  return (
    <main className="app-shell min-h-screen pb-20">
      <div className="app-shell-overlay pointer-events-none" />
      <div className="app-shell-grid pointer-events-none" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <section className="grid gap-6 rounded-[2.5rem] border border-slate-200/70 bg-white/80 p-6 shadow-[0_40px_120px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-5">
            <div className="inline-flex rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
              Social connections
            </div>
            <div className="space-y-3">
              <h1 className="font-heading max-w-3xl text-4xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-5xl">
                Connect verified social accounts and keep your profile trust layer current.
              </h1>
              <p className="max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300">
                This workspace follows the backend OAuth flow in{" "}
                <code>server/src/modules/social-connections</code>: start the provider redirect,
                come back here with the callback result, then sync or disconnect linked accounts.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                className="rounded-full bg-slate-950 px-4 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                onClick={() => handleConnect("youtube")}
                disabled={isBeginningConnect}
              >
                <PlaySquare className="size-4" />
                {activePlatform === "youtube" && isBeginningConnect
                  ? "Opening Google OAuth…"
                  : "Connect YouTube"}
              </Button>
              <Button asChild variant="outline" className="rounded-full px-4">
                <Link href="/profile-new">
                  Return to profile view
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>

          <section className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            <div className="app-deep-card rounded-[1.8rem] border border-slate-200/60 p-5 dark:border-slate-800">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                Linked accounts
              </p>
              <p className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                {connections.length}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Accounts currently available for sync and verification signals.
              </p>
            </div>
            <div className="app-deep-card rounded-[1.8rem] border border-slate-200/60 p-5 dark:border-slate-800">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                Providers live
              </p>
              <p className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                {CONNECTABLE_PLATFORMS.length}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                YouTube, Instagram, Facebook, and Twitter / X are backed by the server module.
              </p>
            </div>
            <div className="app-deep-card rounded-[1.8rem] border border-slate-200/60 p-5 dark:border-slate-800">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                Data hygiene
              </p>
              <p className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                OAuth
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Tierloom stores tokens, not platform passwords, and reuses them for sync jobs.
              </p>
            </div>
          </section>
        </section>

        <CallbackNotice callback={callback} />

        {actionError ? (
          <section className="rounded-[1.8rem] border border-rose-200/80 bg-rose-50/80 px-5 py-4 text-sm text-rose-700 dark:border-rose-950 dark:bg-rose-950/20 dark:text-rose-200">
            {actionError}
          </section>
        ) : null}

        <section className="grid gap-4 lg:grid-cols-2">
          {CONNECTABLE_PLATFORMS.map((platform) => {
            const alreadyConnected = connectedPlatforms.has(platform.platformKey);

            return (
              <article
                key={platform.slug}
                className="app-deep-card rounded-[1.9rem] border border-slate-200/60 p-6 shadow-sm dark:border-slate-800"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <Badge className={getPlatformPresentation(platform.platformKey).badgeClassName}>
                      {platform.label}
                    </Badge>
                    <h2 className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                      {platform.label}
                    </h2>
                    <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {platform.description}
                    </p>
                  </div>
                  <div
                    className={cn(
                      "rounded-2xl border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]",
                      alreadyConnected
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-200"
                        : "border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300",
                    )}
                  >
                    {alreadyConnected ? "Connected" : "Available"}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Button
                    className="rounded-full"
                    onClick={() => handleConnect(platform.slug)}
                    disabled={isBeginningConnect}
                  >
                    <Link2 className="size-4" />
                    {activePlatform === platform.slug && isBeginningConnect
                      ? "Opening…"
                      : alreadyConnected
                        ? `Reconnect ${platform.label}`
                        : `Connect ${platform.label}`}
                  </Button>
                </div>
              </article>
            );
          })}
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                Current connections
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Sync fresh analytics, review trust signals, or disconnect an account you no longer want linked.
              </p>
            </div>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw className={cn("size-4", isFetching ? "animate-spin" : "")} />
              Refresh list
            </Button>
          </div>

          {isLoading ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={index}
                  className="h-72 animate-pulse rounded-[2rem] border border-slate-200/70 bg-white/70 dark:border-white/10 dark:bg-white/[0.04]"
                />
              ))}
            </div>
          ) : null}

          {!isLoading && isError ? (
            <div className="rounded-[1.8rem] border border-rose-200/80 bg-rose-50/80 px-5 py-4 text-sm text-rose-700 dark:border-rose-950 dark:bg-rose-950/20 dark:text-rose-200">
              We could not load your social connections right now.
            </div>
          ) : null}

          {!isLoading && !isError && connections.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/70 p-8 text-center dark:border-white/15 dark:bg-white/[0.03]">
              <p className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                No social accounts are connected yet.
              </p>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                Start with YouTube or any of the other supported providers above. Once linked, this page will show
                sync freshness, follower counts, and engagement rollups returned by the backend.
              </p>
            </div>
          ) : null}

          {!isLoading && !isError && connections.length > 0 ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {connections.map((connection) => {
                const platform = getPlatformPresentation(connection.platform);
                const impressionsOrViews = connection.impressionsAvg ?? connection.avgViews;

                return (
                  <article
                    key={connection.id}
                    className="app-deep-card rounded-[2rem] border border-slate-200/60 p-6 shadow-sm dark:border-slate-800"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge className={platform.badgeClassName}>{platform.label}</Badge>
                          <Badge className={getVerificationTone(connection.verificationStatus)}>
                            {toTitleCase(connection.verificationStatus)}
                          </Badge>
                          <Badge className={getSyncTone(connection.syncStatus)}>
                            {connection.syncStatus ? toTitleCase(connection.syncStatus) : "Not synced"}
                          </Badge>
                        </div>

                        <div>
                          <h3 className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                            @{connection.handle}
                          </h3>
                          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                            {connection.profileUrl ? (
                              <a
                                href={connection.profileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-cyan-700 hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200"
                              >
                                Open profile
                                <ExternalLink className="size-3.5" />
                              </a>
                            ) : (
                              "Connected via official OAuth."
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          className="rounded-full"
                          onClick={() => handleSync(connection.id)}
                          disabled={isSyncing || isDisconnecting}
                        >
                          <RefreshCw
                            className={cn(
                              "size-4",
                              activeConnectionId === connection.id && isSyncing ? "animate-spin" : "",
                            )}
                          />
                          {activeConnectionId === connection.id && isSyncing ? "Syncing…" : "Sync now"}
                        </Button>
                        <Button
                          variant="destructive"
                          className="rounded-full"
                          onClick={() => handleDisconnect(connection)}
                          disabled={isSyncing || isDisconnecting}
                        >
                          <Trash2 className="size-4" />
                          {activeConnectionId === connection.id && isDisconnecting ? "Disconnecting…" : "Disconnect"}
                        </Button>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                      <ConnectionMetric
                        label="Followers"
                        value={formatCompactNumber(connection.followersCount)}
                      />
                      <ConnectionMetric
                        label="Engagement"
                        value={formatPercent(connection.engagementRate)}
                      />
                      <ConnectionMetric
                        label={connection.impressionsAvg != null ? "Avg impressions" : "Avg views"}
                        value={formatCompactNumber(impressionsOrViews)}
                      />
                    </div>

                    <div className="mt-5 grid gap-4 rounded-[1.6rem] border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                        <span className="text-slate-500 dark:text-slate-400">Last synced</span>
                        <span className="font-medium text-slate-900 dark:text-white">
                          {formatDateTime(connection.lastSyncedAt)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                        <span className="text-slate-500 dark:text-slate-400">OAuth scopes</span>
                        <span className="font-medium text-slate-900 dark:text-white">
                          {connection.tokenScopes.length > 0
                            ? connection.tokenScopes.join(", ")
                            : "Not reported"}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
