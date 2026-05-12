"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Camera,
  Info,
  Link2,
  MessageSquare,
  PlaySquare,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  useBeginConnectMutation,
  useGetConnectionsQuery,
  type SocialPlatformSlug,
} from "@/redux/features/social/socialApi";

const SOCIAL_PROFILES = [
  {
    platformKey: "YOUTUBE",
    platform: "YouTube",
    icon: PlaySquare,
    color: "text-red-500",
    slug: "youtube" as const,
    description: "Verify channel ownership, subscribers, and recent video engagement.",
  },
  {
    platformKey: "INSTAGRAM",
    platform: "Instagram",
    icon: Camera,
    color: "text-pink-600",
    slug: "instagram" as const,
    description: "Connect your Instagram account to sync audience and post-level signals.",
  },
  {
    platformKey: "FACEBOOK",
    platform: "Facebook",
    icon: MessageSquare,
    color: "text-blue-600",
    slug: "facebook" as const,
    description: "Link your Facebook account so Tierloom can verify account trust signals.",
  },
];

type SocialVerificationProps = {
  isOwner: boolean;
};

export function SocialVerification({ isOwner }: SocialVerificationProps) {
  const { data: connections = [] } = useGetConnectionsQuery(undefined, {
    skip: !isOwner,
  });
  const [beginConnect, { isLoading: isConnecting }] = useBeginConnectMutation();
  const [activePlatform, setActivePlatform] = useState<SocialPlatformSlug | null>(null);
  const [connectError, setConnectError] = useState<string | null>(null);

  async function handleConnect(platform: SocialPlatformSlug, platformLabel: string) {
    setConnectError(null);
    setActivePlatform(platform);

    try {
      const result = await beginConnect(platform).unwrap();
      window.location.assign(result.url);
    } catch {
      setConnectError(
        `We could not start the ${platformLabel} OAuth flow. Please try again from the connections page.`,
      );
      setActivePlatform(null);
    }
  }

  return (
    <section>
      <div className="mb-6 px-1">
        <h2 className="profile-section-title font-heading text-2xl font-semibold text-slate-900 dark:text-white">
          Verified Networks
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Platform presence connected via direct OAuth sync.
        </p>
      </div>

      {/* Owner instruction notice */}
      {isOwner && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-cyan-200/60 bg-cyan-50/60 p-4 dark:border-cyan-900/30 dark:bg-cyan-950/20">
          <Info className="mt-0.5 size-5 shrink-0 text-cyan-600 dark:text-cyan-400" />
          <div className="space-y-2">
            <p className="text-sm font-semibold text-cyan-800 dark:text-cyan-300">
              Connect your social accounts to verify your reach
            </p>
            <p className="text-sm text-cyan-700/80 dark:text-cyan-400/80">
              Social account connections are done via OAuth — Tierloom never stores your passwords.
              Once connected, follower counts, engagement rates, and sync status update automatically.
              This data is also used to power the Audience Insight section.
            </p>
            <div className="mt-1 flex flex-wrap gap-2">
              {SOCIAL_PROFILES.map((profile) => {
                const connection = connections.find(
                  (item) => item.platform === profile.platformKey,
                );

                return (
                  <Button
                    key={profile.platform}
                    size="sm"
                    variant="outline"
                    className="rounded-full border-cyan-300 bg-white text-cyan-700 hover:bg-cyan-50"
                    onClick={() => handleConnect(profile.slug, profile.platform)}
                    disabled={isConnecting}
                  >
                    <Link2 className="mr-1.5 size-3.5" />
                    {activePlatform === profile.slug && isConnecting
                      ? `Opening ${profile.platform} OAuth…`
                      : connection
                        ? `Reconnect ${profile.platform}`
                        : `Connect ${profile.platform}`}
                  </Button>
                );
              })}
              <Button
                asChild
                size="sm"
                variant="outline"
                className="rounded-full border-cyan-300 bg-white text-cyan-700 hover:bg-cyan-50"
              >
                <Link href="/profile/connections">
                  Open connections workspace
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>
            {connectError ? (
              <p className="text-sm font-medium text-rose-600 dark:text-rose-300">
                {connectError}
              </p>
            ) : null}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SOCIAL_PROFILES.map((profile) => {
          const Icon = profile.icon;
          const connection = connections.find(
            (item) => item.platform === profile.platformKey,
          );

          return (
            <div
              key={profile.platform}
              className="rounded-2xl border border-slate-100 bg-slate-50 p-5 transition-all dark:border-slate-800 dark:bg-slate-900/40"
            >
              <div className="mb-4 flex items-center justify-between">
                <div
                  className={`rounded-xl border border-slate-100 bg-white p-2 shadow-sm ${profile.color}`}
                >
                  <Icon className="size-5" />
                </div>
                {connection ? (
                  <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-sm font-medium text-emerald-700">
                    Connected
                  </span>
                ) : (
                  <span className="rounded border border-slate-200 px-2 py-0.5 text-sm font-medium text-slate-400">
                    Not connected
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-[20px] font-semibold text-slate-900 dark:text-white">
                  {profile.platform}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {connection
                    ? `Connected as @${connection.handle}. Manage sync status from the connections workspace.`
                    : profile.description}
                </p>
              </div>

              {isOwner && (
                <Button
                  variant="outline"
                  className="mt-4 w-full rounded-xl border-slate-200 bg-white text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  onClick={() => handleConnect(profile.slug, profile.platform)}
                  disabled={isConnecting}
                >
                  {activePlatform === profile.slug && isConnecting
                    ? `Opening ${profile.platform} OAuth…`
                    : connection
                      ? `Reconnect ${profile.platform}`
                      : `Connect ${profile.platform}`}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
