"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowRight,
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
    <div className="flex flex-col">
      <div className="border-b border-slate-100 p-6 dark:border-white/10">
        <div className="flex flex-wrap items-center gap-3">
          <CreditCard className="size-5 text-slate-400" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Subscriptions and payments
          </h2>
          {isPremium ? (
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold uppercase",
                statusClassName(
                  cancellationScheduled ? "cancelled" : subscription?.status,
                ),
              )}
            >
              {cancellationScheduled
                ? "Cancels at period end"
                : normalizeStatus(subscription?.status)}
            </span>
          ) : null}
        </div>
        <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          Manage your plan, cancel future renewals, and download invoices for
          past Premium billing cycles.
        </p>
      </div>

      <div className="space-y-6 p-6">
        <section className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-slate-900/50">
            {subscriptionLoading ? (
              <div className="flex min-h-44 items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <Loader2 className="size-4 animate-spin" />
                Loading subscription status...
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Current plan
                    </p>
                    <h3 className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">
                      {currentPlan}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {isPremium
                        ? cancellationScheduled
                          ? `Your Premium access remains available until ${formatDate(subscription?.currentPeriodEnd)}.`
                          : `Renews on ${formatDate(subscription?.currentPeriodEnd)}.`
                        : "Basic tools are active. Upgrade when you need Premium insights and growth features."}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-left shadow-sm dark:border-white/10 dark:bg-slate-950/40 sm:text-right">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Billing
                    </p>
                    <p className="mt-1 text-lg font-bold text-slate-950 dark:text-white">
                      {monthlyPrice}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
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

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  {isPremium ? (
                    <Button
                      className="h-10 rounded-lg border-red-200 bg-white px-4 text-red-700 hover:bg-red-50 dark:border-red-400/30 dark:bg-slate-950/30 dark:text-red-300 dark:hover:bg-red-400/10"
                      disabled={cancelState.isLoading || cancellationScheduled}
                      onClick={() => setCancelOpen(true)}
                      type="button"
                      variant="outline"
                    >
                      {cancellationScheduled ? (
                        <CheckCircle2 className="size-4" />
                      ) : (
                        <XCircle className="size-4" />
                      )}
                      {cancellationScheduled
                        ? "Cancellation scheduled"
                        : "Cancel renewal"}
                    </Button>
                  ) : (
                    <Button
                      asChild
                      className="h-10 rounded-lg bg-cyan-600 px-4 text-white hover:bg-cyan-700"
                    >
                      <Link href="/premium/upgrade">
                        <Sparkles className="size-4" />
                        Upgrade to Premium
                      </Link>
                    </Button>
                  )}
                  <Button
                    asChild
                    className="h-10 rounded-lg px-4"
                    variant="outline"
                  >
                    <Link href="/subscription/plans">
                      Compare plans
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                </div>
              </>
            )}
          </div>

          <aside className="rounded-lg border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-slate-950/30">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-cyan-50 p-2 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-950 dark:text-white">
                  Cancellation promise
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Cancelling stops the next renewal only. Premium remains active
                  until the current billing period ends, then your account moves
                  back to Basic.
                </p>
              </div>
            </div>
            <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Payment method
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                Managed securely by Razorpay
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                Card details are never stored in Tierloom. A backend
                payment-method update flow can be added when Razorpay exposes
                the saved mandate action for this account.
              </p>
            </div>
          </aside>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-950/30">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <FileText className="size-5 text-slate-400" />
              <div>
                <h3 className="font-bold text-slate-950 dark:text-white">
                  Invoices
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Download receipts for completed subscription billing cycles.
                </p>
              </div>
            </div>
            {billingHistoryLoading ? (
              <span className="inline-flex items-center gap-2 text-sm text-slate-500">
                <Loader2 className="size-4 animate-spin" />
                Loading
              </span>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            {billingHistoryError ? (
              <div className="flex items-start gap-3 p-5 text-sm text-amber-700 dark:text-amber-300">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p>
                  Billing history is not available yet. The server needs to
                  expose subscription invoice history and secure download links
                  for this table.
                </p>
              </div>
            ) : invoices.length ? (
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500 dark:border-white/10 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3 font-bold">Invoice</th>
                    <th className="px-5 py-3 font-bold">Date</th>
                    <th className="px-5 py-3 font-bold">Amount</th>
                    <th className="px-5 py-3 font-bold">Status</th>
                    <th className="px-5 py-3 text-right font-bold">Download</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {invoices.map((invoice) => (
                    <InvoiceRow key={invoice.id} invoice={invoice} />
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-5">
                <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center dark:border-white/10 dark:bg-white/5">
                  <FileText className="mx-auto size-8 text-slate-300" />
                  <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                    No invoices yet
                  </p>
                  <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                    Subscription invoices will appear here after Razorpay
                    confirms a Premium payment or renewal.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-slate-950/30">
          <div className="mb-4 flex items-center gap-3">
            <History className="size-5 text-slate-400" />
            <div>
              <h3 className="font-bold text-slate-950 dark:text-white">
                Subscription history
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Plan changes and billing events for this account.
              </p>
            </div>
          </div>
          <div className="space-y-3">
            {historyItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-lg border border-slate-200 p-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {item.label}
                  </p>
                  {item.description ? (
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {item.description}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs font-bold uppercase",
                      statusClassName(item.status),
                    )}
                  >
                    {normalizeStatus(item.status)}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {formatDate(item.occurredAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Premium renewal?</DialogTitle>
            <DialogDescription>
              Your Premium access will continue until{" "}
              {formatDate(subscription?.currentPeriodEnd)}. After that date, the
              account returns to Basic and the next monthly charge is skipped.
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-4">
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
              This does not refund the current billing cycle or remove access
              immediately. You can upgrade again later from the Premium page.
            </div>
          </div>
          <DialogFooter>
            <Button
              disabled={cancelState.isLoading}
              onClick={() => setCancelOpen(false)}
              type="button"
              variant="outline"
            >
              Keep Premium
            </Button>
            <Button
              className="bg-red-600 text-white hover:bg-red-700"
              disabled={cancelState.isLoading}
              onClick={handleCancelRenewal}
              type="button"
            >
              {cancelState.isLoading ? (
                <Loader2 className="size-4 animate-spin" />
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
    <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-slate-950/30">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        <Icon className="size-3.5" />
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
    <tr className="text-slate-700 dark:text-slate-300">
      <td className="px-5 py-4">
        <div>
          <p className="font-semibold text-slate-950 dark:text-white">
            {invoice.invoiceNumber ?? invoice.id}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {invoice.planLabel ?? "Tierloom Premium"}
          </p>
        </div>
      </td>
      <td className="px-5 py-4">
        <p>{formatDate(invoice.paidAt ?? invoice.createdAt)}</p>
        {invoice.periodStart || invoice.periodEnd ? (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {formatDate(invoice.periodStart)} - {formatDate(invoice.periodEnd)}
          </p>
        ) : null}
      </td>
      <td className="px-5 py-4 font-semibold">
        {formatCurrency(invoice.amount, invoice.currency)}
      </td>
      <td className="px-5 py-4">
        <span
          className={cn(
            "rounded-full border px-2.5 py-1 text-xs font-bold uppercase",
            statusClassName(invoice.status),
          )}
        >
          {normalizeStatus(invoice.status)}
        </span>
      </td>
      <td className="px-5 py-4 text-right">
        <Button
          className="h-8 rounded-lg px-3"
          disabled={downloadState.isFetching}
          onClick={handleDownload}
          type="button"
          variant="outline"
        >
          {downloadState.isFetching ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
          {href
            ? "Download"
            : downloadState.isFetching
              ? "Opening"
              : "Download"}
        </Button>
      </td>
    </tr>
  );
}
