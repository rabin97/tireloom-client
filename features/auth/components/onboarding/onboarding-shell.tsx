import type { ReactNode } from "react";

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
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0.24))]" />
      <div className="absolute left-[-8rem] top-24 size-80 rounded-full bg-cyan-400/14 blur-3xl" />
      <div className="absolute bottom-[-6rem] right-[-5rem] size-72 rounded-full bg-amber-300/12 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-6 lg:px-8">
        <div className="grid flex-1 gap-8 py-6 lg:grid-cols-[0.86fr_1.14fr] lg:items-start">
          <section className="space-y-6 lg:pr-8">
            <div className="inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50 shadow-[0_12px_30px_rgba(34,211,238,0.1)]">
              Onboarding for {formatEnumLabel(role)}
            </div>

            <div className="space-y-3">
              <h1 className="font-heading max-w-2xl text-4xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-5xl">
                {title}
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-600/95 dark:text-slate-300/95">
                {description}
              </p>
            </div>

            {showStepper ? (
              <div className="auth-dark-card rounded-[1.6rem] border border-slate-200/70 p-4 backdrop-blur-md dark:border-white/10">
                <Stepper currentStep={currentStep} steps={steps} />
              </div>
            ) : null}

            {sidebar}
          </section>

          <section className="auth-paper soft-ring relative isolate overflow-hidden rounded-[2rem] border border-white/55 p-4 text-slate-950 sm:p-5 lg:p-6">
            <div className="absolute inset-0 rounded-[inherit] border border-white/45" />
            <div className="absolute -right-16 top-0 size-44 rounded-full bg-cyan-300/20 blur-3xl" />
            <div className="absolute -left-12 bottom-0 size-40 rounded-full bg-amber-300/16 blur-3xl" />
            <div className="grid-surface absolute inset-0 opacity-[0.05] [mask-image:linear-gradient(180deg,rgba(255,255,255,0.92),transparent_90%)]" />
            <div className="relative">
              {children}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
