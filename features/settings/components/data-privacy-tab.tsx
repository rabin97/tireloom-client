"use client";

import * as React from "react";
import { 
  Eye, 
  Download, 
  Database, 
  Trash2, 
  ExternalLink, 
  ShieldCheck, 
  History,
  Lock,
  ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";
// --- Custom Switch Component ---
function Switch({ checked, onCheckedChange }: { checked: boolean, onCheckedChange: (val: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-cyan-600" : "bg-slate-200 dark:bg-white/10"
      )}
    >
      <span
        className={cn(
          "pointer-events-none block size-5 rounded-full bg-white shadow-lg ring-0 transition-transform",
          checked ? "translate-x-5" : "translate-x-1"
        )}
      />
    </button>
  );
}

export function DataPrivacyTab() {
  const [visibility, setVisibility] = React.useState(true);
  const [analytics, setAnalytics] = React.useState(true);
  const [sharing, setSharing] = React.useState(false);

  return (
    <div className="flex flex-col">
      <div className="border-b border-slate-100 p-6 dark:border-white/10">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Data privacy</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your data, visibility settings, and how your information is used on Tierloom.
        </p>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-white/10">
        
        {/* Privacy Controls */}
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <Lock className="size-5 text-slate-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Privacy controls</h3>
          </div>
          <div className="ml-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Search engine visibility</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Allow search engines like Google to index your public profile.</p>
              </div>
              <Switch checked={visibility} onCheckedChange={setVisibility} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Data for personalization</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Use your activity to personalize your feed and recommendations.</p>
              </div>
              <Switch checked={analytics} onCheckedChange={setAnalytics} />
            </div>
          </div>
        </div>

        {/* Your Data */}
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <Database className="size-5 text-slate-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Your data</h3>
          </div>
          <div className="ml-8 space-y-6">
            <div className="flex items-center justify-between group cursor-pointer">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Download your data</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Get a copy of your information across Tierloom.</p>
              </div>
              <button className="flex items-center gap-1 text-sm font-semibold text-cyan-600 hover:underline dark:text-cyan-400">
                Request
                <Download className="size-3.5" />
              </button>
            </div>
            <div className="flex items-center justify-between group cursor-pointer">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Activity history</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Review your past logins and account activity.</p>
              </div>
              <ArrowRight className="size-4 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300" />
            </div>
          </div>
        </div>

        {/* Third Party */}
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <ExternalLink className="size-5 text-slate-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Third-party services</h3>
          </div>
          <div className="ml-8 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Connected apps</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Manage apps and services you've connected to Tierloom.</p>
            </div>
            <button className="text-sm font-semibold text-cyan-600 hover:underline dark:text-cyan-400">
              Manage
            </button>
          </div>
        </div>

        {/* Security & Safety */}
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <ShieldCheck className="size-5 text-slate-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Safety</h3>
          </div>
          <div className="ml-8 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Profile sharing</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Allow other users to share your profile in their posts.</p>
            </div>
            <Switch checked={sharing} onCheckedChange={setSharing} />
          </div>
        </div>

      </div>
    </div>
  );
}
