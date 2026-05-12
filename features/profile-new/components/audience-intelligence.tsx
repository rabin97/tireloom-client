"use client";

import { Check } from "lucide-react";
import { Cell, Pie, PieChart } from "recharts";

import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import type { HeroMetricData } from "@/features/profile-new/types";

type AudienceIntelligenceProps = {
  isOwner: boolean;
  metrics?: HeroMetricData[];
};

type AudienceRow = {
  label: string;
  value: number;
};

type GeographyRow = AudienceRow & {
  flag: string;
};

const ageGroups: AudienceRow[] = [
  { label: "13-17", value: 0 },
  { label: "18-24", value: 0 },
  { label: "25-34", value: 0 },
  { label: "35-44", value: 0 },
  { label: "45+", value: 0 },
];

const genderRows = [
  { key: "female", label: "Female", value: 0, color: "var(--color-female)" },
  { key: "male", label: "Male", value: 0, color: "var(--color-male)" },
  { key: "other", label: "Other", value: 0, color: "var(--color-other)" },
];

const geographyRows: GeographyRow[] = [
  { flag: "IN", label: "India - Tier 1", value: 0 },
  { flag: "IN", label: "India - Tier 2/3", value: 0 },
  { flag: "AE", label: "UAE", value: 0 },
  { flag: "US", label: "United States", value: 0 },
  { flag: "UK", label: "United Kingdom", value: 0 },
];

const genderChartConfig = {
  female: {
    label: "Female",
    color: "#13b8cf",
  },
  male: {
    label: "Male",
    color: "#ec66b4",
  },
  other: {
    label: "Other",
    color: "#94a3b8",
  },
  empty: {
    label: "No synced data",
    color: "#e5e7eb",
  },
} satisfies ChartConfig;

export function AudienceIntelligence({ metrics }: AudienceIntelligenceProps) {
  void metrics;
  const hasSyncedData = false;
  const chartRows = hasSyncedData
    ? genderRows.map((row) => ({
      ...row,
      fill: row.color,
    }))
    : [{ key: "empty", label: "No synced data", value: 1, fill: "var(--color-empty)" }];

  return (
    <section className="@container rounded-[28px] border border-slate-200 bg-white px-6 py-7 shadow-sm dark:border-slate-800 dark:bg-slate-950/80 sm:px-8">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="profile-section-title font-heading text-2xl font-semibold leading-tight text-slate-950 dark:text-white">
            Audience insights
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Pulled from connected social accounts. Updated weekly.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-4 py-2 text-sm font-bold text-cyan-800 dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-200">
          <Check className="size-4" />
          Verified
        </span>
      </div>

      <div className="grid gap-8 @sm:grid-cols-1 @5xl:grid-cols-[minmax(25rem,1.35fr)_minmax(21rem,0.95fr)_minmax(22rem,1fr)] @7xl:grid-cols-[minmax(30rem,1.45fr)_minmax(22rem,0.95fr)_minmax(24rem,1fr)]">
        <div className="min-w-0 @sm:col-span-2">
          <h3 className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">
            Age groups
          </h3>
          <div className="flex flex-col gap-3.5">
            {ageGroups.map((group) => (
              <div
                key={group.label}
                className="grid grid-cols-[4.75rem_minmax(4rem,1fr)_2.75rem] items-center gap-3 @md:grid-cols-[5.5rem_minmax(12rem,1fr)_3rem] @5xl:grid-cols-[6rem_minmax(15rem,1fr)_3.25rem] @5xl:gap-4"
              >
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  {group.label}
                </span>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-600"
                    style={{ width: `${group.value}%` }}
                  />
                </div>
                <span className="text-right text-sm font-semibold text-slate-950 dark:text-white">
                  {group.value}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="@sm:col-span-1">
          <h3 className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">
            Gender
          </h3>
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative size-40 shrink-0">
              <ChartContainer
                config={genderChartConfig}
                className="size-40 min-h-40"
                initialDimension={{ width: 160, height: 160 }}
              >
                <PieChart accessibilityLayer>
                  <Pie
                    data={chartRows}
                    dataKey="value"
                    nameKey="label"
                    innerRadius={58}
                    outerRadius={80}
                    paddingAngle={hasSyncedData ? 1 : 0}
                    strokeWidth={0}
                  >
                    {chartRows.map((entry) => (
                      <Cell key={entry.key} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="font-heading text-[20px] font-semibold text-slate-950 dark:text-white">
                  0 / 0
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {genderRows.map((row) => (
                <div key={row.key} className="flex items-center gap-3 text-sm text-slate-800 dark:text-slate-200">
                  <span
                    className="size-3.5 rounded-sm"
                    style={{ backgroundColor: row.color }}
                  />
                  <span>
                    {row.label} - {row.value}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="@sm:col-span-1">
          <h3 className="mb-5 text-sm font-semibold uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">
            Top geographies
          </h3>
          <div className="flex flex-col gap-3">
            {geographyRows.map((row) => (
              <div key={row.label} className="grid grid-cols-[2rem_1fr_3rem] items-center gap-3">
                <span className="flex h-5 min-w-8 items-center justify-center rounded-sm bg-slate-100 text-sm font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                  {row.flag}
                </span>
                <span className="text-sm text-slate-800 dark:text-slate-200">
                  {row.label}
                </span>
                <span className="text-right text-sm font-semibold text-slate-950 dark:text-white">
                  {row.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
