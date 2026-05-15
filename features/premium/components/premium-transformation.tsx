"use client";

import { CheckCircle2, Lock, ArrowRight, Eye, Send, Filter, Star } from "lucide-react";
import type { CurrentUser } from "@/features/auth/types";

export function PremiumTransformation({ user }: { user: CurrentUser }) {
  const isCreator = user.systemRole === "CREATOR";

  const freeFeatures = isCreator
    ? [
        { title: "Limited discovery", icon: Eye, desc: "Standard feed ranking" },
        { title: "Restricted outreach", icon: Lock, desc: "Wait for brands to message you" },
        { title: "Basic profile", icon: Lock, desc: "Media Kit is locked" },
      ]
    : [
        { title: "Limited campaigns", icon: Lock, desc: "5 active campaigns/month" },
        { title: "Passive hiring", icon: Lock, desc: "Wait for applications" },
        { title: "Basic filters", icon: Filter, desc: "Standard search only" },
      ];

  const premiumFeatures = isCreator
    ? [
        { title: "Priority discovery", icon: Star, desc: "Ranked higher in brand searches" },
        { title: "Direct messaging", icon: Send, desc: "Message any brand directly" },
        { title: "Full visibility", icon: Eye, desc: "Unlock Media Kit & agency view" },
      ]
    : [
        { title: "Unlimited campaigns", icon: Star, desc: "Scale without limits" },
        { title: "Proactive outreach", icon: Send, desc: "Directly invite top creators" },
        { title: "Advanced insights", icon: Eye, desc: "Access creator audience analytics" },
      ];

  return (
    <section className="relative overflow-hidden bg-white py-24 sm:py-32 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Your experience changes completely
          </h2>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
            See what happens when you unlock the full power of Tierloom.
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12 items-center relative">
          {/* Arrow in middle for desktop */}
          <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center z-10 h-12 w-12 rounded-full border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <ArrowRight className="size-5 text-slate-400" />
          </div>

          {/* Before */}
          <div className="group relative rounded-[2rem] border border-slate-200 bg-slate-50 p-8 shadow-sm transition-all duration-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/50">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Basic</h3>
              <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">Current</span>
            </div>
            <ul className="space-y-6">
              {freeFeatures.map((f, i) => (
                <li key={i} className="flex gap-x-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-200/50 dark:bg-slate-800/50">
                    <f.icon className="size-5 text-slate-500" />
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-900 dark:text-white">{f.title}</h4>
                    <p className="text-sm text-slate-500">{f.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* After */}
          <div className="group relative rounded-[2rem] border border-cyan-200 bg-cyan-50/50 p-8 shadow-lg shadow-cyan-900/5 transition-all duration-500 hover:-translate-y-1 hover:shadow-cyan-900/10 dark:border-cyan-800/50 dark:bg-cyan-950/20">
            <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-cyan-500/5 to-transparent pointer-events-none" />
            <div className="relative z-10 mb-6 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-cyan-900 dark:text-cyan-100">Premium</h3>
              <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">Unlocked</span>
            </div>
            <ul className="relative z-10 space-y-6">
              {premiumFeatures.map((f, i) => (
                <li key={i} className="flex gap-x-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-cyan-100 dark:bg-cyan-900/40">
                    <CheckCircle2 className="size-5 text-cyan-600 dark:text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-cyan-950 dark:text-cyan-100">{f.title}</h4>
                    <p className="text-sm text-cyan-700 dark:text-cyan-400/80">{f.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
