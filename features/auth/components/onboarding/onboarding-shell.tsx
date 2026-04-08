import Link from "next/link";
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
  sidebar: ReactNode;
  children: ReactNode;
};

export function OnboardingShell({
  role,
  title,
  description,
  steps,
  currentStep,
  sidebar,
  children,
}: OnboardingShellProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_24%),radial-gradient(circle_at_85%_10%,rgba(250,204,21,0.14),transparent_18%),linear-gradient(180deg,rgba(15,23,42,0.94),rgba(15,23,42,0.98))]" />
      <div className="grid-surface absolute inset-0 opacity-10" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-6 lg:px-8">
        <header className="flex items-center justify-between rounded-full border border-white/10 bg-white/5 px-5 py-3 backdrop-blur">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-teal-400 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20">
              F
            </div>
            <div>
              <p className="font-heading text-lg font-semibold tracking-tight">
                Fosstar
              </p>
              <p className="text-xs text-slate-400">role-based onboarding</p>
            </div>
          </Link>

          <div className="hidden items-center gap-3 sm:flex">
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">
              {formatEnumLabel(role)}
            </span>
            <Link
              href="/login"
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10"
            >
              Switch account
            </Link>
          </div>
        </header>

        <div className="grid flex-1 gap-10 py-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
          <section className="space-y-8">
            <div className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-100">
              Onboarding for {formatEnumLabel(role)}
            </div>

            <div className="space-y-4">
              <h1 className="font-heading max-w-2xl text-5xl font-semibold tracking-[-0.05em] text-white sm:text-6xl">
                {title}
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300">
                {description}
              </p>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-slate-950/30 p-5 backdrop-blur-md">
              <Stepper currentStep={currentStep} steps={steps} />
            </div>

            {sidebar}
          </section>

          <section className="glass-panel soft-ring rounded-[2rem] border border-white/70 p-5 text-slate-950 sm:p-6 lg:p-8">
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}
