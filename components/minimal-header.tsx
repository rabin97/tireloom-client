import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";

export function MinimalHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-50 w-full px-4 py-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex h-16 w-full max-w-[90rem] items-center justify-between rounded-full border border-slate-200/80 bg-white/80 px-3 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/80 sm:px-4">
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

        <div className="flex items-center gap-3">
          <ModeToggle />
          <Button
            asChild
            variant="ghost"
            className="rounded-full px-4 text-slate-700 hover:bg-slate-950/5 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white flex items-center gap-2"
          >
            <Link href="/">
              <ArrowLeft className="size-4" />
              <span className="hidden sm:inline">Back to home</span>
              <span className="sm:hidden">Home</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
