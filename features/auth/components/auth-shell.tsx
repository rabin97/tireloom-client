import Link from "next/link";
import type { ReactNode } from "react";

import { ModeToggle } from "@/components/mode-toggle";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  highlights: Array<{
    label: string;
    body: string;
  }>;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthShell({
  eyebrow,
  title,
  description,
  highlights,
  children,
  footer,
}: AuthShellProps) {
  const highlightAccents = [
    "from-cyan-300/20 via-blue-400/10 to-transparent",
    "from-amber-300/18 via-orange-300/10 to-transparent",
    "from-fuchsia-300/18 via-violet-400/10 to-transparent",
  ] as const;

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0.24))]" />
      <div className="absolute left-[-8rem] top-24 size-80 rounded-full bg-cyan-400/14 blur-3xl" />
      <div className="absolute right-[10%] top-[20%] size-64 rounded-full bg-sky-300/8 blur-3xl" />
      <div className="absolute bottom-[-6rem] right-[-5rem] size-72 rounded-full bg-amber-300/12 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <header className="flex items-center justify-between rounded-[1.75rem] border border-slate-200/70 bg-white/82 px-4 py-3 shadow-[0_20px_60px_rgba(2,6,23,0.18)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] sm:px-5 sm:py-3.5">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-[1.35rem] bg-gradient-to-br from-cyan-300 via-blue-500 to-teal-300 text-sm font-bold text-slate-950 shadow-[0_14px_32px_rgba(34,211,238,0.28)]">
              F
            </div>
            <div>
              <p className="font-heading text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                Tierloom
              </p>
              <p className="text-xs tracking-[0.08em] text-slate-500 dark:text-slate-400">
                creator commerce platform
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <nav className="hidden items-center gap-2 text-sm text-slate-600 dark:text-slate-300 md:flex">
              <Link
                className="rounded-full px-3 py-2 transition hover:bg-white/8 hover:text-slate-950 dark:hover:text-white"
                href="/"
              >
                Home
              </Link>
              <Link
                className="rounded-full px-3 py-2 transition hover:bg-white/8 hover:text-slate-950 dark:hover:text-white"
                href="/login"
              >
                Login
              </Link>
              <Link
                className="rounded-full px-3 py-2 transition hover:bg-white/8 hover:text-slate-950 dark:hover:text-white"
                href="/register"
              >
                Register
              </Link>
            </nav>
            <ModeToggle />
          </div>
        </header>

        <div className="grid flex-1 gap-8 py-6 sm:py-8 lg:min-h-[calc(100vh-9rem)] lg:grid-cols-[minmax(0,0.94fr)_minmax(28rem,0.88fr)] lg:items-center lg:gap-10 lg:py-10">
          <section className="order-2 space-y-6 lg:order-1 lg:pr-6">
            <div className="inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50 shadow-[0_12px_30px_rgba(34,211,238,0.1)]">
              {eyebrow}
            </div>

            <div className="space-y-5">
              <h1 className="font-heading max-w-3xl text-4xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-5xl xl:text-[4.3rem]">
                {title}
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-600/95 dark:text-slate-300/95 sm:text-lg sm:leading-8">
                {description}
              </p>
            </div>

            <div className="rounded-[1.8rem] border border-slate-200/70 bg-white/75 p-4 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                Why this sign-in feels different
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                Tierloom handles creators, brands, and agencies inside one product.
                The login flow keeps that complexity invisible to the user while
                still preserving the role accuracy the backend needs.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {highlights.map((item, index) => (
                <div
                  key={item.label}
                  className="auth-dark-card relative overflow-hidden rounded-[1.7rem] border border-slate-200/70 p-5 backdrop-blur-md dark:border-white/10"
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-20 bg-gradient-to-br ${highlightAccents[index % highlightAccents.length]} opacity-90`}
                  />
                  <div className="relative">
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                      Platform advantage
                    </p>
                    <p className="font-heading mt-3 text-lg font-semibold text-slate-950 dark:text-white">
                      {item.label}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {item.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="order-1 lg:order-2 lg:justify-self-end lg:w-full lg:max-w-[36rem]">
            <div className="auth-paper soft-ring relative isolate overflow-hidden rounded-[2rem] border border-white/55 p-4 text-slate-950 sm:p-6 lg:p-7">
              <div className="absolute inset-0 rounded-[inherit] border border-white/45" />
              <div className="absolute -right-16 top-0 size-44 rounded-full bg-cyan-300/20 blur-3xl" />
              <div className="absolute -left-12 bottom-0 size-40 rounded-full bg-amber-300/16 blur-3xl" />
              <div className="grid-surface absolute inset-0 opacity-[0.05] [mask-image:linear-gradient(180deg,rgba(255,255,255,0.92),transparent_90%)]" />
              <div className="relative">{children}</div>
            </div>
          </section>
        </div>

        <footer className="pb-2 text-sm text-slate-500 dark:text-slate-400/90">
          {footer}
        </footer>
      </div>
    </main>
  );
}
