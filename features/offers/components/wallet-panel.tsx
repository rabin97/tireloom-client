"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, ArrowUp, Clock, Loader2, RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useGetMyWalletQuery } from "@/redux/features/offers/offerApi";
import type { HoldRecord, PaymentRecord, WithdrawalRecord } from "@/redux/features/offers/offerTypes";
import { formatCurrency, formatDate } from "../data";
import { WithdrawModal } from "./withdraw-modal";

// ── Hold row ──────────────────────────────────────────────────────────────────

function HoldRow({ hold }: { hold: HoldRecord }) {
  const isActive = hold.status === "ACTIVE";
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">
          {hold.offer?.description ?? `Offer ${hold.offerId.slice(0, 8)}`}
        </p>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Clock className="h-3 w-3" />
          <span>Held {formatDate(hold.heldAt)}</span>
          {hold.releasedAt && <span>· Released {formatDate(hold.releasedAt)}</span>}
        </div>
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className={`text-sm font-semibold ${isActive ? "text-slate-900 dark:text-white" : "text-slate-400"}`}>
          {formatCurrency(hold.amount, hold.currency)}
        </span>
        <Badge
          className={`text-[10px] ${
            isActive
              ? "bg-amber-100 text-amber-700"
              : hold.status === "RELEASED"
                ? "bg-emerald-100 text-emerald-700"
                : "bg-slate-100 text-slate-500"
          }`}
        >
          {hold.status}
        </Badge>
      </div>
    </div>
  );
}

// ── Payment row ───────────────────────────────────────────────────────────────

function PaymentRow({ payment, myId }: { payment: PaymentRecord; myId?: string }) {
  const isInbound = payment.toUserId === myId;
  const isRefund = payment.type === "REFUND";

  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="flex items-start gap-3">
        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isRefund
            ? "bg-blue-100 dark:bg-blue-900/20"
            : isInbound
              ? "bg-emerald-100 dark:bg-emerald-900/20"
              : "bg-red-100 dark:bg-red-900/20"
        }`}>
          {isRefund ? (
            <RefreshCw className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          ) : isInbound ? (
            <ArrowDownLeft className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <ArrowUpRight className="h-4 w-4 text-red-600 dark:text-red-400" />
          )}
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {isRefund ? "Refund" : isInbound ? "Payment received" : "Payment sent"}
          </p>
          <p className="text-xs text-slate-400">
            {payment.type} · {formatDate(payment.createdAt)}
          </p>
        </div>
      </div>
      <div className="flex flex-col items-end gap-0.5 shrink-0">
        <span className={`text-sm font-semibold ${
          isInbound || isRefund ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
        }`}>
          {isInbound || isRefund ? "+" : "−"}
          {formatCurrency(isInbound ? payment.netPayout : payment.brandTotalCost, "INR")}
        </span>
        <span className="text-[10px] text-slate-400">{payment.status}</span>
      </div>
    </div>
  );
}

// ── Withdrawal row ────────────────────────────────────────────────────────────

function WithdrawalRow({ withdrawal }: { withdrawal: WithdrawalRecord }) {
  const statusColors: Record<WithdrawalRecord["status"], string> = {
    PENDING: "bg-amber-100 text-amber-700",
    PROCESSING: "bg-blue-100 text-blue-700",
    COMPLETED: "bg-emerald-100 text-emerald-700",
    FAILED: "bg-red-100 text-red-600",
  };

  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900/20">
          <ArrowUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Withdrawal to ••••{withdrawal.accountNumber.slice(-4)}
          </p>
          <p className="text-xs text-slate-400">
            {withdrawal.ifsc} · {formatDate(withdrawal.createdAt)}
          </p>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className="text-sm font-semibold text-red-600 dark:text-red-400">
          −{formatCurrency(withdrawal.amount, withdrawal.currency)}
        </span>
        <Badge className={`text-[10px] ${statusColors[withdrawal.status]}`}>
          {withdrawal.status}
        </Badge>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

interface WalletPanelProps {
  myId?: string;
}

export function WalletPanel({ myId }: WalletPanelProps) {
  const [showWithdraw, setShowWithdraw] = useState(false);
  const { data: wallet, isLoading, isError, refetch } = useGetMyWalletQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (isError || !wallet) {
    return (
      <Card className="flex flex-col items-center gap-3 p-8 text-center border border-slate-200/70">
        <p className="text-sm text-slate-500">Failed to load wallet data.</p>
        <button
          onClick={() => refetch()}
          className="text-xs text-blue-600 hover:underline"
        >
          Try again
        </button>
      </Card>
    );
  }

  const activeHolds = wallet.holds?.filter((h) => h.status === "ACTIVE") ?? [];
  const allHolds = wallet.holds ?? [];
  const recentPayments = wallet.recentPayments ?? [];
  const recentWithdrawals = wallet.recentWithdrawals ?? [];

  return (
    <>
    <WithdrawModal
      open={showWithdraw}
      onClose={() => setShowWithdraw(false)}
      availableBalance={wallet.balance}
      currency={wallet.currency}
    />
    <div className="flex flex-col gap-5">
      {/* ── Balance cards ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="border border-slate-200/70 bg-white/90 p-5 dark:border-white/10 dark:bg-white/[0.04]">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Available balance
          </p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(wallet.balance, wallet.currency)}
          </p>
          <div className="mt-2 flex items-center justify-between">
            <p className="text-xs text-slate-400">Withdrawable</p>
            <Button
              size="sm"
              onClick={() => setShowWithdraw(true)}
              disabled={wallet.balance < 100}
              className="h-7 rounded-full px-3 text-xs"
            >
              Withdraw
            </Button>
          </div>
        </Card>

        <Card className="border border-amber-200/70 bg-amber-50/80 p-5 dark:border-amber-900/30 dark:bg-amber-900/10">
          <p className="text-xs font-medium text-amber-600 uppercase tracking-wider dark:text-amber-400">
            Held in escrow
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-700 dark:text-amber-400">
            {formatCurrency(wallet.heldAmount, wallet.currency)}
          </p>
          <p className="mt-0.5 text-xs text-amber-500 dark:text-amber-500">
            {activeHolds.length} active {activeHolds.length === 1 ? "deal" : "deals"}
          </p>
        </Card>
      </div>

      {/* ── Active holds ───────────────────────────────────────────────── */}
      {activeHolds.length > 0 && (
        <Card className="border border-slate-200/70 bg-white/90 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="border-b border-slate-100 px-5 py-3 dark:border-white/[0.06]">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Active Escrow Holds
            </p>
          </div>
          <div className="divide-y divide-slate-100 px-5 dark:divide-white/[0.06]">
            {activeHolds.map((hold) => (
              <HoldRow key={hold.id} hold={hold} />
            ))}
          </div>
        </Card>
      )}

      {/* ── Transaction history ────────────────────────────────────────── */}
      {recentPayments.length > 0 && (
        <Card className="border border-slate-200/70 bg-white/90 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="border-b border-slate-100 px-5 py-3 dark:border-white/[0.06]">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Recent Transactions
            </p>
          </div>
          <div className="divide-y divide-slate-100 px-5 dark:divide-white/[0.06]">
            {recentPayments.map((payment) => (
              <PaymentRow key={payment.id} payment={payment} myId={myId} />
            ))}
          </div>
        </Card>
      )}

      {/* ── Hold history (released/refunded) ──────────────────────────── */}
      {allHolds.length > activeHolds.length && (
        <Card className="border border-slate-200/70 bg-white/90 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="border-b border-slate-100 px-5 py-3 dark:border-white/[0.06]">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Hold History
            </p>
          </div>
          <div className="divide-y divide-slate-100 px-5 dark:divide-white/[0.06]">
            {allHolds
              .filter((h) => h.status !== "ACTIVE")
              .map((hold) => (
                <HoldRow key={hold.id} hold={hold} />
              ))}
          </div>
        </Card>
      )}

      {/* ── Withdrawal history ─────────────────────────────────────── */}
      {recentWithdrawals.length > 0 && (
        <Card className="border border-slate-200/70 bg-white/90 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="border-b border-slate-100 px-5 py-3 dark:border-white/[0.06]">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Withdrawals
            </p>
          </div>
          <div className="divide-y divide-slate-100 px-5 dark:divide-white/[0.06]">
            {recentWithdrawals.map((w) => (
              <WithdrawalRow key={w.id} withdrawal={w} />
            ))}
          </div>
        </Card>
      )}

      {recentPayments.length === 0 && allHolds.length === 0 && recentWithdrawals.length === 0 && (
        <p className="py-6 text-center text-sm text-slate-400">
          No transactions yet.
        </p>
      )}
    </div>
    </>
  );
}
