import Link from "next/link";
import { Logo } from "@/components/logo";

export function PublicFooter() {
  const links = [
    { label: "Platform", href: "/#platform" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms-and-conditions" },
    { label: "Contact Us", href: "/contact" },
  ];

  return (
    <footer className="w-full px-4 pb-12 pt-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[90rem] rounded-3xl border border-slate-200/80 bg-white/88 px-6 py-10 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/80 sm:px-12 sm:py-12">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
          {/* Brand Lockup (Exact match to LandingNav) */}
          <Link
            href="/"
            className="flex items-center gap-3 w-fit rounded-full transition-opacity hover:opacity-80"
          >
            <Logo className="size-10" />
            <div>
              <p className="font-heading text-lg font-semibold leading-none tracking-tight text-slate-950 dark:text-white">
                Tierloom
              </p>
              <p className="mt-1 text-[0.68rem] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                creator commerce
              </p>
            </div>
          </Link>

          {/* Navigation Pill (Exact match to LandingNav style) */}
          <nav className="flex flex-wrap items-center gap-1 rounded-3xl sm:rounded-full border border-slate-200/70 bg-slate-50/80 p-1.5 text-sm text-slate-600 shadow-inner shadow-white/60 dark:border-white/10 dark:bg-white/6 dark:text-slate-300">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-2xl sm:rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium transition-colors hover:bg-white hover:text-slate-950 hover:shadow-sm dark:hover:bg-white/10 dark:hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-slate-200/80 pt-8 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} Tierloom Technologies Private Limited. All rights reserved.</p>

          <div className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-4 py-2 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            <span className="font-semibold tracking-wide">All Systems Operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
