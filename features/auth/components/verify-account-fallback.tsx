"use client";

import Link from "next/link";
import { Clock } from "lucide-react";

type VerifyAccountFallbackProps = {
  reason: string;
};

export function VerifyAccountFallback({ reason }: VerifyAccountFallbackProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center space-y-6 w-full py-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Expired/Error Icon with soft pulsing background */}
      <div className="relative flex items-center justify-center size-20 rounded-full bg-amber-500/10 border-2 border-amber-500/20 text-amber-500">
        <Clock className="size-10" />
        <div className="absolute -inset-1 rounded-full bg-amber-500/5 blur-md" />
      </div>
      
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-500 dark:text-amber-400">
          Verification Expired
        </p>
        <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
          Magic Link Invalid
        </h2>
        <p className="max-w-md text-sm text-slate-600 dark:text-slate-400 leading-relaxed mx-auto">
          {reason}
        </p>
      </div>

      {/* Info Widget */}
      <div className="w-full rounded-2xl border border-slate-200/50 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.02] p-5 text-left space-y-2">
        <h4 className="font-semibold text-sm text-slate-900 dark:text-white">Why did this happen?</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          For security, registration links are single-use, expire after a short time, and bind to your device. If you requested multiple links, only the most recent email remains active.
        </p>
      </div>

      <div className="w-full pt-2">
        <Link 
          href="/login"
          className="inline-flex w-full items-center justify-center rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-6 py-3.5 shadow-md transition-all duration-300 hover:scale-[1.02] hover:shadow-primary/20"
        >
          Sign in to get a fresh link
        </Link>
      </div>
    </div>
  );
}
