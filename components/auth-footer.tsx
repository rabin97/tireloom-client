import React from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";

export function AuthFooter() {
  return (
    <footer className="relative z-10 w-full border-t border-slate-200/50 bg-slate-50/50 px-4 py-12 dark:border-white/[0.05] dark:bg-slate-900/10 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 text-sm text-slate-500 dark:text-slate-400 md:flex-row">
        <div className="flex items-center gap-3">
          <div className="flex size-7 items-center justify-center rounded border border-primary/20 bg-primary/5">
            <Logo className="size-4 text-primary" />
          </div>
          <p>© {new Date().getFullYear()} Tierloom. All rights reserved.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-6 font-medium">
          <Link href="/privacy-policy" className="transition-colors hover:text-primary dark:hover:text-primary-foreground">
            Privacy Policy
          </Link>
          <Link href="/terms-and-conditions" className="transition-colors hover:text-primary dark:hover:text-primary-foreground">
            Terms &amp; Conditions
          </Link>
          <Link href="/help" className="transition-colors hover:text-primary dark:hover:text-primary-foreground">
            Help Center
          </Link>
          <Link href="/contact" className="transition-colors hover:text-primary dark:hover:text-primary-foreground">
            Contact Us
          </Link>
        </div>
      </div>
    </footer>
  );
}
