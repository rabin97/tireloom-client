import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";

export function MinimalHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0f1a2e]/90 shadow-sm transition-all duration-300">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex size-9 items-center justify-center rounded-md border-2 border-primary bg-transparent transition-colors group-hover:bg-primary/5">
            <Logo className="size-5 text-primary" />
          </div>
          <div className="hidden min-w-0 sm:block">
            <p className="font-heading text-lg font-bold leading-none tracking-tight text-slate-950 dark:text-white">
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
            className="rounded-full px-5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white transition-all flex items-center gap-2"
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
