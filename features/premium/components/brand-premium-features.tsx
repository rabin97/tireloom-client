"use client";

import { Infinity, Target, Zap, BarChart3 } from "lucide-react";

const features = [
  {
    id: "unlimited",
    title: "Scale Without Limits",
    description: "Break past the 5 campaign/month limit. Premium lets you post unlimited campaigns, ensuring you can scale your influencer marketing efforts at your own pace.",
    icon: Infinity,
    visual: "bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600",
  },
  {
    id: "direct-invites",
    title: "Proactive Creator Shortlists",
    description: "Don't wait for applications. Use advanced filters to build shortlists and directly send collaboration requests to the perfect creators for your brand.",
    icon: Target,
    visual: "bg-gradient-to-br from-rose-400 via-pink-500 to-purple-600",
  },
  {
    id: "boost",
    title: "Campaign Boost Visibility",
    description: "Premium campaigns receive priority placement in creator feeds and search results, drastically increasing application volume and quality.",
    icon: Zap,
    visual: "bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500",
  },
  {
    id: "insights",
    title: "Deep Audience Insights",
    description: "Make data-driven decisions. Unlock comprehensive audience analytics for every creator, including demographic breakdowns, engagement rates, and authenticity scores.",
    icon: BarChart3,
    visual: "bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600",
  }
];

export function BrandPremiumFeatures() {
  return (
    <section className="bg-slate-50 py-24 sm:py-32 dark:bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-16 lg:mb-24">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Built for scaling brands
          </h2>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
            Everything you need to discover better talent, streamline operations, and launch high-performing campaigns.
          </p>
        </div>

        <div className="space-y-20 lg:space-y-32">
          {features.map((feature, index) => {
            const isReversed = index % 2 === 1;
            return (
              <div key={feature.id} className={`flex flex-col gap-10 lg:gap-16 lg:flex-row lg:items-center ${isReversed ? 'lg:flex-row-reverse' : ''}`}>
                <div className="lg:w-1/2">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 mb-6">
                    <feature.icon className="h-7 w-7 text-cyan-600 dark:text-cyan-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">{feature.title}</h3>
                  <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
                <div className="lg:w-1/2">
                  <div className={`relative w-full aspect-video rounded-3xl overflow-hidden shadow-2xl transition-transform duration-700 hover:scale-[1.02] ${feature.visual}`}>
                    <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px]" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="h-32 w-32 rounded-full bg-white/20 blur-2xl animate-pulse" />
                      <feature.icon className="absolute h-16 w-16 text-white drop-shadow-xl" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
