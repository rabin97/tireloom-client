"use client";

import { Star } from "lucide-react";
import type { CurrentUser } from "@/features/auth/types";

export function PremiumTestimonials({ user }: { user: CurrentUser }) {
  const isCreator = user.systemRole === "CREATOR";

  const testimonials = isCreator
    ? [
        {
          quote: "I unlocked Premium and within two weeks, a major beauty brand reached out directly because my profile was ranked higher in their search. It paid for itself 100x over.",
          author: "Sarah J.",
          role: "Beauty & Lifestyle Creator",
          stats: "Landed 4 brand deals in 1 month",
        },
        {
          quote: "Being able to direct message agencies completely changed my strategy. I stopped waiting and started pitching. The response rate is incredible.",
          author: "David M.",
          role: "Tech Reviewer",
          stats: "Grew agency connections by 300%",
        }
      ]
    : [
        {
          quote: "The ability to shortlist creators and send direct invites cut our campaign sourcing time in half. We launch faster and get higher quality content.",
          author: "Emily R.",
          role: "CMO, Bloom Cosmetics",
          stats: "Reduced sourcing time by 50%",
        },
        {
          quote: "Audience insights are a game-changer. We no longer guess if a creator's audience matches our target demographic. We know.",
          author: "Marcus T.",
          role: "Growth Lead, FitTech",
          stats: "Increased campaign ROI by 42%",
        }
      ];

  return (
    <section className="bg-white py-24 sm:py-32 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Trusted by top performers
          </h2>
        </div>
        <div className="mx-auto grid max-w-2xl grid-cols-1 gap-8 lg:max-w-none lg:grid-cols-2">
          {testimonials.map((t, i) => (
            <div key={i} className="flex flex-col justify-between rounded-3xl bg-slate-50 p-8 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900/50 dark:ring-slate-800 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
              <div>
                <div className="flex gap-1 text-amber-400 mb-6">
                  {[...Array(5)].map((_, idx) => <Star key={idx} className="h-5 w-5 fill-current" />)}
                </div>
                <p className="text-lg leading-relaxed text-slate-700 dark:text-slate-300">
                  "{t.quote}"
                </p>
              </div>
              <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-6 dark:border-slate-800">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{t.author}</div>
                  <div className="text-sm text-slate-500">{t.role}</div>
                </div>
                <div className="text-right">
                  <div className="inline-flex items-center rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300">
                    {t.stats}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
