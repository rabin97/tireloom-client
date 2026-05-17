"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CurrentUser } from "@/features/auth/types";

export function PremiumFAQ({ user }: { user: CurrentUser }) {
  const [openId, setOpenId] = useState<number | null>(0);
  const isCreator = user.systemRole === "CREATOR";

  const faqs = isCreator
    ? [
        {
          q: "How does priority discovery work?",
          a: "When brands search for creators matching your niche, your profile receives a ranking boost in their search results, making you significantly more likely to be viewed and contacted."
        },
        {
          q: "Can I cancel my subscription anytime?",
          a: "Yes, you can cancel your Premium subscription at any time from your settings page. You will retain access to Premium features until the end of your current billing cycle."
        },
        {
          q: "What does direct messaging include?",
          a: "Free users can only reply when a brand initiates a conversation. As a Premium user, you can send an initial message to any brand or agency on the platform to pitch yourself directly."
        }
      ]
    : [
        {
          q: "What does 'unlimited campaigns' mean?",
          a: "Free brand accounts are limited to posting 5 active campaigns per month. Premium removes this limit entirely, allowing you to run as many concurrent campaigns as you need."
        },
        {
          q: "How accurate are the audience insights?",
          a: "We aggregate data directly from authenticated social APIs to provide highly accurate demographic, geographic, and engagement insights for creators."
        },
        {
          q: "Can I cancel my subscription anytime?",
          a: "Yes, you can cancel your Premium subscription at any time from your settings page. You will retain access to Premium features until the end of your current billing cycle."
        }
      ];

  return (
    <section className="bg-slate-50 py-24 sm:py-32 dark:bg-slate-900/50">
      <div className="mx-auto max-w-3xl px-6 lg:px-8">
        <h2 className="text-center font-heading text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-12">
          Frequently asked questions
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden transition-all duration-200">
              <button
                onClick={() => setOpenId(openId === i ? null : i)}
                className="flex w-full items-center justify-between px-6 py-5 text-left text-lg font-medium text-slate-900 dark:text-white focus:outline-none"
              >
                {faq.q}
                <ChevronDown className={cn("h-5 w-5 text-slate-500 transition-transform duration-300", openId === i && "rotate-180")} />
              </button>
              <div 
                className={cn(
                  "px-6 text-slate-600 dark:text-slate-400 transition-all duration-300 ease-in-out",
                  openId === i ? "pb-5 max-h-40 opacity-100" : "max-h-0 opacity-0 overflow-hidden"
                )}
              >
                {faq.a}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
