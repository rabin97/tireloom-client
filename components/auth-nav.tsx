"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import { DeleteSessionCookie } from "@/lib/session";

type AuthNavProps = {
  mode?: "login" | "register" | "onboarding";
};

export function AuthNav({ mode = "login" }: AuthNavProps) {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0f1a2e]/90 shadow-sm transition-all duration-300">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex size-9 items-center justify-center rounded-md border-2 border-primary bg-transparent transition-colors group-hover:bg-primary/5">
            <Logo className="size-5 text-primary" />
          </div>
          <div className="hidden min-w-0 sm:block">
            <p className="font-heading text-xl font-bold leading-none tracking-tight text-slate-950 dark:text-white">
              Tierloom
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-3 sm:gap-6">
          <ModeToggle />
          {mode === "login" && (
            <div className="flex items-center gap-4">
              <span className="hidden text-sm font-medium text-slate-600 dark:text-slate-300 sm:inline">
                Don&apos;t have an account?
              </span>
              <Button
                asChild
                className="rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 hover:-translate-y-[1px] transition-all duration-300"
              >
                <Link href="/register">Sign up</Link>
              </Button>
            </div>
          )}
          {mode === "register" && (
            <div className="flex items-center gap-4">
              <span className="hidden text-sm font-medium text-slate-600 dark:text-slate-300 sm:inline">
                Already have an account?
              </span>
              <Button
                asChild
                variant="outline"
                className="rounded-full border-slate-200 px-6 text-sm font-semibold text-slate-950 hover:bg-slate-50 dark:border-white/10 dark:text-white dark:hover:bg-white/5 transition-all duration-300"
              >
                <Link href="/login">Log in</Link>
              </Button>
            </div>
          )}
          {mode === "onboarding" && (
            <Button
              variant="ghost"
              className="rounded-full px-5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white transition-all"
              onClick={async () => {
                await DeleteSessionCookie();
                router.push("/login");
              }}
            >
              Switch account
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
