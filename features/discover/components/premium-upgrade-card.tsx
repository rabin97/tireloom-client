"use client";

import { Crown } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PremiumUpgradeCard() {
    return (
        <div className="mt-4 overflow-hidden rounded-sm border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/[0.08] dark:bg-[#0f1a2e]">
            <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-cyan-50/80 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400">
                    <Crown className="size-5" />
                </div>
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                        Upgrade to Premium
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        See who's viewed your profile, access priority analytics, and unlock advanced search signals.
                    </p>
                </div>
            </div>
            <Button 
                asChild
                className="mt-4 w-full h-9 rounded-md font-semibold text-xs"
            >
                <Link href="/premium/upgrade">
                    Try Premium for Free
                </Link>
            </Button>
        </div>
    );
}
