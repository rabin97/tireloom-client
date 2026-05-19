"use client";

import * as React from "react";
import { User, Shield, Eye, Database, ChevronRight, CreditCard } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils";
import { AccountPreferencesTab } from "@/features/settings/components/account-preferences-tab";
import { DataPrivacyTab } from "@/features/settings/components/data-privacy-tab";
import { SecurityTab } from "@/features/settings/components/security-tab";
import { SubscriptionsTab } from "@/features/settings/components/subscriptions-tab";

type TabId = "account" | "security" | "subscriptions" | "visibility" | "privacy";

const tabs = [
  { id: "account", label: "Account preferences", icon: User, disabled: false },
  { id: "security", label: "Sign in and security", icon: Shield, disabled: false },
  { id: "subscriptions", label: "Subscriptions and payments", icon: CreditCard, disabled: false },
  { id: "visibility", label: "Visibility", icon: Eye, disabled: true },
  { id: "privacy", label: "Data privacy", icon: Database, disabled: true },
] as const;

type SettingsShellProps = {
  email: string;
};

export function SettingsShell({ email }: SettingsShellProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const tabParam = searchParams.get("tab") as TabId | null;
  const activeTab: TabId = tabs.some((tab) => tab.id === tabParam && !tab.disabled)
    ? (tabParam as TabId)
    : "account";

  React.useEffect(() => {
    if (!tabParam) {
      router.replace(`${pathname}?tab=account`);
    }
  }, [tabParam, pathname, router]);

  return (
    <main className="app-shell pb-16 pt-14">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="absolute -left-40 top-20 size-96 rounded-full bg-cyan-400/12 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-16 size-104 rounded-full bg-violet-400/12 blur-3xl pointer-events-none" />

      <div className="relative mx-auto flex w-full max-w-[1128px] flex-col gap-6 px-0 sm:px-4 lg:flex-row lg:justify-center lg:px-6">
        <aside className="w-full shrink-0 px-4 sm:px-0 lg:w-[225px] xl:w-[280px]">
          <div className="sticky top-20 overflow-hidden rounded-lg border border-slate-200/60 bg-white shadow-sm dark:border-white/10 dark:bg-[#0f1a2e]">
            <div className="border-b border-slate-100 p-4 dark:border-white/10">
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">Settings</h1>
            </div>
            <nav className="flex flex-col p-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <Link
                    key={tab.id}
                    href={tab.disabled ? "#" : `/settings?tab=${tab.id}`}
                    className={cn(
                      "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors",
                      isActive
                        ? "bg-slate-100 text-slate-900 dark:bg-white/[0.08] dark:text-white"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-slate-200",
                      tab.disabled &&
                        "cursor-not-allowed opacity-50 hover:bg-transparent hover:text-slate-600 dark:hover:bg-transparent dark:hover:text-slate-400 pointer-events-none",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        isActive ? "text-slate-900 dark:text-white" : "text-slate-500 dark:text-slate-400",
                      )}
                    />
                    <span className="flex-1 truncate">{tab.label}</span>
                    {isActive ? <ChevronRight className="hidden size-4 shrink-0 text-slate-400 lg:block" /> : null}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="flex-1 min-w-0 px-4 sm:px-0">
          <div className="overflow-hidden rounded-lg border border-slate-200/60 bg-white shadow-sm dark:border-white/10 dark:bg-[#0f1a2e]">
            {activeTab === "account" ? <AccountPreferencesTab /> : null}
            {activeTab === "security" ? <SecurityTab email={email} /> : null}
            {activeTab === "subscriptions" ? <SubscriptionsTab /> : null}
            {activeTab === "privacy" ? <DataPrivacyTab /> : null}
          </div>
        </main>
      </div>
    </main>
  );
}
