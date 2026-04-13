"use client";

import {
  Briefcase,
  Camera,
  CheckCircle2,
  Info,
  Link2,
  MessageSquare,
  PlaySquare,
  RefreshCw,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const SOCIAL_PROFILES = [
  {
    platform: "YouTube",
    handle: "@elenarodriguez",
    icon: PlaySquare,
    followers: "1.2M",
    engagement: "6.4%",
    verified: true,
    lastSync: "2 hours ago",
    active: true,
    color: "text-red-500",
  },
  {
    platform: "LinkedIn",
    handle: "in/elenarodriguez",
    icon: Briefcase,
    followers: "425k",
    engagement: "4.8%",
    verified: true,
    lastSync: "1 day ago",
    active: true,
    color: "text-blue-600",
  },
  {
    platform: "Twitter / X",
    handle: "@elenatech",
    icon: MessageSquare,
    followers: "180k",
    engagement: "3.2%",
    verified: true,
    lastSync: "3 days ago",
    active: false,
    color: "text-slate-900 dark:text-slate-100",
  },
  {
    platform: "Instagram",
    handle: "@elena.creates",
    icon: Camera,
    followers: "90k",
    engagement: "2.1%",
    verified: false,
    lastSync: "Not synced",
    active: false,
    color: "text-pink-600",
  },
];

type SocialVerificationProps = {
  isOwner: boolean;
};

export function SocialVerification({ isOwner }: SocialVerificationProps) {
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
              onClick={() => alert("Social account connections will be available in the next release.")}
            >
              <Link2 className="mr-1.5 size-3.5" />
              Connect accounts
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SOCIAL_PROFILES.map((profile) => {
          const Icon = profile.icon;
          const isActive = profile.active;

          return (
            <div
              key={profile.platform}
              className={`rounded-2xl border p-5 transition-all ${
                isActive
                  ? "app-panel border-slate-200/60 shadow-sm"
                  : "border-slate-100 bg-slate-50 opacity-80 dark:border-slate-800 dark:bg-slate-900/40"
              }`}
            >
              <div className="mb-4 flex items-center justify-between">
                <div
                  className={`rounded-xl border border-slate-100 bg-white p-2 shadow-sm ${profile.color}`}
                >
                  <Icon className="size-5" />
                </div>
                {profile.verified ? (
                  <Badge
                    variant="outline"
                    className="flex items-center gap-1 rounded border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700"
                  >
                    <CheckCircle2 className="size-3" /> API Verified
                  </Badge>
                ) : (
                  <span className="rounded border border-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                    Unverified
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {profile.followers}
                </h3>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  {profile.handle}
                </p>
              </div>

              {isActive && (
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Avg Eng.
                    </p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {profile.engagement}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Last Sync
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-slate-500">
                      <RefreshCw className="size-3" /> {profile.lastSync}
                    </p>
                  </div>
                </div>
              )}

              {isOwner && !profile.verified && (
                <button
                  onClick={() => alert("OAuth connection coming in next release.")}
                  className="mt-3 w-full rounded-xl border border-slate-200 bg-white py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  Connect {profile.platform}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
