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
                creator commerce platform
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-2 text-sm text-slate-300 sm:flex">
            <Link
              className="rounded-full px-3 py-2 transition hover:bg-white/8 hover:text-white"
              href="/"
            >
              Home
            </Link>
            <Link
              className="rounded-full px-3 py-2 transition hover:bg-white/8 hover:text-white"
              href="/login"
            >
              Login
            </Link>
            <Link
              className="rounded-full px-3 py-2 transition hover:bg-white/8 hover:text-white"
              href="/register"
            >
              Register
            </Link>
            <ModeToggle />
          </nav>
        </header>

        <div className="grid flex-1 gap-12 py-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <section className="space-y-8 lg:pr-8">
            <div className="inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-50 shadow-[0_12px_30px_rgba(34,211,238,0.1)]">
              {eyebrow}
            </div>

            <div className="space-y-6">
              <h1 className="font-heading max-w-2xl text-5xl font-semibold tracking-[-0.055em] text-white sm:text-6xl">
                {title}
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300/95">
                {description}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {highlights.map((item, index) => (
                <div
                  key={item.label}
                  className="auth-dark-card relative overflow-hidden rounded-[1.7rem] border border-white/10 p-5 backdrop-blur-md"
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-20 bg-gradient-to-br ${highlightAccents[index % highlightAccents.length]} opacity-90`}
                  />
                  <div className="relative">
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-cyan-100/80">
                      Platform advantage
                    </p>
                    <p className="font-heading mt-3 text-lg font-semibold text-white">
                      {item.label}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      {item.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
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

        <footer className="pb-2 text-sm text-slate-400/90">{footer}</footer>
      </div>
    </main>
  );
}
