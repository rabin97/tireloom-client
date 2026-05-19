import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";

const navigation = [
  { label: "Platform", href: "/#platform" },
  { label: "Creators", href: "/#creators" },
  { label: "Workflow", href: "/#workflow" },
  { label: "Testimonials", href: "/#testimonials" },
  { label: "FAQ", href: "/#faq" },
];

export function LandingNav() {
  return (
    <header className="absolute inset-x-0 top-0 z-50 w-full px-4 py-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex h-16 w-full max-w-[90rem] items-center justify-between rounded-full border border-slate-200/80 bg-white/88 px-3 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/80 sm:px-4">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-3 rounded-full px-2 py-1.5 text-slate-950 transition-colors hover:bg-slate-950/5 dark:text-white dark:hover:bg-white/8"
        >
          <Logo className="size-10" />
          <div className="hidden min-w-0 sm:block">
            <p className="font-heading text-lg font-semibold leading-none tracking-tight">
              Tierloom
            </p>
            <p className="mt-1 text-[0.68rem] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              creator commerce
            </p>
          </div>
        </Link>

        <nav className="hidden items-center rounded-full border border-slate-200/70 bg-slate-50/80 p-1 text-sm text-slate-600 shadow-inner shadow-white/60 dark:border-white/10 dark:bg-white/6 dark:text-slate-300 lg:flex">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-2 transition-colors hover:bg-white hover:text-slate-950 hover:shadow-sm dark:hover:bg-white/10 dark:hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <ModeToggle />
          <Button
            asChild
            variant="ghost"
            className="rounded-full px-5 text-slate-700 hover:bg-slate-950/5 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Link href="/login">Login</Link>
          </Button>
          <Button
            asChild
            className="animate-pulse-glow rounded-full bg-slate-950 px-5 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            <Link href="/register">Create account</Link>
          </Button>
        </div>

        <div className="flex items-center gap-2 sm:hidden">
          <Button
            asChild
            variant="ghost"
            className="h-9 rounded-full px-3 text-sm text-slate-700 hover:bg-slate-950/5 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Link href="/login">Login</Link>
          </Button>
          <Button
            asChild
            className="h-9 rounded-full bg-slate-950 px-3 text-sm text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            <Link href="/register">Sign up</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
