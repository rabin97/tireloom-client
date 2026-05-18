import React from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";

export function AuthFooter() {
  return (
    <footer className="w-full border-t border-slate-200/80 bg-white/50 px-4 py-8 dark:border-white/[0.08] dark:bg-slate-950/30 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[90rem] flex-col items-center justify-between gap-6 text-sm text-slate-500 dark:text-slate-400 md:flex-row">
        <div className="flex items-center gap-3">
          <Logo className="size-6" />
          <p>© {new Date().getFullYear()} Tierloom. All rights reserved.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-6 font-medium">
          <Link href="/privacy-policy" className="transition-colors hover:text-slate-900 dark:hover:text-white">
            Privacy Policy
          </Link>
          <Link href="/terms-and-conditions" className="transition-colors hover:text-slate-900 dark:hover:text-white">
            Terms &amp; Conditions
          </Link>
          <Link href="/help" className="transition-colors hover:text-slate-900 dark:hover:text-white">
            Help Center
          </Link>
          <Link href="/contact" className="transition-colors hover:text-slate-900 dark:hover:text-white">
            Contact Us
          </Link>
        </div>
      </div>
    </footer>
  );
}
