"use client";

import { Sparkles, ArrowRight, ShieldCheck } from "lucide-react";
import type { CurrentUser } from "@/features/auth/types";

type PremiumHeroProps = {
  user: CurrentUser;
};

export function PremiumHero({ user }: PremiumHeroProps) {
  const isCreator = user.systemRole === "CREATOR";
  const firstName = user.firstName || user.username || "there";

  const headline = isCreator
    ? "Get discovered faster and unlock more collaborations."
    : "Find the right creators faster and scale campaigns.";

  const subline = isCreator
    ? "Unlock full visibility, direct networking access, and premium exposure to top brands actively hiring."
    : "Unlock creator audience insights, advanced filtering, and unlimited campaign posting to grow your brand.";

  return (
    <div className="relative isolate overflow-hidden bg-slate-900 pt-16 sm:pt-24 lg:pt-32 pb-16 lg:pb-24 border-b border-slate-800">
      {/* Background Gradients */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
        <div
          className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-cyan-500 to-emerald-400 opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
          style={{
            clipPath:
              "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
          }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-8 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-sm font-semibold text-cyan-300">
              <Sparkles className="size-4" /> Tierloom Premium
            </span>
          </div>
          <h1 className="font-heading text-4xl font-bold tracking-tight text-white sm:text-6xl animate-in fade-in slide-in-from-bottom-6 duration-700 ease-out fill-mode-both">
            {headline}
          </h1>
          <p className="mt-6 text-lg leading-8 text-slate-300 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150 ease-out fill-mode-both">
            <span className="font-semibold text-white">Hi {firstName},</span> {subline}
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300 ease-out fill-mode-both">
            <button className="group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-cyan-600 px-8 py-3.5 text-sm font-semibold text-white shadow-sm transition duration-300 hover:bg-cyan-500 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)]">
              <span className="relative z-10 flex items-center gap-2">
                Upgrade to Premium
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </button>
          </div>
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-400 animate-in fade-in duration-700 delay-500 fill-mode-both">
            <ShieldCheck className="size-4" /> Cancel anytime. Secure checkout.
          </div>
        </div>
      </div>
    </div>
  );
}
