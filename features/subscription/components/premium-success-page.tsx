"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useGetMySubscriptionQuery } from "@/redux/features/subscription/subscriptionApi";

export function PremiumSuccessPage() {
  const searchParams = useSearchParams();
  const subscriptionId = searchParams.get("subscription_id");
  const { data, isFetching } = useGetMySubscriptionQuery(undefined, {
    pollingInterval: 5000,
    refetchOnMountOrArgChange: true,
  });
  const isActive = data?.tier === "PREMIUM" && data.status === "active";

  return (
    <main className="min-h-screen bg-[#f6faf8] px-4 py-10 text-slate-950 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-3xl rounded-lg border border-slate-200 bg-white p-8 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          {isActive ? <CheckCircle2 className="size-7" /> : <Loader2 className="size-7 animate-spin" />}
        </div>
        <h1 className="font-heading mt-5 text-4xl font-semibold">
          {isActive ? "Premium is active" : "Payment received, waiting for activation"}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600">
          {isActive
            ? "Your Premium benefits are now unlocked across Tierloom."
            : "Razorpay is confirming the recurring subscription. This page refreshes your plan status automatically."}
        </p>
        {subscriptionId ? (
          <p className="mt-5 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-500">
            Razorpay subscription: {subscriptionId}
          </p>
        ) : null}
        {isFetching && !isActive ? (
          <p className="mt-4 text-xs text-slate-500">Checking subscription status...</p>
        ) : null}
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild className="h-11 rounded-md bg-slate-950 px-5 text-white hover:bg-slate-800">
            <Link href="/profile-new">
              Open profile
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-11 rounded-md border-slate-300 bg-white px-5">
            <Link href="/subscription/upgrade">Manage subscription</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
