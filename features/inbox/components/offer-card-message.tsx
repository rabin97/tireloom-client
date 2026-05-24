"use client";

import { Button } from "@/components/ui/button";
import type { ApiOfferSnapshot, OfferStatus } from "@/features/inbox/api";
import { acceptOffer, approveDeliverable } from "@/features/inbox/api";
import { cn } from "@/lib/utils";
import {
    CheckCircle,
    Clock,
    ExternalLink,
    Loader2,
    PackageCheck,
    RefreshCw,
    Send,
    XCircle,
} from "lucide-react";
import { useState } from "react";

// ── Types ──────────────────────────────────────────────────────

export type OfferCardVariant = "offer" | "delivery";

interface OfferCardMessageProps {
    offerId: string;
    offer: ApiOfferSnapshot | null;
    messageType: "OFFER_CARD" | "DELIVERY_CARD";
    /** Whether this is the latest offer-card message for this offerId in the thread */
    isLatest: boolean;
    currentUserId: string;
    /** Whether the currently visible card was sent by the logged-in user */
    sentByCurrentUser: boolean;
    /** Amount captured from the message event, used for historical negotiation cards */
    displayAmountOverride?: string | number | null;
    /** Counter note captured from the message event, used for historical negotiation cards */
    counterMessage?: string | null;
    /** Called after any action that changes offer state */
    onAction: (offerId: string, newStatus?: OfferStatus) => void;
    /** Open the Create/Counter offer modal */
    onCounter: (offerId: string, offer: ApiOfferSnapshot) => void;
    /** Open the Deliver Now modal */
    onDeliver: (offerId: string) => void;
    /** Navigate to the full offer page */
    onViewFullOffer?: (offerId: string) => void;
    /** Navigate to the brand review flow for submitted deliverables */
    onReviewDeliverable?: (offerId: string) => void;
}

// ── Helpers ────────────────────────────────────────────────────

const STATUS_LABEL: Record<OfferStatus, string> = {
    DRAFT: "Draft",
    SENT: "Offer Sent",
    NEGOTIATING: "Negotiating",
    ARCHIVED_STALEMATE: "Stalemate",
    ACCEPTED: "Accepted",
    CONSENT_PENDING: "Consent Pending",
    PAYMENT_PENDING: "Payment Pending",
    FUNDS_HELD: "In Progress",
    UNDER_REVIEW: "Under Review",
    REVISION_REQUESTED: "Revision Requested",
    COMPLETED: "Completed",
    DISPUTED: "Disputed",
    MUTUAL_CANCEL_REQUESTED: "Cancel Requested",
    CANCELLED: "Cancelled",
    REFUNDED: "Refunded",
    EXPIRED: "Expired",
};

const STATUS_COLOR: Record<OfferStatus, string> = {
    DRAFT: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    SENT: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    NEGOTIATING:
        "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    ARCHIVED_STALEMATE:
        "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
    ACCEPTED:
        "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    CONSENT_PENDING:
        "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    PAYMENT_PENDING:
        "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    FUNDS_HELD:
        "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    UNDER_REVIEW:
        "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
    REVISION_REQUESTED:
        "bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
    COMPLETED:
        "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    DISPUTED: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
    MUTUAL_CANCEL_REQUESTED:
        "bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
    CANCELLED:
        "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
    REFUNDED:
        "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
    EXPIRED: "bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400",
};

const TERMINAL_STATUSES: OfferStatus[] = [
    "COMPLETED",
    "CANCELLED",
    "REFUNDED",
    "EXPIRED",
    "ARCHIVED_STALEMATE",
];

function formatCurrency(amount: string | number | null | undefined, currency = "INR") {
    if (!amount) return "—";
    const n = Number(amount);
    if (isNaN(n)) return amount;
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    }).format(n);
}

function formatDeadline(iso: string | null | undefined) {
    if (!iso) return null;
    const d = new Date(iso);
    const now = new Date();
    const daysLeft = Math.ceil(
        (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );
    const label = d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
    });
    return { label, daysLeft };
}

// ── Component ──────────────────────────────────────────────────

export function OfferCardMessage({
    offerId,
    offer,
    messageType,
    isLatest,
    currentUserId,
    sentByCurrentUser,
    displayAmountOverride,
    counterMessage,
    onAction,
    onCounter,
    onDeliver,
    onViewFullOffer,
    onReviewDeliverable,
}: OfferCardMessageProps) {
    const [loading, setLoading] = useState<string | null>(null);

    if (!offer) {
        return (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500 dark:border-white/10 dark:bg-slate-900 dark:text-slate-400">
                <Loader2 className="size-4 animate-spin" />
                Loading offer details…
            </div>
        );
    }

    const status = offer.status;
    const isTerminal = TERMINAL_STATUSES.includes(status);
    const isBrand = currentUserId === offer.brandId;
    const isCreator = currentUserId === offer.creatorId;
    const canRespondToOffer = (isBrand || isCreator) && !sentByCurrentUser;
    const displayAmount =
        displayAmountOverride ?? offer.finalAmount ?? offer.initialAmount;
    const deadline = formatDeadline(offer.deliveryDeadline);
    const reviewDeadline = formatDeadline(offer.reviewDeadline);
    const isUrgent =
        deadline && deadline.daysLeft <= 3 && deadline.daysLeft >= 0;
    const showActions = isLatest && !isTerminal;

    async function handle(action: string, fn: () => Promise<void>) {
        setLoading(action);
        try {
            await fn();
        } catch (err) {
            console.error("[offer-card] action failed:", err);
        } finally {
            setLoading(null);
        }
    }

    // ── Delivery card variant ──────────────────────────────────
    if (messageType === "DELIVERY_CARD") {
        return (
            <div className="my-1 w-full max-w-sm rounded-2xl border border-purple-200 bg-purple-50/60 p-4 dark:border-purple-900/40 dark:bg-purple-950/30">
                <div className="flex items-center gap-2">
                    <PackageCheck className="size-4 text-purple-600 dark:text-purple-400" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-purple-700 dark:text-purple-300">
                        Delivery Submitted
                    </span>
                </div>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">
                    {offer.description.length > 80
                        ? offer.description.slice(0, 80) + "…"
                        : offer.description}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {formatCurrency(displayAmount, offer.currency)}
                </p>

                {showActions && isBrand && status === "UNDER_REVIEW" && (
                    <div className="mt-3 grid gap-2">
                        {onReviewDeliverable && (
                            <Button
                                size="sm"
                                variant="outline"
                                className="w-full"
                                onClick={() => onReviewDeliverable(offerId)}
                            >
                                <ExternalLink className="size-3.5" />
                                Review deliverable
                            </Button>
                        )}
                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700"
                                disabled={loading === "approve"}
                                onClick={() =>
                                    handle("approve", async () => {
                                        await approveDeliverable(offerId);
                                        onAction(offerId, "COMPLETED");
                                    })
                                }
                            >
                                {loading === "approve" ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                    <CheckCircle className="size-3.5" />
                                )}
                                Approve & Release
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                className="flex-1"
                                onClick={() => onCounter(offerId, offer)}
                            >
                                <RefreshCw className="size-3.5" />
                                Request Revision
                            </Button>
                        </div>
                    </div>
                )}

                {isBrand &&
                    status !== "UNDER_REVIEW" &&
                    onReviewDeliverable && (
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="mt-3 w-full"
                            onClick={() => onReviewDeliverable(offerId)}
                        >
                            <ExternalLink className="size-3.5" />
                            View deliverable
                        </Button>
                    )}

                {onViewFullOffer && (
                    <button
                        type="button"
                        onClick={() => onViewFullOffer(offerId)}
                        className="mt-2 flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                    >
                        <ExternalLink className="size-3" />
                        View full offer
                    </button>
                )}
            </div>
        );
    }

    // ── Offer card variant ─────────────────────────────────────
    return (
        <div
            className={cn(
                "my-1 w-full max-w-sm rounded-2xl border p-4",
                isTerminal
                    ? "border-slate-200 bg-slate-50 opacity-75 dark:border-white/10 dark:bg-slate-900/60"
                    : "border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900",
            )}
        >
            {/* Header row */}
            <div className="flex items-start justify-between gap-2">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Offer
                    </p>
                    <p className="mt-0.5 text-lg font-semibold text-slate-950 dark:text-white">
                        {formatCurrency(displayAmount, offer.currency)}
                    </p>
                </div>
                <span
                    className={cn(
                        "mt-0.5 shrink-0 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold",
                        STATUS_COLOR[status],
                    )}
                >
                    {STATUS_LABEL[status]}
                </span>
            </div>

            {/* Description */}
            <p className="mt-2 text-sm leading-5 text-slate-700 dark:text-slate-300">
                {offer.description.length > 100
                    ? offer.description.slice(0, 100) + "…"
                    : offer.description}
            </p>

            {counterMessage && (
                <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm leading-5 text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                    {counterMessage}
                </p>
            )}

            {/* Deadline */}
            {deadline && (
                <div
                    className={cn(
                        "mt-2 flex items-center gap-1.5 text-xs",
                        isUrgent
                            ? "text-red-600 dark:text-red-400"
                            : "text-slate-500 dark:text-slate-400",
                    )}
                >
                    <Clock className="size-3.5" />
                    {status === "FUNDS_HELD" ? "Due" : "Delivery"}:{" "}
                    {deadline.label}
                    {isUrgent && ` · ${deadline.daysLeft}d left`}
                </div>
            )}

            {reviewDeadline && status === "UNDER_REVIEW" && (
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="size-3.5" />
                    Review deadline: {reviewDeadline.label}
                </div>
            )}

            {/* Negotiation rounds indicator */}
            {(status === "SENT" || status === "NEGOTIATING") &&
                offer.negotiationRound > 0 && (
                    <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                        Round {offer.negotiationRound} of 5
                    </p>
                )}

            {/* ── Action buttons (only on latest non-terminal card) ── */}
            {showActions && (
                <div className="mt-3 flex flex-wrap gap-2">
                    {/* SENT / NEGOTIATING - only the recipient of the latest offer can respond */}
                    {(status === "SENT" || status === "NEGOTIATING") &&
                        canRespondToOffer && (
                        <>
                            {/* Accept */}
                            <Button
                                size="sm"
                                className="bg-emerald-600 text-white hover:bg-emerald-700"
                                disabled={loading === "accept"}
                                onClick={() =>
                                    handle("accept", async () => {
                                        await acceptOffer(offerId);
                                        onAction(offerId, "ACCEPTED");
                                    })
                                }
                            >
                                {loading === "accept" ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                    <CheckCircle className="size-3.5" />
                                )}
                                Accept
                            </Button>
                            {/* Counter */}
                            <Button
                                size="sm"
                                variant="outline"
                                disabled={!!loading}
                                onClick={() => onCounter(offerId, offer)}
                            >
                                <RefreshCw className="size-3.5" />
                                Counter
                            </Button>
                        </>
                    )}

                    {/* ACCEPTED — brand needs to pay (redirect to offer page for Razorpay) */}
                    {status === "ACCEPTED" && isBrand && onViewFullOffer && (
                        <Button
                            size="sm"
                            className="w-full"
                            onClick={() => onViewFullOffer(offerId)}
                        >
                            <Send className="size-3.5" />
                            Proceed to Payment
                        </Button>
                    )}

                    {/* FUNDS_HELD — creator delivers */}
                    {status === "FUNDS_HELD" && isCreator && (
                        <Button
                            size="sm"
                            className="w-full bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
                            onClick={() => onDeliver(offerId)}
                        >
                            <PackageCheck className="size-3.5" />
                            Deliver Now
                        </Button>
                    )}

                    {/* UNDER_REVIEW — brand approves or requests revision */}
                    {status === "UNDER_REVIEW" && isBrand && (
                        <>
                            <Button
                                size="sm"
                                className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700"
                                disabled={loading === "approve"}
                                onClick={() =>
                                    handle("approve", async () => {
                                        await approveDeliverable(offerId);
                                        onAction(offerId, "COMPLETED");
                                    })
                                }
                            >
                                {loading === "approve" ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                    <CheckCircle className="size-3.5" />
                                )}
                                Approve
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                className="flex-1"
                                disabled={!!loading}
                                onClick={() => onCounter(offerId, offer)}
                            >
                                <RefreshCw className="size-3.5" />
                                Revision
                            </Button>
                        </>
                    )}

                    {/* REVISION_REQUESTED — creator re-submits */}
                    {status === "REVISION_REQUESTED" && isCreator && (
                        <Button
                            size="sm"
                            className="w-full bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
                            onClick={() => onDeliver(offerId)}
                        >
                            <PackageCheck className="size-3.5" />
                            Resubmit Deliverable
                        </Button>
                    )}

                    {/* CONSENT_PENDING / PAYMENT_PENDING — link to offer page */}
                    {(status === "CONSENT_PENDING" ||
                        status === "PAYMENT_PENDING") &&
                        isBrand &&
                        onViewFullOffer && (
                            <Button
                                size="sm"
                                variant="outline"
                                className="w-full"
                                onClick={() => onViewFullOffer(offerId)}
                            >
                                <ExternalLink className="size-3.5" />
                                Continue Payment
                            </Button>
                        )}
                </div>
            )}

            {/* Terminal state icon */}
            {isTerminal && (
                <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
                    {status === "COMPLETED" ? (
                        <CheckCircle className="size-3.5 text-emerald-500" />
                    ) : (
                        <XCircle className="size-3.5" />
                    )}
                    {STATUS_LABEL[status]}
                </div>
            )}

            {/* View full offer link */}
            {onViewFullOffer && (
                <button
                    type="button"
                    onClick={() => onViewFullOffer(offerId)}
                    className="mt-2 flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                >
                    <ExternalLink className="size-3" />
                    View full offer
                </button>
            )}
        </div>
    );
}
