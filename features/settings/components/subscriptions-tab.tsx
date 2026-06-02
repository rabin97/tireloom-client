"use client";

import * as React from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  History,
  Loader2,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  useCancelSubscriptionMutation,
  useGetMySubscriptionQuery,
  useGetSubscriptionBillingHistoryQuery,
  useLazyGetSubscriptionInvoiceDownloadUrlQuery,
  useListPlansQuery,
} from "@/redux/features/subscription/subscriptionApi";
import type {
  SubscriptionHistoryItem,
  SubscriptionInvoice,
} from "@/redux/features/subscription/subscriptionTypes";

function formatDate(value?: string | null) {
  if (!value) return "Not scheduled";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatCurrency(amount?: number | null, currency = "INR") {
  if (amount === null || amount === undefined) return "Amount pending";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function normalizeStatus(value?: string | null) {
  return String(value ?? "pending").replace(/_/g, " ");
}

function statusClassName(status?: string | null) {
  const normalized = String(status ?? "").toLowerCase();
  if (["active", "completed", "captured", "paid"].includes(normalized)) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300";
  }
  if (["past_due", "failed", "halted"].includes(normalized)) {
    return "border-red-200 bg-red-50 text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-300";
  }
  if (["cancelled", "canceled", "refunded"].includes(normalized)) {
    return "border-slate-200 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300";
  }
  return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300";
}

function invoiceDownloadHref(invoice: SubscriptionInvoice) {
  if (invoice.downloadUrl?.startsWith("http")) return invoice.downloadUrl;
  if (invoice.invoiceUrl?.startsWith("http")) return invoice.invoiceUrl;
  return null;
}

export function SubscriptionsTab() {
  const [cancelOpen, setCancelOpen] = React.useState(false);
  const {
    data: subscription,
    isLoading: subscriptionLoading,
    refetch: refetchSubscription,
  } = useGetMySubscriptionQuery();
  const {
    data: billingHistory,
    isError: billingHistoryError,
    isLoading: billingHistoryLoading,
  } = useGetSubscriptionBillingHistoryQuery();
  const { data: plans } = useListPlansQuery();
  const [cancelSubscription, cancelState] = useCancelSubscriptionMutation();

  const isPremium = subscription?.tier === "PREMIUM";
  const isActivePremium = isPremium && subscription.status === "active";
  const cancellationScheduled = Boolean(subscription?.cancelAtPeriodEnd);
  const currentPlan =
    subscription?.tierLabel ??
    (isPremium ? "Tierloom Premium" : "Tierloom Basic");
  const premiumPlan = plans?.plans.find((plan) => plan.tier === "PREMIUM");
  const monthlyPrice = premiumPlan
    ? `${formatCurrency(premiumPlan.priceInr, "INR")}/month`
    : isPremium
      ? "Monthly billing"
      : "Free";

  const fallbackHistory = React.useMemo<SubscriptionHistoryItem[]>(() => {
    if (!subscription) return [];
    if (!isPremium) {
      return [
        {
          id: "free-plan",
          label: "Basic plan active",
          description: "You are currently on the free Tierloom plan.",
          status: "active",
          occurredAt: new Date().toISOString(),
        },
      ];
    }
    return [
      {
        id: "current-subscription",
        label: cancellationScheduled
          ? "Cancellation scheduled"
          : "Premium subscription active",
        description: cancellationScheduled
          ? `Premium access continues until ${formatDate(subscription.currentPeriodEnd)}.`
          : `Next renewal is ${formatDate(subscription.currentPeriodEnd)}.`,
        status: cancellationScheduled ? "cancelled" : subscription.status,
        occurredAt: subscription.currentPeriodEnd ?? new Date().toISOString(),
      },
    ];
  }, [cancellationScheduled, isPremium, subscription]);

  const invoices = billingHistory?.invoices ?? [];
  const historyItems = billingHistory?.history?.length
    ? billingHistory.history
    : fallbackHistory;

  async function handleCancelRenewal() {
    try {
      await cancelSubscription().unwrap();
      toast.success(
        "Premium renewal is cancelled. Access stays active until the billing period ends.",
      );
      setCancelOpen(false);
      void refetchSubscription();
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } };
      toast.error(
        err?.data?.message ?? "Could not cancel the subscription renewal.",
      );
    }
  }

  return (
    <div className="flex flex-col bg-slate-50/30 dark:bg-[#090d16]/30">
      {/* Tab Header Section */}
      <div className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 p-6 bg-white dark:bg-[#0f172a]">
        <div className="absolute -right-20 -top-20 size-60 rounded-full bg-amber-500/10 dark:bg-amber-500/5 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-450">
                <CreditCard className="size-4.5" />
              </div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Subscriptions & Billing
              </h2>
            </div>
            <p className="max-w-2xl text-xs sm:text-sm text-slate-505 dark:text-slate-400">
              Manage your plan preferences, cancellations, and download invoice history for your billing cycles.
            </p>
          </div>

          {isPremium && (
            <span
              className={cn(
                "self-start sm:self-center inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide uppercase shadow-sm transition-all duration-300",
                cancellationScheduled
                  ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/5 dark:text-amber-300"
                  : statusClassName(subscription?.status)
              )}
            >
              <span className={cn("size-1.5 rounded-full", cancellationScheduled ? "bg-amber-500" : "bg-emerald-500 animate-pulse")} />
              {cancellationScheduled
                ? "Cancels at period end"
                : normalizeStatus(subscription?.status)}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-8 p-6">
        {/* Top Cards: Plan & cancellation details */}
        {/* Top Cards: Plan & cancellation details */}
        <div className="space-y-6">
          {/* Main Active Plan Card */}
          <div
            className={cn(
              "relative overflow-hidden rounded-2xl border transition-all duration-300 p-6 sm:p-8 flex flex-col justify-between min-h-[300px]",
              isPremium
                ? "bg-gradient-to-br from-amber-50 via-white to-white border-amber-200 shadow-sm dark:from-amber-500/10 dark:via-[#0f172a] dark:to-[#0f172a] dark:border-amber-500/20"
                : "bg-white border-slate-200 shadow-sm dark:bg-[#0f172a] dark:border-slate-800"
            )}
          >
            {isPremium && (
              <div className="absolute -right-16 -top-16 size-48 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
            )}

            {subscriptionLoading ? (
              <div className="flex flex-1 items-center justify-center gap-2.5 text-sm text-slate-500 dark:text-slate-400 py-16">
                <Loader2 className="size-5 animate-spin text-slate-400" />
                Loading subscription details...
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between relative z-10">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest",
                        isPremium ? "bg-amber-100/80 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      )}>
                        {isPremium ? <Sparkles className="size-3 fill-amber-500/20 text-amber-600 dark:text-amber-400" /> : null}
                        {isPremium ? "Premium Plan" : "Free Plan"}
                      </span>
                    </div>

                    <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                      {currentPlan}
                    </h3>

                    <p className="max-w-xl text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {isPremium
                        ? cancellationScheduled
                          ? `Your subscription is active. Access remains unlocked until ${formatDate(subscription?.currentPeriodEnd)}.`
                          : `Your automatic renewal is scheduled for ${formatDate(subscription?.currentPeriodEnd)}.`
                        : "Unlock priority search placement, direct outreach, full media kit views, and zero campaign limits."}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white/70 backdrop-blur-md px-5 py-4 shadow-sm dark:border-slate-700/50 dark:bg-slate-800/40 text-left sm:text-right min-w-[130px]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Billing rate
                    </p>
                    <p className="mt-1 text-xl font-black text-slate-900 dark:text-white">
                      {monthlyPrice}
                    </p>
                  </div>
                </div>

                {/* Plan Fact Cards */}
                <div className="mt-5 grid gap-3 grid-cols-1 sm:grid-cols-3 w-full relative z-10">
                  <PlanFact
                    icon={CalendarClock}
                    label={cancellationScheduled ? "Ends on" : "Next billing"}
                    value={
                      isPremium
                        ? formatDate(subscription?.currentPeriodEnd)
                        : "No renewal"
                    }
                  />
                  <PlanFact
                    icon={ShieldCheck}
                    label="Access"
                    value={
                      isActivePremium || cancellationScheduled
                        ? "Premium features"
                        : "Basic features"
                    }
                  />
                  <PlanFact
                    icon={CreditCard}
                    label="Processor"
                    value="Razorpay"
                  />
                </div>

                {/* Action CTA Buttons */}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row border-t border-slate-100 dark:border-slate-800/60 pt-6 relative z-10">
                  {isPremium ? (
                    <Button
                      className={cn(
                        "h-11 rounded-xl px-5 text-sm font-semibold transition-all duration-200 shadow-sm border",
                        cancellationScheduled
                          ? "border-slate-200 text-slate-600 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                          : "border-red-200 bg-red-50 text-red-600 hover:bg-red-100 hover:border-red-300 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
                      )}
                      disabled={cancelState.isLoading || cancellationScheduled}
                      onClick={() => setCancelOpen(true)}
                      type="button"
                    >
                      {cancellationScheduled ? (
                        <CheckCircle2 className="size-4 text-emerald-500" />
                      ) : (
                        <XCircle className="size-4 text-red-500" />
                      )}
                      {cancellationScheduled
                        ? "Cancellation scheduled"
                        : "Cancel subscription"}
                    </Button>
                  ) : (
                    <Button
                      asChild
                      className="h-11 rounded-xl bg-cyan-600 px-5 text-sm font-semibold text-white shadow-md shadow-cyan-600/10 hover:bg-cyan-500 dark:bg-cyan-600 dark:hover:bg-cyan-500"
                    >
                      <Link href="/premium/upgrade">
                        <Sparkles className="size-4 fill-white/10" />
                        Upgrade to Premium
                      </Link>
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Cancellation Promise & Security Info (Side-by-side under the main card) */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-[#0f172a]">
              <div className="flex gap-4 items-start relative z-10">
                <div className="flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors group-hover:bg-cyan-50 group-hover:text-cyan-600 dark:bg-slate-800/80 dark:text-slate-400 dark:group-hover:bg-cyan-500/10 dark:group-hover:text-cyan-400 shrink-0">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-white">
                    Cancellation Policy
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    You can stop your subscription renewal at any time. When you cancel, all Premium features will remain active on your profile until the end of your paid billing cycle.
                  </p>
                </div>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-[#0f172a]">
              <div className="flex gap-4 items-start relative z-10">
                <div className="flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors group-hover:bg-emerald-50 group-hover:text-emerald-600 dark:bg-slate-800/80 dark:text-slate-400 dark:group-hover:bg-emerald-500/10 dark:group-hover:text-emerald-400 shrink-0">
                  <CheckCircle2 className="size-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-white">
                    Secured by Razorpay
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    All credentials, cards, and transaction records are directly managed by Razorpay. Tierloom does not store or process payment details.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Section */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white shadow-sm dark:bg-[#0f172a]/40 overflow-hidden">
          <div className="flex flex-col gap-4 border-b border-slate-100 dark:border-slate-800 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-805 dark:bg-slate-800 text-slate-500">
                <FileText className="size-4.5" />
              </div>
              <div className="space-y-0.5">
                <h3 className="font-bold text-slate-900 dark:text-white">
                  Billing Receipts
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Download copy and original invoices for past billing cycles.
                </p>
              </div>
            </div>
            {billingHistoryLoading ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-semibold bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                <Loader2 className="size-3 animate-spin text-slate-400" />
                Syncing invoices
              </span>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            {billingHistoryError ? (
              <div className="flex items-start gap-3 p-6 text-sm text-amber-700 dark:text-amber-400/90 bg-amber-500/5">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-550" />
                <div className="space-y-1">
                  <p className="font-semibold">Invoice history not synced</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Billing details and receipts will be updated once your first payment cycle is successfully confirmed by our payment processor.
                  </p>
                </div>
              </div>
            ) : invoices.length ? (
              <table className="w-full min-w-[680px] text-left text-sm border-collapse">
                <thead className="bg-slate-50/50 dark:bg-white/[0.02] border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-4">Receipt Info</th>
                    <th className="px-6 py-4">Billing Date</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Download</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-transparent">
                  {invoices.map((invoice) => (
                    <InvoiceRow key={invoice.id} invoice={invoice} />
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-8">
                <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center bg-slate-50/20 dark:bg-[#0a1220]/20">
                  <FileText className="mx-auto size-9 text-slate-300 dark:text-slate-600" />
                  <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                    No billing history
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Your invoices will be compiled and displayed here automatically after confirming payment.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Subscription History Section */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white p-6 shadow-sm dark:bg-[#0f172a]/40">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
              <History className="size-4.5" />
            </div>
            <div className="space-y-0.5">
              <h3 className="font-bold text-slate-900 dark:text-white">
                Account Timeline
              </h3>
              <p className="text-xs text-slate-555 dark:text-slate-400">
                Log of plan changes, updates, and renewal updates.
              </p>
            </div>
          </div>
          <div className="space-y-4">
            {historyItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4 transition-colors bg-slate-50/30 dark:bg-slate-900/10 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {item.label}
                  </p>
                  {item.description ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.description}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                      statusClassName(item.status)
                    )}
                  >
                    {normalizeStatus(item.status)}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                    {formatDate(item.occurredAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="rounded-2xl max-w-md bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white">Cancel Premium renewal?</DialogTitle>
            <DialogDescription className="text-sm text-slate-500 dark:text-slate-405 mt-2 leading-relaxed">
              Your Premium access will continue until{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-200">{formatDate(subscription?.currentPeriodEnd)}</span>. After that date, the
              account returns to Basic and the next monthly charge is skipped.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/5 dark:text-amber-200">
              This does not refund the current billing cycle or remove access
              immediately. You can upgrade again later from the Premium page.
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              className="rounded-xl h-10.5 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              disabled={cancelState.isLoading}
              onClick={() => setCancelOpen(false)}
              type="button"
              variant="outline"
            >
              Keep Premium
            </Button>
            <Button
              className="bg-red-600 text-white hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-600 rounded-xl h-10.5 font-semibold"
              disabled={cancelState.isLoading}
              onClick={handleCancelRenewal}
              type="button"
            >
              {cancelState.isLoading ? (
                <Loader2 className="size-4 animate-spin mr-1.5" />
              ) : null}
              Cancel renewal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

type PlanFactProps = {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
};

function PlanFact({ icon: Icon, label, value }: PlanFactProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/40">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        <Icon className="size-3.5 text-slate-450 dark:text-slate-500" />
        {label}
      </div>
      <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
        {value}
      </p>
    </div>
  );
}

function InvoiceRow({ invoice }: { invoice: SubscriptionInvoice }) {
  const href = invoiceDownloadHref(invoice);
  const [getDownloadUrl, downloadState] =
    useLazyGetSubscriptionInvoiceDownloadUrlQuery();

  async function handleDownload() {
    if (href) {
      window.open(href, "_blank", "noopener,noreferrer");
      return;
    }

    const pendingWindow = window.open("about:blank", "_blank");
    if (pendingWindow) {
      pendingWindow.opener = null;
    }

    try {
      const result = await getDownloadUrl(invoice.id).unwrap();
      if (pendingWindow) {
        pendingWindow.location.href = result.url;
      } else {
        window.open(result.url, "_blank", "noopener,noreferrer");
      }
    } catch (error: unknown) {
      pendingWindow?.close();
      const err = error as { data?: { message?: string } };
      toast.error(
        err?.data?.message ??
          "Invoice download is not ready yet. Please try again later.",
      );
    }
  }

  return (
    <tr className="text-slate-600 dark:text-slate-300 hover:bg-slate-50/40 dark:hover:bg-white/[0.01] transition-colors duration-150 border-b border-slate-100 dark:border-slate-800/50">
      <td className="px-6 py-4.5">
        <div className="space-y-0.5">
          <p className="font-bold text-slate-900 dark:text-white">
            {invoice.invoiceNumber ?? invoice.id}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {invoice.planLabel ?? "Tierloom Premium"}
          </p>
        </div>
      </td>
      <td className="px-6 py-4.5">
        <p className="font-semibold text-slate-805 text-slate-800 dark:text-slate-205 dark:text-slate-200">
          {formatDate(invoice.paidAt ?? invoice.createdAt)}
        </p>
        {invoice.periodStart || invoice.periodEnd ? (
          <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
            {formatDate(invoice.periodStart)} - {formatDate(invoice.periodEnd)}
          </p>
        ) : null}
      </td>
      <td className="px-6 py-4.5 font-bold text-slate-900 dark:text-white">
        {formatCurrency(invoice.amount, invoice.currency)}
      </td>
      <td className="px-6 py-4.5">
        <span
          className={cn(
            "rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
            statusClassName(invoice.status),
          )}
        >
          {normalizeStatus(invoice.status)}
        </span>
      </td>
      <td className="px-6 py-4.5 text-right">
        <Button
          className="h-8.5 rounded-xl px-4 text-xs font-semibold shadow-2xs transition-all duration-150 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80"
          disabled={downloadState.isFetching}
          onClick={handleDownload}
          type="button"
          variant="outline"
        >
          {downloadState.isFetching ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Download className="size-3.5" />
          )}
          <span className="ml-1.5">
            {href
              ? "Download"
              : downloadState.isFetching
                ? "Opening..."
                : "Download"}
          </span>
        </Button>
      </td>
    </tr>
  );
}
