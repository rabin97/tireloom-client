"use client";

import { Button } from "@/components/ui/button";
import type { ApiOfferSnapshot } from "@/features/inbox/api";
import {
    createOfferFromInbox,
    negotiateOffer,
    requestRevision,
} from "@/features/inbox/api";
import { cn } from "@/lib/utils";
import { Loader2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// ── Types ──────────────────────────────────────────────────────

export type CreateOfferModalMode =
    | { type: "create"; conversationId: string; receiverId: string }
    | { type: "counter"; offerId: string; currentOffer: ApiOfferSnapshot }
    | { type: "revision"; offerId: string };

interface Props {
    open: boolean;
    mode: CreateOfferModalMode | null;
    onClose: () => void;
    onSuccess: (offerId?: string) => void;
}

// ── Component ──────────────────────────────────────────────────

export function CreateOfferModal({ open, mode, onClose, onSuccess }: Props) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const overlayRef = useRef<HTMLDivElement>(null);

    // Form state
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");
    const [scope, setScope] = useState("");
    const [days, setDays] = useState("14");
    const [message, setMessage] = useState("");
    const [revisionNote, setRevisionNote] = useState("");
    const [currency, setCurrency] = useState<"INR" | "USD">("INR");

    // Pre-fill from existing offer when countering
    useEffect(() => {
        if (!open) {
            setAmount("");
            setDescription("");
            setScope("");
            setDays("14");
            setMessage("");
            setRevisionNote("");
            setError(null);
            return;
        }
        if (mode?.type === "counter" && mode.currentOffer) {
            const o = mode.currentOffer;
            setAmount(String(Number(o.finalAmount ?? o.initialAmount)));
            setDescription(o.description);
            setScope(o.deliverableScope ?? "");
            setCurrency(o.currency as "INR" | "USD");
        }
    }, [open, mode]);

    if (!open || !mode) return null;

    const isCreate = mode.type === "create";
    const isCounter = mode.type === "counter";
    const isRevision = mode.type === "revision";

    const title = isCreate
        ? "Create Offer"
        : isCounter
          ? "Counter Offer"
          : "Request Revision";

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!mode) return;

        setError(null);
        setLoading(true);

        try {
            if (isCreate && mode.type === "create") {
                const n = Number(amount);
                if (!n || n <= 0) throw new Error("Enter a valid amount");
                if (description.trim().length < 10)
                    throw new Error(
                        "Description must be at least 10 characters",
                    );
                const offer = await createOfferFromInbox({
                    creatorId: mode.receiverId,
                    initialAmount: n,
                    currency,
                    description: description.trim(),
                    deliverableScope: scope.trim() || undefined,
                    deliveryDeadlineDays: Number(days) || 14,
                    conversationId: mode.conversationId,
                });
                onSuccess(offer.id);
            } else if (isCounter && mode.type === "counter") {
                const n = Number(amount);
                if (!n || n <= 0) throw new Error("Enter a valid amount");
                await negotiateOffer(mode.offerId, {
                    amountOffer: n,
                    message: message.trim() || undefined,
                });
                onSuccess(mode.offerId);
            } else if (isRevision && mode.type === "revision") {
                if (revisionNote.trim().length < 5)
                    throw new Error("Please describe what needs to be revised");
                await requestRevision(mode.offerId, {
                    revisionNote: revisionNote.trim(),
                });
                onSuccess(mode.offerId);
            }
        } catch (err: unknown) {
            const msg =
                err instanceof Error ? err.message : "Something went wrong";
            setError(msg);
        } finally {
            setLoading(false);
        }
    }

    return (
        // Backdrop
        <div
            ref={overlayRef}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 backdrop-blur-sm sm:items-center"
            onMouseDown={(e) => {
                if (e.target === overlayRef.current) onClose();
            }}
        >
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-slate-950">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
                        {title}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    {/* Revision request form */}
                    {isRevision && (
                        <div className="space-y-1.5">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                What needs to change?{" "}
                                <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                rows={4}
                                value={revisionNote}
                                onChange={(e) =>
                                    setRevisionNote(e.target.value)
                                }
                                placeholder="Describe the revision you need…"
                                className={inputClass}
                                required
                            />
                        </div>
                    )}

                    {/* Offer / counter form */}
                    {(isCreate || isCounter) && (
                        <>
                            {/* Amount + currency */}
                            <div className="space-y-1.5">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Amount{" "}
                                    <span className="text-red-500">*</span>
                                </label>
                                <div className="flex gap-2">
                                    <select
                                        value={currency}
                                        onChange={(e) =>
                                            setCurrency(
                                                e.target.value as "INR" | "USD",
                                            )
                                        }
                                        className={cn(
                                            inputClass,
                                            "w-24 shrink-0",
                                        )}
                                    >
                                        <option value="INR">₹ INR</option>
                                        <option value="USD">$ USD</option>
                                    </select>
                                    <input
                                        type="number"
                                        min={1}
                                        step={1}
                                        value={amount}
                                        onChange={(e) =>
                                            setAmount(e.target.value)
                                        }
                                        placeholder="10000"
                                        className={cn(inputClass, "flex-1")}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Description (create only) */}
                            {isCreate && (
                                <div className="space-y-1.5">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Description{" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={description}
                                        onChange={(e) =>
                                            setDescription(e.target.value)
                                        }
                                        placeholder="1× Instagram Reel + 2× Stories for Diwali campaign"
                                        className={inputClass}
                                        minLength={10}
                                        maxLength={1000}
                                        required
                                    />
                                </div>
                            )}

                            {/* Deliverable scope (create only) */}
                            {isCreate && (
                                <div className="space-y-1.5">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Deliverable scope
                                        <span className="ml-1 text-xs text-slate-400">
                                            (optional)
                                        </span>
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={scope}
                                        onChange={(e) =>
                                            setScope(e.target.value)
                                        }
                                        placeholder="30s minimum reel, product tag, link in bio…"
                                        className={inputClass}
                                        maxLength={2000}
                                    />
                                </div>
                            )}

                            {/* Delivery days (create only) */}
                            {isCreate && (
                                <div className="space-y-1.5">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Delivery deadline
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="number"
                                            min={1}
                                            max={90}
                                            value={days}
                                            onChange={(e) =>
                                                setDays(e.target.value)
                                            }
                                            className={cn(inputClass, "w-24")}
                                        />
                                        <span className="text-sm text-slate-500 dark:text-slate-400">
                                            calendar days after payment
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Optional message (counter only) */}
                            {isCounter && (
                                <div className="space-y-1.5">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Message
                                        <span className="ml-1 text-xs text-slate-400">
                                            (optional)
                                        </span>
                                    </label>
                                    <input
                                        type="text"
                                        value={message}
                                        onChange={(e) =>
                                            setMessage(e.target.value)
                                        }
                                        placeholder="Happy to do it, but need a bit more for the turnaround…"
                                        className={inputClass}
                                        maxLength={500}
                                    />
                                </div>
                            )}
                        </>
                    )}

                    {/* Error */}
                    {error && (
                        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
                            {error}
                        </p>
                    )}

                    {/* Submit */}
                    <div className="flex gap-3 pt-1">
                        <Button
                            type="button"
                            variant="outline"
                            className="flex-1"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="flex-1"
                            disabled={loading}
                        >
                            {loading && (
                                <Loader2 className="size-4 animate-spin" />
                            )}
                            {isCreate
                                ? "Send Offer"
                                : isCounter
                                  ? "Send Counter"
                                  : "Request Revision"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-0 dark:border-white/10 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/30";
