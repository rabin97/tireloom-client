"use client";

import * as React from "react";
import {
  Bell,
  Briefcase,
  ChevronDown,
  Clock,
  Compass,
  Crown,
  FileText,
  HelpCircle,
  LogOut,
  Megaphone,
  MessageSquareMore,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  User,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { useGetInboxSummaryQuery } from "@/redux/features/inbox/inboxApi";
import { useGetUnreadNotificationCountQuery } from "@/redux/features/notifications/notificationsApi";
import {
  usePollingInterval,
  useRefetchOnFocus,
} from "@/hooks/use-visibility-polling";
import { DeleteSessionCookie } from "@/lib/session";

type AppNavProps = {
  identity?: string;
  roleLabel?: string;
  systemRole?: SystemRole;
  workspaceHref?: string;
  profileHref?: string;
  avatarUrl?: string | null;
  isPremium?: boolean;
  fullName?: string;
  headline?: string | null;
};

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function AppNavUserAvatar({
  avatarUrl,
  fullName,
  identity,
  accent,
  isPremium,
  className,
}: {
  avatarUrl?: string | null;
  fullName?: string;
  identity?: string;
  accent: string;
  isPremium: boolean;
  className?: string;
}) {
  const fallbackName = fullName || identity || "User";

  return (
    <Avatar
      className={cn(
        "border border-slate-200 dark:border-white/10",
        className,
        isPremium &&
          "border-transparent bg-[conic-gradient(from_210deg,#8f5b12,#f7d67a,#fff4bd,#d39a2d,#8f5b12)] p-[2px] shadow-[0_0_0_1px_rgba(217,160,54,0.35),0_6px_16px_rgba(217,160,54,0.16)] after:border-amber-200/70 dark:after:border-amber-200/60",
      )}
    >
      {avatarUrl ? (
        <AvatarImage
          src={avatarUrl}
          alt={`${fallbackName} profile picture`}
        />
      ) : null}
      <AvatarFallback
        className={cn(
          "bg-gradient-to-br font-semibold text-slate-950",
          accent,
        )}
      >
        {getInitials(fallbackName)}
      </AvatarFallback>
    </Avatar>
  );
}

export function AppNav({
  identity,
  roleLabel,
  systemRole,
  workspaceHref = "/workspace",
  profileHref = "/profile-new",
  avatarUrl,
  isPremium = false,
  fullName,
  headline,
}: AppNavProps) {
  const pathname = usePathname();
  if (pathname === "/premium/upgrade") return null;
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentSearchQuery =
    searchParams.get("q") ?? searchParams.get("query") ?? "";
  const [navSearchQuery, setNavSearchQuery] =
    React.useState(currentSearchQuery);
  const [isMobileSearchActive, setIsMobileSearchActive] = React.useState(false);

  const [isSigningOut, startSignOutTransition] = React.useTransition();
  const { unreadInboxCount } = useGetInboxSummaryQuery(undefined, {
    pollingInterval: 30_000,
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
    selectFromResult: ({ data }) => ({
      unreadInboxCount: data?.totalUnread ?? 0,
    }),
  });
  const inboxBadgeLabel =
    unreadInboxCount > 99 ? "99+" : String(unreadInboxCount);

  const notifPollingInterval = usePollingInterval(30_000);
  const { data: unreadNotifCount = 0, refetch: refetchNotifCount } =
    useGetUnreadNotificationCountQuery(undefined, {
      pollingInterval: notifPollingInterval,
    });
  useRefetchOnFocus(refetchNotifCount);
  const notifBadgeLabel =
    unreadNotifCount > 99 ? "99+" : String(unreadNotifCount);

  const desktopNavItems = [
    {
      id: "discover",
      label: "Discover",
      href: "/discover",
      icon: Compass,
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
    {
      id: "notifications",
      label: "Notifications",
      href: "/notifications",
      icon: Bell,
    },
  ];
  const mobileNavItems = [
    { id: "search", label: "Search", href: "/search", icon: Search },
    ...desktopNavItems.slice(1),
  ];
  const mobileMenuItems = [
    {
      id: "profile",
      label: "View profile",
      href: profileHref,
      icon: User,
    },
    { id: "wallet", label: "Wallet", href: "/wallet", icon: Wallet },
    {
      id: "settings",
      label: "Settings & Privacy",
      href: "/settings",
      icon: Settings,
    },
    {
      id: "premium",
      label: "Premium Subscription",
      href: "/premium/upgrade",
      icon: Crown,
    },
    { id: "help", label: "Help Center", href: "/help", icon: HelpCircle },
    {
      id: "privacy",
      label: "Privacy Policy",
      href: "/privacy-policy",
      icon: ShieldCheck,
    },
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
        router.replace("/login");
        router.refresh();
      }
    });
  }

  const toneStyles = {
    cyan: {
      accent: "from-cyan-300 via-sky-500 to-teal-300",
    },
    amber: {
      accent: "from-amber-300 via-orange-400 to-yellow-300",
    },
    violet: {
      accent: "from-violet-300 via-fuchsia-400 to-sky-300",
    },
  } as const;

  function currentActorTone(role?: SystemRole): keyof typeof toneStyles {
    if (role === "BRAND") return "amber";
    if (role === "AGENCY") return "violet";
    return "cyan";
  }

  const [profileMenuOpen, setProfileMenuOpen] = React.useState(false);
  const profileMenuRef = React.useRef<HTMLDivElement>(null);

  const [searchHistory, setSearchHistory] = React.useState<string[]>([]);
  const [showDesktopSuggestions, setShowDesktopSuggestions] = React.useState(false);
  const [showMobileSuggestions, setShowMobileSuggestions] = React.useState(false);

  const desktopSearchRef = React.useRef<HTMLFormElement>(null);
  const mobileSearchRef = React.useRef<HTMLFormElement>(null);

  React.useEffect(() => {
    const historyJson = localStorage.getItem("search_history");
    if (historyJson) {
      try {
        setSearchHistory(JSON.parse(historyJson));
      } catch {
        setSearchHistory([]);
      }
    }
  }, []);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
      if (
        desktopSearchRef.current &&
        !desktopSearchRef.current.contains(event.target as Node)
      ) {
        setShowDesktopSuggestions(false);
      }
      if (
        mobileSearchRef.current &&
        !mobileSearchRef.current.contains(event.target as Node)
      ) {
        setShowMobileSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  React.useEffect(() => {
    if (pathname.startsWith("/search")) {
      setNavSearchQuery(currentSearchQuery.toLowerCase());
    }
  }, [currentSearchQuery, pathname]);

  const filteredSuggestions = React.useMemo(() => {
    const trimmed = navSearchQuery.trim().toLowerCase();
    if (!trimmed) return searchHistory;
    return searchHistory.filter((item) => item.includes(trimmed));
  }, [navSearchQuery, searchHistory]);

  function saveToSearchHistory(query: string) {
    const trimmed = query.trim();
    if (!trimmed) return;
    const lowercaseQuery = trimmed.toLowerCase();
    const updatedHistory = [
      lowercaseQuery,
      ...searchHistory.filter((item) => item !== lowercaseQuery),
    ].slice(0, 10);
    setSearchHistory(updatedHistory);
    localStorage.setItem("search_history", JSON.stringify(updatedHistory));
  }

  function executeSearch(query: string) {
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/search");
      return;
    }
    saveToSearchHistory(trimmed);
    const lowercase = trimmed.toLowerCase();
    setNavSearchQuery(lowercase);
    setShowDesktopSuggestions(false);
    setShowMobileSuggestions(false);
    setIsMobileSearchActive(false);
    router.push(
      `/search?${new URLSearchParams({ q: lowercase, type: "posts" }).toString()}`,
    );
  }

  function deleteHistoryItem(itemToDelete: string, event: React.MouseEvent) {
    event.stopPropagation();
    const updatedHistory = searchHistory.filter((item) => item !== itemToDelete);
    setSearchHistory(updatedHistory);
    localStorage.setItem("search_history", JSON.stringify(updatedHistory));
  }

  function clearAllHistory(event: React.MouseEvent) {
    event.stopPropagation();
    setSearchHistory([]);
    localStorage.removeItem("search_history");
  }

  function handleNavSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    executeSearch(navSearchQuery);
  }

  const userTone = toneStyles[currentActorTone(systemRole)];
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/[0.97] backdrop-blur-md dark:border-white/[0.07] dark:bg-[#0a1220]/[0.97]">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center gap-1.5 px-2 sm:gap-2 sm:px-6 md:gap-3 lg:px-8">
        {/* Logo */}
        <Link
          href="/discover"
          className={cn(
            "flex shrink-0 items-center gap-2.5 md:mr-1",
            isMobileSearchActive ? "hidden md:flex" : "flex"
          )}
        >
          <Logo className="size-8" />
          <span className="font-heading hidden text-[1.05rem] font-semibold tracking-tight text-slate-950 dark:text-white sm:block">
            Tierloom
          </span>
        </Link>

        {!isMobileSearchActive ? (
          <nav
            className="flex min-w-0 flex-1 items-stretch justify-around sm:mx-auto sm:max-w-56 sm:flex-[0_1_14rem] sm:justify-between md:hidden"
            aria-label="Primary"
          >
            {mobileNavItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return item.id === "search" ? (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIsMobileSearchActive(true)}
                  aria-label={item.label}
                  className="relative flex h-14 min-w-0 flex-1 items-center justify-center px-1 transition sm:min-w-10 sm:flex-none sm:px-0 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  <Icon className="size-5 stroke-[1.8]" />
                </button>
              ) : (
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
                  <Icon
                    className={cn(
                      "size-5",
                      active ? "stroke-[2.4]" : "stroke-[1.8]",
                    )}
                  />
                  {item.id === "inbox" && unreadInboxCount > 0 ? (
                    <span className="absolute right-1 top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-500 px-1 text-[0.6rem] font-bold leading-none text-white ring-2 ring-white dark:ring-[#0a1220]">
                      {inboxBadgeLabel}
                    </span>
                  ) : null}
                  {item.id === "notifications" &&
                  unreadNotifCount > 0 &&
                  !active ? (
                    <span className="absolute right-1 top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[0.6rem] font-bold leading-none text-white ring-2 ring-white dark:ring-[#0a1220]">
                      {notifBadgeLabel}
                    </span>
                  ) : null}
                  {active && (
                    <span className="absolute bottom-0 left-1/2 h-[2px] w-8 -translate-x-1/2 rounded-t-sm bg-slate-900 dark:bg-white" />
                  )}
                </Link>
              );
            })}
          </nav>
        ) : (
          <form
            ref={mobileSearchRef}
            onSubmit={(e) => {
              handleNavSearch(e);
              setIsMobileSearchActive(false);
            }}
            className="flex flex-grow items-center gap-2 md:hidden animate-in fade-in duration-200 relative"
            role="search"
          >
            <div className="app-search flex h-10 flex-grow items-center gap-2 rounded-full pl-3 pr-2 w-full">
              <Search className="app-search-icon size-4 shrink-0" />
              <input
                type="text"
                value={navSearchQuery}
                onChange={(event) => setNavSearchQuery(event.target.value)}
                onFocus={() => setShowMobileSuggestions(true)}
                className="app-search-input min-w-0 flex-grow"
                placeholder="Search"
                aria-label="Search Tierloom"
                autoFocus
              />
              {navSearchQuery && (
                <div className="flex items-center gap-1 shrink-0 animate-in fade-in-0 duration-200">
                  <button
                    type="button"
                    onClick={() => setNavSearchQuery("")}
                    className="p-1 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                    aria-label="Clear search text"
                  >
                    <X className="size-4" />
                  </button>
                  <button
                    type="submit"
                    className="p-1.5 text-primary hover:text-primary/80 rounded-full bg-primary/10 hover:bg-primary/20 dark:bg-primary/25 dark:hover:bg-primary/35 transition-colors duration-150"
                    aria-label="Submit search"
                  >
                    <Search className="size-3.5" />
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setIsMobileSearchActive(false);
                setNavSearchQuery("");
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 px-2.5 py-1.5 transition-colors duration-200 shrink-0"
            >
              Cancel
            </button>

            {showMobileSuggestions && filteredSuggestions.length > 0 && (
              <div className="absolute top-[calc(100%+8px)] left-0 right-0 z-50 rounded-lg border border-slate-200 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-[#0a1220] animate-in fade-in-0 slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between px-2.5 py-1 text-[0.7rem] font-bold text-slate-500 uppercase tracking-wider dark:text-slate-400">
                  <span>Recent Searches</span>
                  <button
                    type="button"
                    onMouseDown={clearAllHistory}
                    className="text-slate-400 hover:text-rose-500 transition-colors text-[0.68rem] font-medium normal-case"
                  >
                    Clear all
                  </button>
                </div>
                <div className="mt-1 space-y-0.5 max-h-60 overflow-y-auto">
                  {filteredSuggestions.map((item) => (
                    <div
                      key={item}
                      onMouseDown={() => executeSearch(item)}
                      className="flex items-center justify-between rounded-md px-2.5 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer transition-colors group"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Clock className="size-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 shrink-0" />
                        <span className="truncate">{item}</span>
                      </div>
                      <button
                        type="button"
                        onMouseDown={(e) => deleteHistoryItem(item, e)}
                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        aria-label={`Delete ${item} from history`}
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>
        )}

        {!isMobileSearchActive && (
          <Sheet>
            <SheetTrigger asChild>
              <button
                type="button"
                className="ml-0.5 flex h-14 shrink-0 items-center justify-center px-1 transition md:hidden"
                aria-label="Open user menu"
              >
                <AppNavUserAvatar
                  avatarUrl={avatarUrl}
                  fullName={fullName}
                  identity={identity}
                  accent={userTone.accent}
                  isPremium={isPremium}
                  className="size-9"
                />
              </button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader className="pr-12">
                <div className="flex items-center gap-2.5">
                  <Logo className="size-9" />
                  <div className="min-w-0">
                    <SheetTitle>Tierloom</SheetTitle>
                    <SheetDescription className="truncate">
                      {fullName || roleLabel
                        ? [fullName, roleLabel].filter(Boolean).join(" · ")
                        : "Creator commerce workspace"}
                    </SheetDescription>
                  </div>
                </div>
              </SheetHeader>

              <div className="flex flex-1 flex-col min-h-0">
                <div className="flex-1 overflow-y-auto px-5 py-3 space-y-5">
                  {!isPremium && (
                    <SheetClose asChild>
                      <Link
                        href="/premium/upgrade"
                        className="block rounded-lg border border-cyan-200 bg-cyan-50/80 p-4 text-slate-950 transition hover:border-cyan-300 hover:bg-cyan-50 dark:border-cyan-300/20 dark:bg-cyan-300/10 dark:text-white dark:hover:bg-cyan-300/14"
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
                  )}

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
                </div>

                <div className="border-t border-slate-200 p-5 dark:border-white/[0.08] bg-white dark:bg-[#0a1220]">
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
        )}

        <form
          ref={desktopSearchRef}
          onSubmit={handleNavSearch}
          className="app-search hidden h-10 min-w-[14rem] max-w-[24rem] flex-[0_1_22rem] items-center gap-2 rounded-full px-3 md:flex relative"
          role="search"
        >
          <Search className="app-search-icon size-4" />
          <input
            value={navSearchQuery}
            onChange={(event) => setNavSearchQuery(event.target.value)}
            onFocus={() => setShowDesktopSuggestions(true)}
            className="app-search-input min-w-0"
            placeholder="Search"
            aria-label="Search Tierloom"
          />
          {showDesktopSuggestions && filteredSuggestions.length > 0 && (
            <div className="absolute top-[calc(100%+8px)] left-0 right-0 z-50 rounded-lg border border-slate-200 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-[#0f172a] animate-in fade-in-0 slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between px-2.5 py-1 text-[0.7rem] font-bold text-slate-500 uppercase tracking-wider dark:text-slate-400">
                <span>Recent Searches</span>
                <button
                  type="button"
                  onMouseDown={clearAllHistory}
                  className="text-slate-400 hover:text-rose-500 transition-colors text-[0.68rem] font-medium normal-case"
                >
                  Clear all
                </button>
              </div>
              <div className="mt-1 space-y-0.5 max-h-60 overflow-y-auto">
                {filteredSuggestions.map((item) => (
                  <div
                    key={item}
                    onMouseDown={() => executeSearch(item)}
                    className="flex items-center justify-between rounded-md px-2.5 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer transition-colors group"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Clock className="size-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 shrink-0" />
                      <span className="truncate">{item}</span>
                    </div>
                    <button
                      type="button"
                      onMouseDown={(e) => deleteHistoryItem(item, e)}
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      aria-label={`Delete ${item} from history`}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>

        {/* Center nav */}
        <nav className="mx-auto hidden items-stretch md:flex">
          {desktopNavItems.map((item) => {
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
                <Icon
                  className={cn(
                    "size-[1.2rem]",
                    active ? "stroke-[2]" : "stroke-[1.6]",
                  )}
                />
                {item.id === "inbox" && unreadInboxCount > 0 ? (
                  <span className="absolute right-2 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-500 px-1 text-[0.6rem] font-bold leading-none text-white ring-2 ring-white dark:ring-[#0a1220]">
                    {inboxBadgeLabel}
                  </span>
                ) : null}
                {item.id === "notifications" &&
                unreadNotifCount > 0 &&
                !active ? (
                  <span className="absolute right-2 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[0.6rem] font-bold leading-none text-white ring-2 ring-white dark:ring-[#0a1220]">
                    {notifBadgeLabel}
                  </span>
                ) : null}
                <span>{item.label}</span>
                {active && (
                  <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-t-sm bg-slate-900 dark:bg-white" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="ml-auto hidden shrink-0 items-center gap-2 md:flex">
          {/* User Profile Dropdown */}
          <div className="relative" ref={profileMenuRef}>
            <button
              type="button"
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="relative flex h-14 flex-col items-center justify-center gap-[3px] px-3 text-[0.7rem] font-medium tracking-[0.02em] transition text-slate-800 dark:text-slate-400"
              aria-label="User menu"
              aria-expanded={profileMenuOpen}
            >
              <AppNavUserAvatar
                avatarUrl={avatarUrl}
                fullName={fullName}
                identity={identity}
                accent={userTone.accent}
                isPremium={isPremium}
                className="size-9"
              />
              <div className="flex items-center gap-0.5">
                <span>Me</span>
                <ChevronDown
                  className={cn(
                    "size-3 transition-transform duration-200",
                    profileMenuOpen && "rotate-180",
                  )}
                />
              </div>
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-64 origin-top-right overflow-hidden rounded-sm border border-slate-200 bg-white shadow-xl ring-1 ring-black/5 dark:border-white/10 dark:bg-[#0f172a]">
                {/* User Info Section */}
                <div className="px-4 py-4 border-b border-slate-100 dark:border-white/6">
                  <div className="flex items-center gap-3">
                    <AppNavUserAvatar
                      avatarUrl={avatarUrl}
                      fullName={fullName}
                      identity={identity}
                      accent={userTone.accent}
                      isPremium={isPremium}
                      className="size-10"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-950 dark:text-white truncate">
                        {fullName || identity}
                      </p>
                      <p className="text-[0.72rem] text-slate-500 dark:text-slate-400 font-medium">
                        {headline || identity}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={profileHref}
                    className="mt-4 flex h-8 w-full items-center justify-center rounded-md border border-slate-200 bg-white text-[0.8rem] font-medium text-slate-900 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    View profile
                  </Link>
                </div>

                {/* Manage Section */}
                <div className="py-1.5 border-t border-slate-100 dark:border-white/[0.06]">
                  <p className="px-4 py-1 text-[0.65rem] font-bold text-slate-500 uppercase tracking-wider dark:text-slate-400">
                    Manage
                  </p>
                  <Link
                    href="/wallet"
                    className="flex items-center gap-3 px-4 py-2 text-[0.8rem] font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    <Wallet className="size-3.5" />
                    <span>Wallet</span>
                  </Link>
                  <Link
                    href="/settings"
                    className="flex items-center gap-3 px-4 py-2 text-[0.8rem] font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    <Settings className="size-3.5" />
                    <span>Settings & Privacy</span>
                  </Link>
                  <Link
                    href="/premium/upgrade"
                    className="flex items-center gap-3 px-4 py-2 text-[0.8rem] font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    <Crown className="size-3.5" />
                    <span>Premium Subscription</span>
                  </Link>
                </div>

                {/* Support Section */}
                <div className="py-1.5 border-t border-slate-100 dark:border-white/[0.06]">
                  <p className="px-4 py-1 text-[0.65rem] font-bold text-slate-500 uppercase tracking-wider dark:text-slate-400">
                    Support
                  </p>
                  <Link
                    href="/help"
                    className="flex items-center gap-3 px-4 py-2 text-[0.8rem] font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    <HelpCircle className="size-3.5" />
                    <span>Help Center</span>
                  </Link>
                  <Link
                    href="/privacy-policy"
                    className="flex items-center gap-3 px-4 py-2 text-[0.8rem] font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    <ShieldCheck className="size-3.5" />
                    <span>Privacy Policy</span>
                  </Link>
                </div>

                {/* Account Actions */}
                <div className="p-1 border-t border-slate-100 dark:border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      handleSignOut();
                    }}
                    disabled={isSigningOut}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-[0.8rem] font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                  >
                    <LogOut className="size-3.5" />
                    <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
