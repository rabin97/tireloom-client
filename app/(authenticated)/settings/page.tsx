"use client";

import * as React from "react";
import { User, Shield, Eye, Database, ChevronRight, CreditCard, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Link from "next/link";

import { AccountPreferencesTab } from "@/features/settings/components/account-preferences-tab";
import { SecurityTab } from "@/features/settings/components/security-tab";
import { DataPrivacyTab } from "@/features/settings/components/data-privacy-tab";
import { SubscriptionsTab } from "@/features/settings/components/subscriptions-tab";

type TabId = "account" | "security" | "subscriptions" | "visibility" | "privacy";

const tabs = [
  { id: "account", label: "Account preferences", icon: User, disabled: false },
  { id: "security", label: "Sign in and security", icon: Shield, disabled: false },
  { id: "subscriptions", label: "Subscriptions and payments", icon: CreditCard, disabled: false },
  { id: "visibility", label: "Visibility", icon: Eye, disabled: true },
  { id: "privacy", label: "Data privacy", icon: Database, disabled: true },
] as const;

export default function SettingsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const tabParam = searchParams.get("tab") as TabId | null;
  // Fallback to "account" if the tab is invalid or missing
  const activeTab: TabId = tabs.some((t) => t.id === tabParam && !t.disabled)
    ? (tabParam as TabId)
    : "account";

  // Silently sync the URL if it's missing the tab parameter
  React.useEffect(() => {
    if (!tabParam) {
      router.replace(`${pathname}?tab=account`);
    }
  }, [tabParam, pathname, router]);

  return (
    <main className="app-shell min-h-screen pb-16 pt-14">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute -left-40 top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-16 size-104 rounded-full bg-violet-400/12 blur-3xl pointer-events-none" />

      <div className="relative mx-auto w-full max-w-[1128px] px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row min-h-[650px] overflow-hidden rounded-sm border border-slate-200/80 bg-white shadow-sm dark:border-white/[0.08] dark:bg-[#0f1a2e]">
          
          {/* Left Sidebar */}
          <aside className="w-full shrink-0 border-b border-slate-200/80 dark:border-white/[0.08] lg:w-[260px] lg:border-b-0 lg:border-r xl:w-[280px]">
            <div className="border-b border-slate-100 p-6 pb-5 dark:border-white/[0.06]">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-sm bg-cyan-500/10 text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-400 font-bold shadow-inner">
                  <Settings className="size-5" />
                </div>
                <div>
                  <h1 className="text-base font-bold text-slate-900 dark:text-white leading-tight">Settings</h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">Manage your ecosystem</p>
                </div>
              </div>
            </div>
            <nav className="flex flex-row overflow-x-auto lg:flex-col p-3 lg:p-4 gap-1.5 scrollbar-none">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                
                return (
                  <Link
                    key={tab.id}
                    href={tab.disabled ? "#" : `/settings?tab=${tab.id}`}
                    className={cn(
                      "group flex items-center gap-3 rounded-sm px-4 py-3 text-left text-sm font-medium transition-all relative overflow-hidden shrink-0 lg:w-full",
                      isActive
                        ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-semibold shadow-sm border border-cyan-500/20"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-200",
                      tab.disabled && "cursor-not-allowed opacity-50 hover:bg-transparent hover:text-slate-600 dark:hover:bg-transparent dark:hover:text-slate-400 pointer-events-none"
                    )}
                  >
                    <Icon className={cn("size-4.5 shrink-0 transition-transform group-hover:scale-110", isActive ? "text-cyan-600 dark:text-cyan-300" : "text-slate-500 dark:text-slate-400")} />
                    <span className="flex-1 truncate">{tab.label}</span>
                    {isActive && (
                      <ChevronRight className="hidden size-4 shrink-0 opacity-60 lg:block ml-auto" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 min-w-0">
            {activeTab === "account" && <AccountPreferencesTab />}
            {activeTab === "security" && <SecurityTab />}
            {activeTab === "subscriptions" && <SubscriptionsTab />}
            {activeTab === "privacy" && <DataPrivacyTab />}
          </main>

        </div>
      </div>
    </main>
  );
}
