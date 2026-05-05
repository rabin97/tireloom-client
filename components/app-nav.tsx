"use client";

import * as React from "react";
import {
  Bell,
  Briefcase,
  Compass,
  Crown,
  FileText,
  Home,
  LogOut,
  Menu,
  Megaphone,
  MessageSquareMore,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { NotificationBell } from "@/features/notifications/components/notification-bell";

import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { SystemRole } from "@/features/auth/types";
import { cn } from "@/lib/utils";
import { useSignOutMutation } from "@/redux/features/auth/authApi";
import { DeleteSessionCookie } from "@/lib/session";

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
    {
      id: "discover",
      label: "Discover",
      href: "/discover",
      icon: Compass,
      mobileIcon: Home,
    },
    ...(systemRole === "CREATOR"
      ? [
          {
            id: "campaigns",
            label: "Campaigns",
            href: "/campaigns",
            icon: Megaphone,
          },
        ]
      : []),
    { id: "inbox", label: "Inbox", href: "/inbox", icon: MessageSquareMore },
    ...(systemRole === "BRAND" || systemRole === "AGENCY"
      ? [
          {
            id: "workspace",
            label: "Workspace",
            href: workspaceHref,
            icon: Briefcase,
          },
        ]
      : []),
    { id: "profile", label: "Profile", href: profileHref, icon: User },
  ];
  const mobileMenuItems = [
    ...(accessToken
      ? [
          {
            id: "notifications",
            label: "Notifications",
            href: "/notifications",
            icon: Bell,
          },
        ]
      : []),
    { id: "settings", label: "Settings", href: "/profile", icon: Settings },
    {
      id: "privacy",
      label: "Privacy policy",
      href: "/privacy-policy",
      icon: ShieldCheck,
    },
    { id: "billing", label: "Plans", href: "/payment", icon: FileText },
  ];

  function isActive(href: string) {
    if (href === workspaceHref || href.startsWith("/workspace")) {
      return pathname.startsWith("/workspace");
    }
    return pathname.startsWith(href);
  }

  const [signOut] = useSignOutMutation();

 async function handleSignOut() {
  startSignOutTransition(async () => {
    try {
      await signOut().unwrap(); // calls POST /auth/sign-out, sends token via baseQueryWithReauth
    } catch {
      // best-effort — even if backend call fails, clear session locally
    } finally {
      await DeleteSessionCookie(); // server action deletes httpOnly cookie
      router.replace('/login');
      router.refresh();
    }
  });
}

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/[0.97] backdrop-blur-md dark:border-white/[0.07] dark:bg-[#0a1220]/[0.97]">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center gap-1.5 px-2 sm:gap-2 sm:px-6 lg:gap-3 lg:px-8">
        {/* Logo */}
        <Link href="/discover" className="flex shrink-0 items-center gap-2.5 lg:mr-1">
          <div className="flex size-8 items-center justify-center rounded-[0.3rem] bg-[#0a66c2] text-sm font-bold text-white shadow-sm">
            T
          </div>
          <span className="font-heading hidden text-[1.05rem] font-semibold tracking-tight text-slate-950 dark:text-white sm:block">
            Tierloom
          </span>
        </Link>

        <nav
          className="flex min-w-0 flex-1 items-stretch justify-around sm:mx-auto sm:max-w-[14rem] sm:flex-[0_1_14rem] sm:justify-between lg:hidden"
          aria-label="Primary"
        >
          {navItems.map((item) => {
            const Icon = item.mobileIcon ?? item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-label={item.label}
                className={cn(
                  "relative flex h-14 min-w-0 flex-1 items-center justify-center px-1 transition sm:min-w-10 sm:flex-none sm:px-0",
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

        <Sheet>
          <SheetTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="ml-0.5 size-9 shrink-0 text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader className="pr-12">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-[0.3rem] bg-[#0a66c2] text-base font-bold text-white shadow-sm">
                  T
                </div>
                <div className="min-w-0">
                  <SheetTitle>Tierloom</SheetTitle>
                  <SheetDescription className="truncate">
                    {identity || roleLabel
                      ? [identity, roleLabel].filter(Boolean).join(" · ")
                      : "Creator commerce workspace"}
                  </SheetDescription>
                </div>
              </div>
            </SheetHeader>

            <div className="flex flex-1 flex-col gap-5 px-5 pb-5">
              <SheetClose asChild>
                <Link
                  href="/payment"
                  className="rounded-lg border border-cyan-200 bg-cyan-50/80 p-4 text-slate-950 transition hover:border-cyan-300 hover:bg-cyan-50 dark:border-cyan-300/20 dark:bg-cyan-300/10 dark:text-white dark:hover:bg-cyan-300/14"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-cyan-600 text-white">
                      <Crown className="size-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">
                        Upgrade to Premium
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-slate-600 dark:text-slate-300">
                        Advanced targeting, richer analytics, and priority
                        discovery tools.
                      </span>
                    </span>
                  </div>
                </Link>
              </SheetClose>

              <nav className="space-y-1" aria-label="Menu">
                {mobileMenuItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);

                  return (
                    <SheetClose asChild key={item.id}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition",
                          active
                            ? "bg-slate-100 text-slate-950 dark:bg-white/[0.06] dark:text-white"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white",
                        )}
                      >
                        <Icon className="size-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SheetClose>
                  );
                })}
              </nav>

              <div className="mt-auto border-t border-slate-200 pt-4 dark:border-white/[0.08]">
                <SheetClose asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-10 w-full justify-start gap-3 rounded-md px-3 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                  >
                    <LogOut className="size-4" />
                    <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
                  </Button>
                </SheetClose>
              </div>
            </div>
          </SheetContent>
        </Sheet>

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
        <div className="ml-auto hidden shrink-0 items-center gap-0.5 lg:flex">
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
