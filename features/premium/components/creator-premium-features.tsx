"use client";

import { Telescope, MessageSquare, Briefcase, Eye } from "lucide-react";

const features = [
  {
    id: "discovery",
    title: "Get Discovered Faster",
    description: "Your profile is boosted directly to the Brand Discover page, putting you in front of top decision makers actively searching for creators in your niche.",
    icon: Telescope,
    visual: "bg-gradient-to-br from-indigo-500 via-purple-500 to-fuchsia-500",
  },
  {
    id: "outreach",
    title: "Proactive Outreach",
    description: "Don't wait for them to find you. Premium lets you directly message any brand or agency on the platform, allowing you to pitch your ideas instantly.",
    icon: MessageSquare,
    visual: "bg-gradient-to-br from-cyan-400 via-cyan-500 to-blue-600",
  },
  {
    id: "media-kit",
    title: "Unlock Your Media Kit",
    description: "Present yourself professionally. Premium unlocks your full interactive Media Kit, showcasing your audience demographics, past performance, and verified stats.",
    icon: Briefcase,
    visual: "bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-600",
  },
  {
    id: "agency-view",
    title: "Complete Agency Visibility",
    description: "Free users only see the first 3 names of agency rosters. Premium unblurs the entire list and gives you full access to targeted, high-budget agency campaigns.",
    icon: Eye,
    visual: "bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500",
  }
];

export function CreatorPremiumFeatures() {
  return (
    <section className="bg-slate-50 py-24 sm:py-32 dark:bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-16 lg:mb-24">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Everything you need to grow
          </h2>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
            Premium isn't just a badge. It's a suite of tools designed specifically to help you land more deals.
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
