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
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-white/[0.08] dark:bg-slate-950/90 px-4 py-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex h-14 w-full max-w-[90rem] items-center justify-between">
        <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-90">
          <Logo className="size-9" />
          <div className="hidden sm:block min-w-0">
            <p className="font-heading text-lg font-semibold leading-none tracking-tight text-slate-950 dark:text-white">
              Tierloom
            </p>
            <p className="mt-1 text-[0.68rem] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              creator commerce
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-3 sm:gap-4">
          <ModeToggle />
          {mode === "login" && (
            <div className="flex items-center gap-2">
              <span className="hidden text-sm text-slate-500 dark:text-slate-400 sm:inline">
                Don&apos;t have an account?
              </span>
              <Button
                asChild
                variant="outline"
                className="rounded-full border-slate-200 dark:border-white/[0.08] text-slate-950 dark:text-white hover:bg-slate-50 dark:hover:bg-white/[0.04]"
              >
                <Link href="/register">Sign up</Link>
              </Button>
            </div>
          )}
          {mode === "register" && (
            <div className="flex items-center gap-2">
              <span className="hidden text-sm text-slate-500 dark:text-slate-400 sm:inline">
                Already have an account?
              </span>
              <Button
                asChild
                variant="outline"
                className="rounded-full border-slate-200 dark:border-white/[0.08] text-slate-950 dark:text-white hover:bg-slate-50 dark:hover:bg-white/[0.04]"
              >
                <Link href="/login">Login</Link>
              </Button>
            </div>
          )}
          {mode === "onboarding" && (
            <Button
              variant="ghost"
              className="rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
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
