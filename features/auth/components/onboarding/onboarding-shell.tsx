import type { ReactNode } from "react";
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
  sidebar: ReactNode;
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
  children,
}: OnboardingShellProps) {
  return (
    <div className="min-h-dvh flex flex-col relative overflow-x-hidden bg-slate-50 dark:bg-slate-950">
      {/* Landing page style dynamic backgrounds */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.15),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_25%),linear-gradient(180deg,rgba(255,255,255,0.01),rgba(255,255,255,0.8)_80%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.15),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_25%),linear-gradient(180deg,rgba(15,23,42,0.9),rgba(15,23,42,0.98)_80%)] pointer-events-none" />
      <div className="grid-surface absolute inset-0 opacity-[0.03] dark:opacity-[0.08] z-0 pointer-events-none" />

      <AuthNav mode="onboarding" />

      <main className="flex-1 flex flex-col relative z-10">

        <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="grid flex-1 gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-16">
            <section className="space-y-6 lg:pr-4 pt-2">
              <div className="inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50 shadow-[0_12px_30px_rgba(34,211,238,0.1)]">
                Onboarding for {formatEnumLabel(role)}
              </div>

              <div className="space-y-3">
                <h1 className="font-heading max-w-2xl text-3xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-4xl lg:text-5xl">
                  {title}
                </h1>
                <p className="max-w-2xl text-base leading-7 text-slate-600/95 dark:text-slate-300/95 hidden lg:block">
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

            <section className="relative isolate overflow-hidden rounded-[2rem] border border-white/60 bg-white/80 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl dark:border-white/[0.08] dark:bg-[#0f1a2e]/80 dark:shadow-none text-slate-950 dark:text-slate-200 sm:p-8 lg:p-10">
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
