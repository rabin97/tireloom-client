import Link from "next/link";
import type { ReactNode } from "react";
import { ModeToggle } from "@/components/mode-toggle";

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
    <main className="relative min-h-screen overflow-hidden bg-[#071320] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(34,211,238,0.2),transparent_24%),radial-gradient(circle_at_82%_12%,rgba(250,204,21,0.16),transparent_18%),radial-gradient(circle_at_85%_78%,rgba(244,114,182,0.14),transparent_18%),linear-gradient(180deg,rgba(8,15,30,0.96),rgba(6,12,24,0.98))]" />
      <div className="grid-surface absolute inset-0 opacity-[0.08] [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0.24))]" />
      <div className="absolute left-[-8rem] top-24 size-80 rounded-full bg-cyan-400/14 blur-3xl" />
      <div className="absolute bottom-[-6rem] right-[-5rem] size-72 rounded-full bg-amber-300/12 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-6 lg:px-8">
        <header className="flex items-center justify-between rounded-[2rem] border border-white/10 bg-white/[0.04] px-5 py-3.5 shadow-[0_20px_60px_rgba(2,6,23,0.22)] backdrop-blur-xl">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-[1.35rem] bg-gradient-to-br from-cyan-300 via-blue-500 to-teal-300 text-sm font-bold text-slate-950 shadow-[0_14px_32px_rgba(34,211,238,0.28)]">
              F
            </div>
            <div>
              <p className="font-heading text-xl font-semibold tracking-tight text-white">
                Tierloom
              </p>
              <p className="text-xs tracking-[0.08em] text-slate-400">
                role-based onboarding
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-3 sm:flex">
            <ModeToggle />
            <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-50">
              {formatEnumLabel(role)}
            </span>
            <Link
              href="/login"
              className="rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10"
            >
              Switch account
            </Link>
          </div>
        </header>

        <div className="grid flex-1 gap-12 py-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
          <section className="space-y-8 lg:pr-8">
            <div className="inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-50 shadow-[0_12px_30px_rgba(34,211,238,0.1)]">
              Onboarding for {formatEnumLabel(role)}
            </div>

            <div className="space-y-4">
              <h1 className="font-heading max-w-2xl text-5xl font-semibold tracking-[-0.055em] text-white sm:text-6xl">
                {title}
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300/95">
                {description}
              </p>
            </div>

            <div className="auth-dark-card rounded-[2rem] border border-white/10 p-5 backdrop-blur-md">
              <Stepper currentStep={currentStep} steps={steps} />
            </div>

            {sidebar}
          </section>

          <section className="auth-paper soft-ring relative isolate overflow-hidden rounded-[2.25rem] border border-white/55 p-5 text-slate-950 sm:p-6 lg:p-8">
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
