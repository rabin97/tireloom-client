"use client";

import { useEffect, type ReactNode } from "react";
import { AuthNav } from "@/components/auth-nav";
import { AuthFooter } from "@/components/auth-footer";
import { Stepper } from "@/features/auth/components/auth-form-primitives";
import { formatEnumLabel } from "@/features/auth/utils";
import type { SystemRole } from "@/features/auth/types";

type OnboardingShellProps = {
  role: SystemRole;
  title: string;
  description: string;
  steps: readonly string[];
  currentStep: number;
  showStepper?: boolean;
  sidebar?: ReactNode;
  entityName?: string;
  entityDetails?: string;
  children: ReactNode;
};

export function OnboardingShell({
  role,
  title,
  description,
  steps,
  currentStep,
  showStepper = true,
  sidebar,
  entityName,
  entityDetails,
  children,
}: OnboardingShellProps) {
  useEffect(() => {
    const htmlEl = document.documentElement;
    const bodyEl = document.body;

    const origHtmlOverflow = htmlEl.style.overflow;
    const origHtmlHeight = htmlEl.style.height;
    const origBodyOverflowY = bodyEl.style.overflowY;
    const origBodyHeight = bodyEl.style.height;

    // Constrain html height to viewport and scroll body to prevent double scrollbars
    htmlEl.style.overflow = "hidden";
    htmlEl.style.height = "100%";
    bodyEl.style.overflowY = "auto";
    bodyEl.style.height = "100%";

    return () => {
      htmlEl.style.overflow = origHtmlOverflow;
      htmlEl.style.height = origHtmlHeight;
      bodyEl.style.overflowY = origBodyOverflowY;
      bodyEl.style.height = origBodyHeight;
    };
  }, []);

  return (
    <div className="min-h-dvh flex flex-col relative overflow-x-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Radiant Glowing Background Accents - Design Signature */}
      <div className="absolute top-[-10%] left-[-15%] w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-cyan-400/20 to-transparent blur-[130px] pointer-events-none dark:from-cyan-500/10" />
      <div className="absolute bottom-[-10%] right-[-15%] w-[600px] h-[600px] rounded-full bg-gradient-to-br from-violet-400/20 to-transparent blur-[130px] pointer-events-none dark:from-violet-500/10" />
      <div className="absolute top-[30%] left-[40%] w-[350px] h-[350px] rounded-full bg-amber-300/10 blur-[100px] pointer-events-none dark:bg-amber-500/5" />

      {/* Grid Pattern Background */}
      <div className="grid-surface absolute inset-0 opacity-[0.03] dark:opacity-[0.06] z-0 pointer-events-none" />

      <AuthNav mode="onboarding" />

      <main className="flex-1 flex flex-col relative z-10">
        <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="grid flex-1 gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-16">
            <section className="space-y-6 lg:pr-4 pt-2">
              <div className={`inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-300 shadow-[0_12px_30px_rgba(34,211,238,0.1)] ${entityName ? "hidden lg:inline-flex" : ""}`}>
                Onboarding for {formatEnumLabel(role)}
              </div>

              <div className="space-y-4">
                {entityName && (
                  <div className="lg:hidden relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-lg backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0f1a2e]/85">
                    {/* Tiny mobile badge glow */}
                    <div className="absolute -right-6 -top-6 size-20 rounded-full bg-cyan-400/20 blur-xl pointer-events-none" />
                    
                    <div className="flex items-center gap-4.5 relative z-10">
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 text-white font-bold text-lg shadow-md shadow-cyan-500/20">
                        {entityName.charAt(0).toUpperCase()}
                      </div>
                      <div className="space-y-0.5">
                        <span className="inline-flex items-center rounded-full bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-cyan-600 dark:text-cyan-400">
                          Brand Workspace
                        </span>
                        <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
                          {entityName}
                        </h1>
                        {entityDetails && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                            {entityDetails}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
                
                <h1 className={`font-heading max-w-2xl text-4xl font-extrabold tracking-[-0.05em] text-slate-950 dark:text-white sm:text-5xl ${entityName ? "hidden lg:block" : ""}`}>
                  {title}
                </h1>
                <p className="max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300 hidden lg:block">
                  {description}
                </p>
              </div>

              {showStepper ? (
                <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0f1a2e] shadow-sm">
                  <Stepper currentStep={currentStep} steps={steps} />
                </div>
              ) : null}

              <div className="hidden lg:block">
                {sidebar}
              </div>
            </section>

            <section className="relative isolate overflow-hidden rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-[0_20px_50px_rgba(15,23,42,0.05)] backdrop-blur-2xl dark:border-white/[0.08] dark:bg-[#0f1a2e]/90 dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] text-slate-950 dark:text-slate-200 sm:p-8 lg:p-10 transition-all duration-300">
              <div className="absolute -right-16 top-0 size-44 rounded-full bg-cyan-300/20 blur-3xl pointer-events-none" />
              <div className="absolute -left-12 bottom-0 size-40 rounded-full bg-amber-300/16 blur-3xl pointer-events-none" />
              <div className="relative">{children}</div>
            </section>
          </div>
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
