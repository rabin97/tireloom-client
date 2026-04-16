"use client";

import {
  Bell,
  Briefcase,
  Compass,
  Home,
  LogOut,
  Megaphone,
  MessageSquareMore,
  Search,
  User,
} from "lucide-react";
import Link from "next/link";

import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ActivePage = "pulse" | "discover" | "campaigns" | "workspace" | "profile";

type AppNavProps = {
  activePage: ActivePage;
  identity?: string;
  roleLabel?: string;
  query?: string;
  onQueryChange?: (value: string) => void;
  onSignOut?: () => void;
  workspaceHref?: string;
};

export function AppNav({
  activePage,
  identity,
  roleLabel,
  query = "",
  onQueryChange,
  onSignOut,
  workspaceHref = "/workspace",
}: AppNavProps) {
  const navItems = [
    { id: "pulse" as const, label: "Pulse", href: "/pulse", icon: Home },
    { id: "discover" as const, label: "Discover", href: "/discover", icon: Compass },
    { id: "campaigns" as const, label: "Campaigns", href: "/campaigns", icon: Megaphone },
    { id: "workspace" as const, label: "Workspace", href: workspaceHref, icon: Briefcase },
    { id: "profile" as const, label: "Profile", href: "/profile-new", icon: User },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/[0.97] backdrop-blur-md dark:border-white/[0.07] dark:bg-[#0a1220]/[0.97]">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="mr-1 flex shrink-0 items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 via-blue-500 to-teal-400 text-sm font-bold text-white shadow-sm">
            T
          </div>
          <span className="font-heading hidden text-[1.05rem] font-semibold tracking-tight text-slate-950 dark:text-white sm:block">
            Tierloom
          </span>
        </Link>

        {/* Search — only rendered when handler is provided */}
        {onQueryChange && (
          <label className="flex h-9 w-full max-w-[200px] items-center gap-2 rounded-md border border-slate-200 bg-slate-100/80 px-3 transition focus-within:border-slate-300 focus-within:bg-white dark:border-white/[0.09] dark:bg-white/[0.05] dark:focus-within:border-white/20 dark:focus-within:bg-white/[0.08]">
            <Search className="size-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
            <input
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search..."
            />
          </label>
        )}

        {/* Center nav */}
        <nav className="mx-auto hidden items-stretch lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.id === activePage;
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

          <ModeToggle />

          <Button
            size="icon"
            variant="ghost"
            aria-label="Messages"
            className="size-9 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <MessageSquareMore className="size-[1.15rem]" />
          </Button>

          <Button
            size="icon"
            variant="ghost"
            aria-label="Notifications"
            className="size-9 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <Bell className="size-[1.15rem]" />
          </Button>

          {onSignOut && (
            <Button
              size="sm"
              variant="ghost"
              className="ml-1 rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
              onClick={onSignOut}
            >
              <LogOut className="size-4" />
              <span className="hidden sm:block">Sign out</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
