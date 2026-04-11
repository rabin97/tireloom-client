"use client";

import { CheckCircle2, PlaySquare, MessageSquare, Briefcase, Camera, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";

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
    color: "text-red-500"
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
    color: "text-blue-600"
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
    color: "text-slate-900 dark:text-slate-100"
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
    color: "text-pink-600"
  }
];

export function SocialVerification() {
  return (
    <section>
      <div className="mb-6 px-1">
        <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
          Verified Networks
        </h2>
        <p className="text-sm text-slate-500 mt-1">Platform presence connected via direct OAuth sync.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SOCIAL_PROFILES.map((profile) => {
          const Icon = profile.icon;
          const isActive = profile.active;
          
          return (
            <div 
              key={profile.platform}
              className={`rounded-2xl p-5 border transition-all ${
                isActive 
                  ? 'app-panel border-slate-200/60 shadow-sm' 
                  : 'bg-slate-50 border-slate-100 opacity-80 dark:bg-slate-900/40 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-xl bg-white shadow-sm border border-slate-100 ${profile.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                {profile.verified ? (
                   <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700 font-medium px-2 py-0.5 rounded flex items-center gap-1 text-[10px]">
                     <CheckCircle2 className="h-3 w-3" /> API Verified
                   </Badge>
                ) : (
                   <span className="text-[10px] text-slate-400 font-medium px-2 py-0.5 border border-slate-200 rounded">
                     Unverified
                   </span>
                )}
              </div>

              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                  {profile.followers}
                </h3>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  {profile.handle}
                </p>
              </div>

              {isActive && (
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center flex-wrap gap-x-4 gap-y-2">
                  <div>
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Avg Eng.</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{profile.engagement}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 line-clamp-1">Last Sync</p>
                    <p className="text-[11px] font-medium text-slate-500 mt-0.5 flex items-center gap-1">
                      <RefreshCw className="h-3 w-3" /> {profile.lastSync}
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
