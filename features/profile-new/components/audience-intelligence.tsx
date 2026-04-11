"use client";

import { PieChart, Map, Users } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const GEOGRAPHIES = [
  { name: "United States", value: 45 },
  { name: "United Kingdom", value: 18 },
  { name: "Canada", value: 12 },
  { name: "Australia", value: 8 },
  { name: "Other", value: 17 },
];

const AGE_GROUPS = [
  { name: "18-24", value: 15 },
  { name: "25-34", value: 55 },
  { name: "35-44", value: 20 },
  { name: "45+", value: 10 },
];

export function AudienceIntelligence() {
  return (
    <section>
      <div className="mb-6 px-1">
        <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
          Audience Insight
        </h2>
        <p className="text-sm text-slate-500 mt-1">Aggregated demographic data across primary properties.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Geographies */}
        <div className="app-deep-card rounded-[1.8rem] p-6 border border-slate-200/60 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 rounded-lg bg-cyan-50 dark:bg-cyan-950">
              <Map className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
            </div>
            <h3 className="font-semibold text-slate-900 dark:text-white">Top Geographies</h3>
          </div>

          <div className="space-y-4">
            {GEOGRAPHIES.map((geo, idx) => (
              <div key={geo.name}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{geo.name}</span>
                  <span className="font-bold text-slate-900 dark:text-white">{geo.value}%</span>
                </div>
                <Progress 
                  value={geo.value} 
                  className={`h-2 !bg-slate-100 dark:!bg-slate-800 ${idx === 0 ? '[&>div]:bg-cyan-500' : '[&>div]:bg-slate-300 dark:[&>div]:bg-slate-600'}`} 
                />
              </div>
            ))}
          </div>
        </div>

        {/* Age Demographics & Interests */}
        <div className="flex flex-col gap-6">
          <div className="app-deep-card rounded-[1.8rem] p-6 border border-slate-200/60 dark:border-slate-800 flex-1">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950">
                <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Age Distribution</h3>
            </div>
            
            <div className="flex w-full h-10 rounded-lg overflow-hidden border border-slate-200 mb-4">
              {AGE_GROUPS.map((age, idx) => {
                const colors = ['bg-indigo-600', 'bg-indigo-400', 'bg-indigo-300', 'bg-indigo-200'];
                return (
                  <div 
                    key={age.name} 
                    style={{ width: `${age.value}%` }} 
                    className={`${colors[idx]} h-full`}
                    title={`${age.name}: ${age.value}%`}
                  ></div>
                );
              })}
            </div>
            
            <div className="flex flex-wrap gap-3">
              {AGE_GROUPS.map((age, idx) => {
                const colors = ['bg-indigo-600', 'bg-indigo-400', 'bg-indigo-300', 'bg-indigo-200'];
                return (
                  <div key={age.name} className="flex items-center gap-1.5 text-xs">
                    <div className={`h-3 w-3 rounded-sm ${colors[idx]}`}></div>
                    <span className="font-medium text-slate-600 dark:text-slate-400">{age.name} ({age.value}%)</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interests Mini Card */}
          <div className="app-panel rounded-[1.8rem] p-5 border border-slate-200/60 dark:border-slate-800">
            <div className="flex items-center gap-2 mb-3">
              <PieChart className="h-4 w-4 text-slate-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Audience Interests</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-700">Technology</span>
              <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-700">Startups</span>
              <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-700">Automation</span>
              <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-700">Marketing Strategy</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
