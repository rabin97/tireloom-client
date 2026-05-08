"use client";

import { Info, Users } from "lucide-react";

type AudienceIntelligenceProps = {
  isOwner: boolean;
};

export function AudienceIntelligence({ isOwner }: AudienceIntelligenceProps) {
  return (
    <section>
      <div className="mb-6 px-1">
        <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
          Audience Insight
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Aggregated demographic data across primary properties.
        </p>
      </div>

      {isOwner && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-violet-200/60 bg-violet-50/60 p-4 dark:border-violet-900/30 dark:bg-violet-950/20">
          <Info className="mt-0.5 size-5 shrink-0 text-violet-600 dark:text-violet-400" />
          <div>
            <p className="text-sm font-semibold text-violet-800 dark:text-violet-300">
              Audience data is powered by your connected social accounts
            </p>
            <p className="mt-1 text-sm text-violet-700/80 dark:text-violet-400/80">
              Connect your YouTube, Instagram, or LinkedIn accounts in the Verified Networks section above.
              Once synced, Tierloom aggregates your real audience demographics and displays them here automatically.
            </p>
          </div>
        </div>
      )}

      <div className="app-deep-card rounded-sm border border-dashed border-slate-200/80 p-8 text-center dark:border-slate-800">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-900 dark:text-slate-300">
          <Users className="size-5" />
        </div>
        <h3 className="font-semibold text-slate-900 dark:text-white">
          Audience data is not available yet
        </h3>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">
          Verified audience demographics will appear here after social accounts are connected and synced.
        </p>
      </div>
    </section>
  );
}
