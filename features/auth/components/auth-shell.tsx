import Link from "next/link";
import type { ReactNode } from "react";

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
              <p className="text-xs text-slate-400">creator commerce platform</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-4 text-sm text-slate-300 sm:flex">
            <Link className="transition-colors hover:text-white" href="/">
              Home
            </Link>
            <Link className="transition-colors hover:text-white" href="/login">
              Login
            </Link>
            <Link className="transition-colors hover:text-white" href="/register">
              Register
            </Link>
          </nav>
        </header>

        <div className="grid flex-1 gap-10 py-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <section className="space-y-8">
            <div className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-100">
              {eyebrow}
            </div>

            <div className="space-y-5">
              <h1 className="font-heading max-w-2xl text-5xl font-semibold tracking-[-0.05em] text-white sm:text-6xl">
                {title}
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300">
                {description}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {highlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-[1.5rem] border border-white/10 bg-slate-950/30 p-4 backdrop-blur-md"
                >
                  <p className="font-heading text-lg font-semibold text-white">
                    {item.label}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="glass-panel soft-ring rounded-[2rem] border border-white/70 p-5 text-slate-950 sm:p-6 lg:p-8">
            {children}
          </section>
        </div>

        <footer className="pb-2 text-sm text-slate-400">{footer}</footer>
      </div>
    </main>
  );
}
