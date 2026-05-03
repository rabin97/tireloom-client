"use client";

import * as React from "react";
import {
  Briefcase,
  Compass,
  Home,
  LogOut,
  Megaphone,
  MessageSquareMore,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { NotificationBell } from "@/features/notifications/components/notification-bell";

import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { signOutEverywhere } from "@/features/auth/client-session";
import type { SystemRole } from "@/features/auth/types";
import { cn } from "@/lib/utils";

type AppNavProps = {
  identity?: string;
  roleLabel?: string;
  systemRole?: SystemRole;
  workspaceHref?: string;
  profileHref?: string;
  accessToken?: string;
};

export function AppNav({
  identity,
  roleLabel,
  systemRole,
  workspaceHref = "/workspace",
  profileHref = "/profile-new",
  accessToken,
}: AppNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSigningOut, startSignOutTransition] = React.useTransition();

  const navItems = [
    { id: "discover", label: "Discover", href: "/discover", icon: Compass, mobileIcon: Home },
    ...(systemRole === "CREATOR"
      ? [{ id: "campaigns", label: "Campaigns", href: "/campaigns", icon: Megaphone }]
      : []),
    { id: "inbox", label: "Inbox", href: "/inbox", icon: MessageSquareMore },
    ...(systemRole === "BRAND" || systemRole === "AGENCY"
      ? [{ id: "workspace", label: "Workspace", href: workspaceHref, icon: Briefcase }]
      : []),
    { id: "profile", label: "Profile", href: profileHref, icon: User },
  ];

  function isActive(href: string) {
    if (href === workspaceHref || href.startsWith("/workspace")) {
      return pathname.startsWith("/workspace");
    }
    return pathname.startsWith(href);
  }

  function handleSignOut() {
    startSignOutTransition(async () => {
      try {
        await signOutEverywhere();
      } finally {
        router.replace("/login");
        router.refresh();
      }
    });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/[0.97] backdrop-blur-md dark:border-white/[0.07] dark:bg-[#0a1220]/[0.97]">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center gap-1.5 px-2 sm:gap-3 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/discover" className="mr-1 flex shrink-0 items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-[0.3rem] bg-[#0a66c2] text-sm font-bold text-white shadow-sm">
            T
          </div>
          <span className="font-heading hidden text-[1.05rem] font-semibold tracking-tight text-slate-950 dark:text-white sm:block">
            Tierloom
          </span>
        </Link>

        <nav className="flex min-w-0 flex-1 items-stretch justify-around lg:hidden" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.mobileIcon ?? item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-label={item.label}
                className={cn(
                  "relative flex h-14 min-w-0 flex-1 items-center justify-center px-1 transition",
                  active
                    ? "text-slate-950 dark:text-white"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200",
                )}
              >
                <Icon className={cn("size-5", active ? "stroke-[2.4]" : "stroke-[1.8]")} />
                {active && (
                  <span className="absolute bottom-0 left-1/2 h-[2px] w-8 -translate-x-1/2 rounded-t-sm bg-slate-900 dark:bg-white" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Center nav */}
        <nav className="mx-auto hidden items-stretch lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "relative flex h-14 flex-col items-center justify-center gap-[3px] px-4 text-[0.7rem] font-medium tracking-[0.02em] transition",
                  active
                    ? "text-slate-950 dark:text-white"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200",
                )}
              >
                <Icon className={cn("size-[1.2rem]", active ? "stroke-[2]" : "stroke-[1.6]")} />
                <span>{item.label}</span>
                {active && (
                  <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-t-sm bg-slate-900 dark:bg-white" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          {(identity || roleLabel) && (
            <div className="mr-2 hidden flex-col items-end text-right sm:flex">
              {identity && (
                <span className="text-sm font-semibold text-slate-950 dark:text-white leading-tight">
                  {identity}
                </span>
              )}
              {roleLabel && (
                <span className="text-[0.68rem] tracking-[0.06em] text-slate-500 dark:text-slate-400 leading-tight">
                  {roleLabel}
                </span>
              )}
            </div>
          )}

          <div className="hidden sm:block">
            <ModeToggle />
          </div>

          {accessToken ? (
            <NotificationBell token={accessToken} />
          ) : null}

          <Button
            size="sm"
            variant="ghost"
            className="ml-1 rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            <LogOut className="size-4" />
            <span className="hidden sm:block">{isSigningOut ? "Signing out..." : "Sign out"}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
