"use client";

import { Info, Map, PieChart, Users } from "lucide-react";

import { Progress } from "@/components/ui/progress";

const GEOGRAPHIES = [
  { name: "United States", value: 45 },
  { name: "United Kingdom", value: 18 },
  { name: "Canada", value: 12 },
  { name: "Australia", value: 8 },
  { name: "Other", value: 17 },
];

const AGE_GROUPS = [
  { name: "18–24", value: 15 },
  { name: "25–34", value: 55 },
  { name: "35–44", value: 20 },
  { name: "45+", value: 10 },
];

const AGE_COLORS = [
  "bg-indigo-600",
  "bg-indigo-400",
  "bg-indigo-300",
  "bg-indigo-200",
];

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

      {/* Owner instruction */}
      {isOwner && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-violet-200/60 bg-violet-50/60 p-4 dark:border-violet-900/30 dark:bg-violet-950/20">
          <Info className="mt-0.5 size-5 shrink-0 text-violet-600 dark:text-violet-400" />
          <div>
            <p className="text-sm font-semibold text-violet-800 dark:text-violet-300">
              Audience data is powered by your connected social accounts
            </p>
            <p className="mt-1 text-sm text-violet-700/80 dark:text-violet-400/80">
              Connect your YouTube, Instagram, or LinkedIn accounts in the Verified Networks section above.
              Once synced, Tierloom aggregates your real audience demographics — geography, age split,
              and interest clusters — and displays them here automatically. The data shown below is a
              sample illustration.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Geographies */}
        <div className="app-deep-card rounded-[1.8rem] border border-slate-200/60 p-6 dark:border-slate-800">
          <div className="mb-6 flex items-center gap-2">
            <div className="rounded-lg bg-cyan-50 p-2 dark:bg-cyan-950">
              <Map className="size-5 text-cyan-600 dark:text-cyan-400" />
            </div>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Top Geographies
            </h3>
          </div>
          <div className="space-y-4">
            {GEOGRAPHIES.map((geo, idx) => (
              <div key={geo.name}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {geo.name}
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {geo.value}%
                  </span>
                </div>
                <Progress
                  value={geo.value}
                  className={`h-2 !bg-slate-100 dark:!bg-slate-800 ${idx === 0 ? "[&>div]:bg-cyan-500" : "[&>div]:bg-slate-300 dark:[&>div]:bg-slate-600"}`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Age + Interests */}
        <div className="flex flex-col gap-6">
          <div className="app-deep-card flex-1 rounded-[1.8rem] border border-slate-200/60 p-6 dark:border-slate-800">
            <div className="mb-6 flex items-center gap-2">
              <div className="rounded-lg bg-indigo-50 p-2 dark:bg-indigo-950">
                <Users className="size-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Age Distribution
              </h3>
            </div>
            <div className="mb-4 flex h-10 w-full overflow-hidden rounded-lg border border-slate-200">
              {AGE_GROUPS.map((age, idx) => (
                <div
                  key={age.name}
                  style={{ width: `${age.value}%` }}
                  className={`${AGE_COLORS[idx]} h-full`}
                  title={`${age.name}: ${age.value}%`}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              {AGE_GROUPS.map((age, idx) => (
                <div key={age.name} className="flex items-center gap-1.5 text-xs">
                  <div className={`size-3 rounded-sm ${AGE_COLORS[idx]}`} />
                  <span className="font-medium text-slate-600 dark:text-slate-400">
                    {age.name} ({age.value}%)
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="app-panel rounded-[1.8rem] border border-slate-200/60 p-5 dark:border-slate-800">
            <div className="mb-3 flex items-center gap-2">
              <PieChart className="size-4 text-slate-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Audience Interests
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {["Technology", "Startups", "Automation", "Marketing Strategy", "AI Tools"].map((interest) => (
                <span
                  key={interest}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
