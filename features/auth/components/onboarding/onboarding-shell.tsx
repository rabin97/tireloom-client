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
    <div className="min-h-dvh flex flex-col bg-[linear-gradient(180deg,rgba(252,253,255,0.98),rgba(243,247,251,1))] dark:bg-[#0a1220]">
      <AuthNav mode="onboarding" />

      <main className="app-shell flex-1 flex flex-col relative">
        <div className="app-shell-overlay" />
        <div className="app-shell-grid [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0.24))]" />
        <div className="absolute left-[-8rem] top-24 size-80 rounded-full bg-cyan-400/14 blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-6rem] right-[-5rem] size-72 rounded-full bg-amber-300/12 blur-3xl pointer-events-none" />

        <div className="relative mx-auto flex w-full max-w-[90rem] flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="grid flex-1 gap-8 lg:grid-cols-[0.86fr_1.14fr] lg:items-start lg:gap-12">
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

            <section className="auth-paper soft-ring relative isolate overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/[0.08] dark:bg-[#0f1a2e] text-slate-950 sm:p-6 lg:p-8">
              <div className="absolute inset-0 rounded-[inherit] border border-white/45 pointer-events-none" />
              <div className="absolute -right-16 top-0 size-44 rounded-full bg-cyan-300/20 blur-3xl pointer-events-none" />
              <div className="absolute -left-12 bottom-0 size-40 rounded-full bg-amber-300/16 blur-3xl pointer-events-none" />
              <div className="grid-surface absolute inset-0 opacity-[0.05] [mask-image:linear-gradient(180deg,rgba(255,255,255,0.92),transparent_90%)] pointer-events-none" />
              <div className="relative">{children}</div>
            </section>
          </div>
        </div>
      </main>

      <AuthFooter />
    </div>
  );
}
