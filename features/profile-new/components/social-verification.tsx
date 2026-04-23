"use client";

import { useState } from "react";
import {
  Briefcase,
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
} from "@/redux/features/social/socialApi";

const SOCIAL_PROFILES = [
  {
    platform: "YouTube",
    icon: PlaySquare,
    color: "text-red-500",
    slug: "youtube" as const,
  },
  {
    platform: "LinkedIn",
    icon: Briefcase,
    color: "text-blue-600",
  },
  {
    platform: "Twitter / X",
    icon: MessageSquare,
    color: "text-slate-900 dark:text-slate-100",
  },
  {
    platform: "Instagram",
    icon: Camera,
    color: "text-pink-600",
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
  const [connectError, setConnectError] = useState<string | null>(null);

  const youtubeConnection = connections.find(
    (connection) => connection.platform === "YOUTUBE",
  );

  async function handleYouTubeConnect() {
    setConnectError(null);

    try {
      const result = await beginConnect("youtube").unwrap();
      window.location.assign(result.url);
    } catch {
      setConnectError(
        "We could not start the YouTube OAuth flow. Please try again from the connections page.",
      );
    }
  }

  return (
    <section>
      <div className="mb-6 px-1">
        <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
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
            <Button
              size="sm"
              variant="outline"
              className="mt-1 rounded-full border-cyan-300 bg-white text-cyan-700 hover:bg-cyan-50"
              onClick={handleYouTubeConnect}
              disabled={isConnecting}
            >
              <Link2 className="mr-1.5 size-3.5" />
              {isConnecting ? "Opening YouTube OAuth…" : "Connect YouTube"}
            </Button>
            {connectError ? (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-300">
                {connectError}
              </p>
            ) : null}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SOCIAL_PROFILES.map((profile) => {
          const Icon = profile.icon;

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
                {profile.slug === "youtube" && youtubeConnection ? (
                  <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                    Connected
                  </span>
                ) : (
                  <span className="rounded border border-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                    Not connected
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {profile.platform}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {profile.slug === "youtube" && youtubeConnection
                    ? `Connected as @${youtubeConnection.handle}.`
                    : "Connect to sync followers and engagement."}
                </p>
              </div>

              {isOwner && (
                <button
                  onClick={
                    profile.slug === "youtube"
                      ? handleYouTubeConnect
                      : () => undefined
                  }
                  disabled={profile.slug !== "youtube" || isConnecting}
                  className="mt-4 w-full rounded-xl border border-slate-200 bg-white py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  {profile.slug === "youtube"
                    ? isConnecting
                      ? "Opening YouTube OAuth…"
                      : youtubeConnection
                        ? "Reconnect YouTube"
                        : "Connect YouTube"
                    : `Connect ${profile.platform} soon`}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
