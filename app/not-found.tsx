"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Home,
  LogIn,
  LayoutGrid,
} from "lucide-react";

export default function NotFound() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Set mounted client-side to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch the current user session from Redux
  const { data: currentUser, isError, isLoading } = useGetCurrentUserQuery(undefined, {
    skip: !mounted,
  });

  const isAuthenticated = mounted && !isLoading && !isError && !!currentUser;

  return (
    <main className="relative min-h-screen w-full flex flex-col justify-between bg-background text-foreground py-12 px-6 md:px-12 lg:px-20 overflow-x-hidden">
      {/* Subtle grid pattern background */}
      <div className="grid-surface absolute inset-0 opacity-15 pointer-events-none" />

      {/* Glowing gradients matching Tierloom's design signature */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(133,92,255,0.12),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(251,191,36,0.06),transparent_30%),radial-gradient(circle_at_86%_18%,rgba(56,189,248,0.08),transparent_25%)] pointer-events-none" />

      {/* Sleek Minimal Branding Header */}
      <header className="relative w-full max-w-6xl mx-auto flex justify-center z-10 select-none">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex size-9 items-center justify-center rounded-md border-2 border-primary bg-transparent group-hover:scale-105 transition-transform duration-300">
            <Logo className="size-5 text-primary" />
          </div>
          <p className="font-heading text-xl font-bold leading-none tracking-tight text-slate-950 dark:text-white">
            Tierloom
          </p>
        </Link>
      </header>

      {/* Main Core Centered Content */}
      <section className="relative flex-1 flex items-center justify-center my-12 z-10">
        <div className="mx-auto w-full max-w-5xl text-center flex flex-col items-center">
          {/* Floating Typographic 404 with animation */}
          <h1 className="font-heading text-[8rem] sm:text-[11rem] font-black leading-none tracking-tighter bg-gradient-to-r from-primary via-indigo-500 to-amber-500 bg-clip-text text-transparent select-none animate-float py-2">
            404
          </h1>

          {/* Core Text Info */}
          <div className="max-w-3xl space-y-6">
            <h2 className="font-heading text-4xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-5xl lg:text-[4.5rem] lg:leading-[1.1]">
              It looks like you&apos;ve wandered off the grid.
            </h2>
            <p className="max-w-xl mx-auto text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              The page you are looking for does not exist. It may have been moved, renamed,
              or is temporarily unavailable. Let&apos;s get you back on track.
            </p>
          </div>

          {/* Contextual Action Buttons */}
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button
              onClick={() => router.back()}
              variant="outline"
              className="h-12 rounded-full border-slate-200 bg-white/80 px-6 text-base font-semibold text-slate-900 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10 transition-all flex items-center gap-2"
            >
              <ArrowLeft className="size-4" />
              Go Back
            </Button>
            
            {mounted && !isLoading && (
              <Button
                asChild
                className="h-12 rounded-full bg-primary px-8 text-base font-semibold text-primary-foreground hover:bg-primary/90 transition-all hover:scale-105"
              >
                {isAuthenticated ? (
                  <Link href="/discover">
                    <LayoutGrid className="size-4 mr-2" />
                    Go to Home
                  </Link>
                ) : (
                  <Link href="/login">
                    <LogIn className="size-4 mr-2" />
                    Log In
                  </Link>
                )}
              </Button>
            )}
            
            {/* Fallback button if redux is loading / mounting */}
            {(!mounted || isLoading) && (
              <Button
                asChild
                className="h-12 rounded-full bg-primary px-8 text-base font-semibold text-primary-foreground hover:bg-primary/90 transition-all hover:scale-105"
              >
                <Link href="/">
                  <Home className="size-4 mr-2" />
                  Back to Home
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Sleek Minimal Branded Copyright Footer */}
      <footer className="relative w-full max-w-6xl mx-auto flex justify-center z-10 select-none">
        <p className="text-xs font-semibold tracking-wide text-slate-400 dark:text-slate-500">
          © {new Date().getFullYear()} Tierloom. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
