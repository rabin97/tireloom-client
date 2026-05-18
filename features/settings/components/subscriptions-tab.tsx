"use client";

import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi";
import { ArrowRight, CreditCard, Sparkles } from "lucide-react";
import Link from "next/link";

export function SubscriptionsTab() {
    const { data: user } = useGetCurrentUserQuery();
    const subscription = user?.subscription;
    const isFreeTier = !subscription || subscription.tier === "FREE";

    return (
        <div className="flex flex-col">
            <div className="border-b border-slate-100 p-6 dark:border-white/10">
                <div className="flex items-center gap-3">
                    <CreditCard className="size-5 text-slate-400" />
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                        Subscriptions and payments
                    </h2>
                </div>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Manage your billing information and subscription plans.
                </p>
            </div>

            <div className="p-6">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-white/10 dark:bg-slate-900/50">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-6 dark:border-white/10">
                        <div>
                            <div className="flex items-center gap-2">
                                <p className="text-base font-bold text-slate-900 dark:text-white">
                                    {isFreeTier
                                        ? "Tierloom Basic"
                                        : "Tierloom Premium"}
                                </p>
                                {!isFreeTier && (
                                    <span className="rounded-full bg-cyan-100 px-2 py-0.5 text-[10px] font-bold text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-400">
                                        ACTIVE
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                {isFreeTier ? "Free Tier" : "Premium Tier"}
                            </p>
                        </div>

                        {isFreeTier ? (
                            <Link
                                href="/premium/upgrade"
                                className="flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-cyan-700 shadow-sm"
                            >
                                <Sparkles className="size-4" />
                                Upgrade to Premium
                            </Link>
                        ) : (
                            <button className="text-sm font-semibold text-cyan-600 hover:underline dark:text-cyan-400">
                                Manage Subscription
                            </button>
                        )}
                    </div>

                    <div className="space-y-4 pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-900 dark:text-white">
                                    Purchase history
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    View your invoices and billing history.
                                </p>
                            </div>
                            <button className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">
                                View <ArrowRight className="size-3" />
                            </button>
                        </div>

                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-900 dark:text-white">
                                    Payment methods
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Manage your credit cards and payment info.
                                </p>
                            </div>
                            <button className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">
                                Edit <ArrowRight className="size-3" />
                            </button>
                        </div>
                    </div>
                </div>

                {isFreeTier && (
                    <div className="mt-6 rounded-2xl border border-cyan-100 bg-cyan-50/30 p-6 dark:border-cyan-900/20 dark:bg-cyan-900/10">
                        <h4 className="flex items-center gap-2 text-sm font-bold text-cyan-900 dark:text-cyan-400">
                            <Sparkles className="size-4" />
                            Why upgrade to Premium?
                        </h4>
                        <ul className="mt-3 space-y-2 text-sm text-cyan-800/80 dark:text-cyan-400/70">
                            <li className="flex items-center gap-2">
                                <div className="size-1 rounded-full bg-cyan-500" />
                                Unlimited campaign applications
                            </li>
                            <li className="flex items-center gap-2">
                                <div className="size-1 rounded-full bg-cyan-500" />
                                Advanced analytics and insights
                            </li>
                            <li className="flex items-center gap-2">
                                <div className="size-1 rounded-full bg-cyan-500" />
                                Priority listing in creator discovery
                            </li>
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}
