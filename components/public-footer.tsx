import Link from "next/link";
import { Logo } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";

export function PublicFooter() {
  const links = [
    { label: "Platform", href: "/#platform" },
    { label: "Insights", href: "/insights" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms", href: "/terms-and-conditions" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <footer className="relative bg-slate-50/50 dark:bg-slate-900/20 overflow-hidden">
      {/* Creative Premium Footer */}
      <div className="relative border-t border-slate-200/50 dark:border-white/5 bg-white/50 dark:bg-slate-950/50 backdrop-blur-2xl">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-8 pt-16 pb-8">
          
          {/* Top Row: Brand & Links */}
          <div className="grid gap-12 lg:grid-cols-[1fr_auto] items-start mb-24">
            <div className="max-w-xs space-y-6">
              <Link
                href="/"
                className="flex items-center gap-2 transition-opacity hover:opacity-80 group"
              >
                <div className="flex size-9 items-center justify-center rounded-md border-2 border-primary bg-transparent">
                  <Logo className="size-5 text-primary" />
                </div>
                <p className="font-heading text-xl font-bold leading-none tracking-tight text-slate-950 dark:text-white">
                  Tierloom
                </p>
              </Link>
              <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                The operating system for modern creator networks, brands, and agencies. Trust built-in, from discovery to payment.
              </p>
            </div>

            <nav className="flex flex-wrap gap-x-12 gap-y-6">
              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group relative text-sm font-medium text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                >
                  {item.label}
                  <span className="absolute -bottom-1 left-0 h-px w-0 bg-primary transition-all duration-300 group-hover:w-full" />
                </Link>
              ))}
            </nav>
          </div>

          {/* Bottom Row: Utilities & Copyright */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              © {new Date().getFullYear()} Tierloom Technologies.
            </p>
            
            <div className="flex items-center gap-4 rounded-full border border-slate-200/80 bg-white/80 p-1.5 pr-4 shadow-sm dark:border-white/10 dark:bg-slate-900/80 backdrop-blur-xl">
              <ModeToggle />
              <div className="h-4 w-px bg-slate-200 dark:bg-white/10" />
              <span className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                Appearance
              </span>
            </div>
          </div>
        </div>

        {/* Giant Typographic Background Logo */}
        <div className="pointer-events-none select-none overflow-hidden flex justify-center w-full">
          <span className="font-heading text-[18vw] leading-[0.75] font-black tracking-tighter text-slate-900/[0.03] dark:text-white/[0.02]">
            TIERLOOM
          </span>
        </div>
      </div>
    </footer>
  );
}
