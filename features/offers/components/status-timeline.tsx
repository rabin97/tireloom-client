"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  RefreshCw,
  Shield,
  User,
  XCircle,
} from "lucide-react";

import { useGetOfferAuditLogQuery } from "@/redux/features/offers/offerApi";
import type { AuditLogRecord } from "@/redux/features/offers/offerTypes";

// ── Icon resolver ──────────────────────────────────────────────────────────────

function getAuditIcon(action: string) {
  const map: Record<string, React.ReactNode> = {
    OFFER_SENT: <FileText className="h-3.5 w-3.5" />,
    OFFER_ACCEPTED: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />,
    OFFER_COUNTERED: <RefreshCw className="h-3.5 w-3.5 text-amber-500" />,
    CONSENT_GIVEN: <CheckCircle2 className="h-3.5 w-3.5 text-violet-500" />,
    PAYMENT_INITIATED: <CreditCard className="h-3.5 w-3.5 text-blue-500" />,
    PAYMENT_VERIFIED: <CreditCard className="h-3.5 w-3.5 text-emerald-500" />,
    DELIVERABLE_SUBMITTED: <FileText className="h-3.5 w-3.5 text-blue-500" />,
    DELIVERABLE_APPROVED: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />,
    REVISION_REQUESTED: <AlertCircle className="h-3.5 w-3.5 text-amber-500" />,
    DISPUTE_RAISED: <Shield className="h-3.5 w-3.5 text-red-500" />,
    DISPUTE_RESOLVED: <Shield className="h-3.5 w-3.5 text-emerald-500" />,
    MUTUAL_CANCEL_REQUESTED: <XCircle className="h-3.5 w-3.5 text-orange-500" />,
    MUTUAL_CANCEL_ACCEPTED: <XCircle className="h-3.5 w-3.5 text-red-500" />,
    FUNDS_RELEASED: <CreditCard className="h-3.5 w-3.5 text-emerald-500" />,
    FUNDS_REFUNDED: <RefreshCw className="h-3.5 w-3.5 text-blue-500" />,
    DEADLINE_EXTENDED: <Clock className="h-3.5 w-3.5 text-slate-400" />,
  };
  return map[action] ?? <User className="h-3.5 w-3.5 text-slate-400" />;
}

function getAuditLabel(action: string): string {
  const map: Record<string, string> = {
    OFFER_SENT: "Offer sent",
    OFFER_ACCEPTED: "Terms accepted",
    OFFER_COUNTERED: "Counter offer sent",
    CONSENT_GIVEN: "Fee breakdown confirmed",
    PAYMENT_INITIATED: "Payment initiated",
    PAYMENT_VERIFIED: "Payment confirmed — funds held",
    DELIVERABLE_SUBMITTED: "Deliverable submitted",
    DELIVERABLE_APPROVED: "Deliverable approved",
    REVISION_REQUESTED: "Revision requested",
    DISPUTE_RAISED: "Dispute raised",
    DISPUTE_RESOLVED: "Dispute resolved",
    MUTUAL_CANCEL_REQUESTED: "Mutual cancellation requested",
    MUTUAL_CANCEL_ACCEPTED: "Cancellation accepted — refund initiated",
    MUTUAL_CANCEL_REJECTED: "Cancellation declined",
    FUNDS_RELEASED: "Funds released to creator",
    FUNDS_REFUNDED: "Refund processed",
    DEADLINE_EXTENDED: "Delivery deadline extended",
    OFFER_EXPIRED: "Offer expired",
    OFFER_STALEMATE: "Negotiation reached stalemate",
  };
  return map[action] ?? action.replace(/_/g, " ").toLowerCase();
}

// ── Entry ─────────────────────────────────────────────────────────────────────

function TimelineEntry({ entry }: { entry: AuditLogRecord }) {
  const actorName = entry.user?.name ?? (entry.user?.systemRole === "ADMIN" ? "Tierloom Admin" : "System");
  const timestamp = new Date(entry.createdAt).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="flex gap-3">
      {/* Icon + line */}
      <div className="flex flex-col items-center">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.06]">
          {getAuditIcon(entry.action)}
        </div>
        <div className="mt-1 w-px flex-1 bg-slate-100 dark:bg-white/[0.06]" />
      </div>

      {/* Content */}
      <div className="flex min-w-0 flex-col gap-0.5 pb-4">
        <p className="text-sm font-medium text-slate-800 dark:text-white">
          {getAuditLabel(entry.action)}
        </p>
        <p className="text-xs text-slate-400">
          {actorName} · {timestamp}
        </p>
        {entry.metadata && Object.keys(entry.metadata).length > 0 && (
          <div className="mt-1 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
            {entry.metadata.note ? <span>{String(entry.metadata.note)}</span> : null}
            {entry.metadata.amount ? (
              <span>
                Amount: ₹{String(entry.metadata.amount)}
              </span>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

interface StatusTimelineProps {
  offerId: string;
}

export function StatusTimeline({ offerId }: StatusTimelineProps) {
  const { data: auditLogs, isLoading } = useGetOfferAuditLogQuery(offerId);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex gap-3">
            <div className="h-7 w-7 shrink-0 animate-pulse rounded-full bg-slate-100 dark:bg-white/[0.06]" />
            <div className="flex flex-col gap-1.5 flex-1">
              <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100 dark:bg-white/[0.06]" />
              <div className="h-2 w-1/3 animate-pulse rounded bg-slate-100 dark:bg-white/[0.06]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!auditLogs || auditLogs.length === 0) {
    return (
      <p className="py-4 text-center text-xs text-slate-400">No activity yet.</p>
    );
  }

  return (
    <div className="flex flex-col">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Activity
      </p>
      {auditLogs.map((entry, index) => (
        <div key={entry.id} className={index === auditLogs.length - 1 ? "[&>div>div:last-child]:hidden" : ""}>
          <TimelineEntry entry={entry} />
        </div>
      ))}
    </div>
  );
}
