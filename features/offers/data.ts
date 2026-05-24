import type { OfferStatus, DiscussionRecord } from "@/redux/features/offers/offerTypes";

// ─────────────────────────────────────────────────────────────────────────────
// Status helpers
// ─────────────────────────────────────────────────────────────────────────────

export const OFFER_STATUS_LABELS: Record<OfferStatus, string> = {
  DRAFT: "Draft",
  SENT: "Pending Review",
  NEGOTIATING: "Negotiating",
  ARCHIVED_STALEMATE: "Stalemate",
  ACCEPTED: "Accepted",
  CONSENT_PENDING: "Awaiting Consent",
  PAYMENT_PENDING: "Payment Pending",
  FUNDS_HELD: "Active — Funds Held",
  UNDER_REVIEW: "Under Review",
  REVISION_REQUESTED: "Revision Requested",
  COMPLETED: "Completed",
  DISPUTED: "Disputed",
  MUTUAL_CANCEL_REQUESTED: "Cancellation Requested",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
  EXPIRED: "Expired",
};

export const OFFER_STATUS_COLORS: Record<OfferStatus, string> = {
  DRAFT: "bg-slate-100 text-slate-600",
  SENT: "bg-blue-100 text-blue-700",
  NEGOTIATING: "bg-amber-100 text-amber-700",
  ARCHIVED_STALEMATE: "bg-slate-100 text-slate-500",
  ACCEPTED: "bg-emerald-100 text-emerald-700",
  CONSENT_PENDING: "bg-violet-100 text-violet-700",
  PAYMENT_PENDING: "bg-orange-100 text-orange-700",
  FUNDS_HELD: "bg-cyan-100 text-cyan-700",
  UNDER_REVIEW: "bg-blue-100 text-blue-700",
  REVISION_REQUESTED: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  DISPUTED: "bg-red-100 text-red-700",
  MUTUAL_CANCEL_REQUESTED: "bg-orange-100 text-orange-700",
  CANCELLED: "bg-slate-100 text-slate-500",
  REFUNDED: "bg-slate-100 text-slate-500",
  EXPIRED: "bg-red-100 text-red-600",
};

// ─────────────────────────────────────────────────────────────────────────────
// Currency formatting
// ─────────────────────────────────────────────────────────────────────────────

export function formatCurrency(amount: number | null | undefined, currency = "INR"): string {
  if (amount == null) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

// ─────────────────────────────────────────────────────────────────────────────
// Date helpers
// ─────────────────────────────────────────────────────────────────────────────

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function daysRemaining(deadline: string | null | undefined): number | null {
  if (!deadline) return null;
  const diff = new Date(deadline).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function deadlineCountdown(deadline: string | null | undefined): string {
  const days = daysRemaining(deadline);
  if (days === null) return "";
  if (days < 0) return "Deadline passed";
  if (days === 0) return "Due today";
  if (days === 1) return "1 day left";
  return `${days} days left`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Role helpers
// ─────────────────────────────────────────────────────────────────────────────

export function getMyRole(
  offer: { brandId: string; creatorId: string },
  myId: string,
): "BRAND" | "CREATOR" | null {
  if (offer.brandId === myId) return "BRAND";
  if (offer.creatorId === myId) return "CREATOR";
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Action availability helpers
// ─────────────────────────────────────────────────────────────────────────────

export function getLatestNegotiatorRole(offer: { discussions?: DiscussionRecord[] }): "BRAND" | "CREATOR" {
  const discussions = offer.discussions ?? [];
  for (let i = discussions.length - 1; i >= 0; i--) {
    const action = discussions[i].action;
    if (action === "INITIAL_OFFER" || action === "COUNTER") {
      const authorRole = discussions[i].authorRole;
      if (authorRole === "BRAND" || authorRole === "CREATOR") {
        return authorRole;
      }
    }
  }
  return "BRAND";
}

export function canAccept(offer: { status: OfferStatus; discussions?: DiscussionRecord[] }, myRole: "BRAND" | "CREATOR"): boolean {
  if (offer.status !== "SENT" && offer.status !== "NEGOTIATING") return false;
  const latestNegotiator = getLatestNegotiatorRole(offer);
  return myRole !== latestNegotiator;
}

export function canCounter(offer: { status: OfferStatus; discussions?: DiscussionRecord[] }, myRole: "BRAND" | "CREATOR"): boolean {
  if (offer.status !== "SENT" && offer.status !== "NEGOTIATING") return false;
  const latestNegotiator = getLatestNegotiatorRole(offer);
  return myRole !== latestNegotiator;
}

export function canConsent(status: OfferStatus, myRole: "BRAND" | "CREATOR"): boolean {
  return myRole === "BRAND" && status === "ACCEPTED";
}

export function canPay(status: OfferStatus, myRole: "BRAND" | "CREATOR"): boolean {
  return myRole === "BRAND" && (status === "CONSENT_PENDING" || status === "PAYMENT_PENDING");
}

export function canSubmitDeliverable(status: OfferStatus, myRole: "BRAND" | "CREATOR"): boolean {
  return myRole === "CREATOR" && (status === "FUNDS_HELD" || status === "REVISION_REQUESTED");
}

export function canReview(status: OfferStatus, myRole: "BRAND" | "CREATOR"): boolean {
  return myRole === "BRAND" && status === "UNDER_REVIEW";
}

export function canRequestMutualCancel(status: OfferStatus, myRole: "BRAND" | "CREATOR"): boolean {
  if (myRole !== "BRAND") return false;
  return ["FUNDS_HELD", "UNDER_REVIEW", "REVISION_REQUESTED"].includes(status);
}

export function canRespondToMutualCancel(status: OfferStatus, myRole: "BRAND" | "CREATOR"): boolean {
  return myRole === "CREATOR" && status === "MUTUAL_CANCEL_REQUESTED";
}
