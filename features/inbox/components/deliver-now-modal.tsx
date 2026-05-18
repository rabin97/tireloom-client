"use client";

import { Button } from "@/components/ui/button";
import { submitDeliverable } from "@/features/inbox/api";
import { cn } from "@/lib/utils";
import { Link as LinkIcon, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";

interface Props {
    open: boolean;
    offerId: string | null;
    onClose: () => void;
    onSuccess: (offerId: string) => void;
}

const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-slate-400 dark:border-white/10 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-white/30";

export function DeliverNowModal({ open, offerId, onClose, onSuccess }: Props) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [contentLink, setContentLink] = useState("");
    const [proofLink, setProofLink] = useState("");
    const [notes, setNotes] = useState("");
    const overlayRef = useRef<HTMLDivElement>(null);

    if (!open || !offerId) return null;

    function handleClose() {
        setContentLink("");
        setProofLink("");
        setNotes("");
        setError(null);
        onClose();
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);

        if (!contentLink.trim()) {
            setError("Please provide a link to your deliverable");
            return;
        }

        setLoading(true);
        try {
            await submitDeliverable(offerId!, {
                contentLink: contentLink.trim(),
                proofOfDelivery: proofLink.trim() || undefined,
                notes: notes.trim() || undefined,
            });
            setContentLink("");
            setProofLink("");
            setNotes("");
            onSuccess(offerId!);
        } catch (err: unknown) {
            const msg =
                err instanceof Error ? err.message : "Submission failed";
            setError(msg);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div
            ref={overlayRef}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 backdrop-blur-sm sm:items-center"
            onMouseDown={(e) => {
                if (e.target === overlayRef.current) handleClose();
            }}
        >
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-slate-950">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
                            Deliver Now
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Share your work link. The brand has 14 days to
                            review.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    {/* Content link */}
                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            <span className="flex items-center gap-1.5">
                                <LinkIcon className="size-3.5" />
                                Deliverable link{" "}
                                <span className="text-red-500">*</span>
                            </span>
                        </label>
                        <input
                            type="url"
                            value={contentLink}
                            onChange={(e) => setContentLink(e.target.value)}
                            placeholder="https://drive.google.com/…  or  https://youtube.com/…"
                            className={inputClass}
                            required
                        />
                        <p className="text-xs text-slate-400 dark:text-slate-500">
                            Google Drive, Dropbox, YouTube, Instagram — any
                            public or shared link
                        </p>
                    </div>

                    {/* Proof of delivery */}
                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Proof of delivery
                            <span className="ml-1 text-xs text-slate-400">
                                (optional)
                            </span>
                        </label>
                        <input
                            type="url"
                            value={proofLink}
                            onChange={(e) => setProofLink(e.target.value)}
                            placeholder="Screenshot, analytics link, live post URL…"
                            className={inputClass}
                        />
                    </div>

                    {/* Notes */}
                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Message to brand
                            <span className="ml-1 text-xs text-slate-400">
                                (optional)
                            </span>
                        </label>
                        <textarea
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Here's the final reel! Let me know if you'd like any tweaks…"
                            className={cn(inputClass, "resize-none")}
                            maxLength={1000}
                        />
                    </div>

                    {/* Error */}
                    {error && (
                        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
                            {error}
                        </p>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 pt-1">
                        <Button
                            type="button"
                            variant="outline"
                            className="flex-1"
                            onClick={handleClose}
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
                            Submit Delivery
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
