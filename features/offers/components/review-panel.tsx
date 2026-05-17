"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Shield,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  useApproveDeliverableMutation,
  useRequestRevisionMutation,
  useRaiseDisputeMutation,
} from "@/redux/features/offers/offerApi";
import type { DeliverableRecord, OfferRecord } from "@/redux/features/offers/offerTypes";
import { deadlineCountdown, daysRemaining, formatDate } from "../data";

// ── Schemas ───────────────────────────────────────────────────────────────────

const revisionSchema = z.object({
  revisionNote: z
    .string()
    .min(10, "Provide at least 10 characters so the creator knows what to fix")
    .max(2000),
});
const disputeSchema = z.object({
  reason: z.string().min(20, "Provide at least 20 characters explaining the dispute").max(3000),
});
type RevisionForm = z.infer<typeof revisionSchema>;
type DisputeForm = z.infer<typeof disputeSchema>;

// ── Revision modal ─────────────────────────────────────────────────────────────

function RevisionModal({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
  revisionsLeft,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (note: string) => void;
  isLoading: boolean;
  revisionsLeft: number;
}) {
  const form = useForm<RevisionForm>({ resolver: zodResolver(revisionSchema) });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-2xl p-0">
        <div className="border-b border-slate-100 p-6 dark:border-white/[0.06]">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Request Revision</h2>
          {revisionsLeft <= 1 && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-600">
              <AlertTriangle className="h-3.5 w-3.5" />
              {revisionsLeft === 0
                ? "This is your last allowed revision. Further rejection will auto-escalate to dispute."
                : `${revisionsLeft} revision remaining.`}
            </div>
          )}
        </div>
        <form
          onSubmit={form.handleSubmit((d) => onSubmit(d.revisionNote))}
          className="flex flex-col gap-4 p-6"
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              What needs to change? <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={5}
              placeholder="Describe clearly what the creator should fix or improve…"
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-400 focus:outline-none dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
              {...form.register("revisionNote")}
            />
            {form.formState.errors.revisionNote && (
              <p className="text-xs text-red-600">{form.formState.errors.revisionNote.message}</p>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-amber-600 hover:bg-amber-700" disabled={isLoading}>
              {isLoading ? "Sending…" : "Request Revision"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Dispute modal ──────────────────────────────────────────────────────────────

function DisputeModal({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (reason: string) => void;
  isLoading: boolean;
}) {
  const form = useForm<DisputeForm>({ resolver: zodResolver(disputeSchema) });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-2xl p-0">
        <div className="border-b border-slate-100 p-6 dark:border-white/[0.06]">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Raise a Dispute</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Our team will review the case and resolve within 5 business days.
          </p>
        </div>
        <form
          onSubmit={form.handleSubmit((d) => onSubmit(d.reason))}
          className="flex flex-col gap-4 p-6"
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Reason for dispute <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={5}
              placeholder="Explain why the deliverable doesn't meet the agreed terms…"
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-400 focus:outline-none dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
              {...form.register("reason")}
            />
            {form.formState.errors.reason && (
              <p className="text-xs text-red-600">{form.formState.errors.reason.message}</p>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-red-600 hover:bg-red-700" disabled={isLoading}>
              {isLoading ? "Raising…" : "Raise Dispute"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

interface ReviewPanelProps {
  offer: OfferRecord;
  deliverable: DeliverableRecord;
}

export function ReviewPanel({ offer, deliverable }: ReviewPanelProps) {
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [actionResult, setActionResult] = useState<"approved" | "revised" | "disputed" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [approveDeliverable, { isLoading: approving }] = useApproveDeliverableMutation();
  const [requestRevision, { isLoading: revising }] = useRequestRevisionMutation();
  const [raiseDispute, { isLoading: disputing }] = useRaiseDisputeMutation();

  const reviewDays = daysRemaining(deliverable.reviewDeadline);
  const isUrgent = reviewDays !== null && reviewDays <= 2;
  const revisionsLeft = Math.max(0, 5 - offer.revisionRound);

  async function handleApprove() {
    setError(null);
    try {
      await approveDeliverable(offer.id).unwrap();
      setActionResult("approved");
    } catch (e: unknown) {
      const err = e as { data?: { message?: string } };
      setError(err?.data?.message ?? "Failed to approve. Please try again.");
    }
  }

  async function handleRevision(revisionNote: string) {
    setError(null);
    try {
      await requestRevision({ offerId: offer.id, body: { revisionNote } }).unwrap();
      setRevisionOpen(false);
      setActionResult("revised");
    } catch (e: unknown) {
      const err = e as { data?: { message?: string } };
      setError(err?.data?.message ?? "Failed to request revision.");
    }
  }

  async function handleDispute(reason: string) {
    setError(null);
    try {
      await raiseDispute({ offerId: offer.id, body: { reason } }).unwrap();
      setDisputeOpen(false);
      setActionResult("disputed");
    } catch (e: unknown) {
      const err = e as { data?: { message?: string } };
      setError(err?.data?.message ?? "Failed to raise dispute.");
    }
  }

  if (actionResult === "approved") {
    return (
      <Card className="flex flex-col items-center gap-4 border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-900/30 dark:bg-emerald-900/10">
        <CheckCircle2 className="h-10 w-10 text-emerald-500" />
        <div>
          <p className="text-base font-bold text-emerald-800 dark:text-emerald-400">Deliverable approved!</p>
          <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-500">
            Funds have been released to the creator. The deal is now complete.
          </p>
        </div>
      </Card>
    );
  }

  if (actionResult === "revised") {
    return (
      <Card className="flex flex-col items-center gap-4 border border-amber-200 bg-amber-50 p-8 text-center dark:border-amber-900/30 dark:bg-amber-900/10">
        <AlertTriangle className="h-10 w-10 text-amber-500" />
        <div>
          <p className="text-base font-bold text-amber-800 dark:text-amber-400">Revision requested</p>
          <p className="mt-1 text-sm text-amber-700 dark:text-amber-500">
            The creator has been notified. They can resubmit once the changes are made.
          </p>
        </div>
      </Card>
    );
  }

  if (actionResult === "disputed") {
    return (
      <Card className="flex flex-col items-center gap-4 border border-red-200 bg-red-50 p-8 text-center dark:border-red-900/30 dark:bg-red-900/10">
        <Shield className="h-10 w-10 text-red-500" />
        <div>
          <p className="text-base font-bold text-red-800 dark:text-red-400">Dispute raised</p>
          <p className="mt-1 text-sm text-red-700 dark:text-red-500">
            Our team will review the case and reach out within 5 business days.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-5">
        {/* Review deadline countdown */}
        {deliverable.reviewDeadline && (
          <div className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            isUrgent
              ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-400"
              : "border-blue-100 bg-blue-50 text-blue-700 dark:border-blue-900/30 dark:bg-blue-900/10 dark:text-blue-400"
          }`}>
            <Clock className="h-4 w-4 shrink-0" />
            <span>
              Review deadline: {formatDate(deliverable.reviewDeadline)} ({deadlineCountdown(deliverable.reviewDeadline)})
            </span>
            {!isUrgent && (
              <span className="ml-auto text-xs text-slate-400">Auto-releases if no action taken</span>
            )}
          </div>
        )}

        {/* Revision count */}
        {offer.revisionRound > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:border-amber-900/30 dark:bg-amber-900/10 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Revision {offer.revisionRound} of 5 submitted.
            {revisionsLeft === 0 && " Any further rejection will auto-escalate to dispute."}
          </div>
        )}

        {/* Deliverable preview */}
        <Card className="border border-slate-200/70 bg-white/90 p-5 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Submitted deliverable
              </p>
              <a
                href={deliverable.contentLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View content link
              </a>
              {deliverable.proofOfDelivery && (
                <a
                  href={deliverable.proofOfDelivery}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Proof of delivery
                </a>
              )}
              {deliverable.notes && (
                <div className="mt-1 rounded-lg bg-slate-50 p-3 text-sm text-slate-600 dark:bg-white/[0.03] dark:text-slate-400">
                  <p className="text-xs font-semibold text-slate-400 mb-1">Creator&apos;s notes:</p>
                  {deliverable.notes}
                </div>
              )}
            </div>
            <div className="flex flex-col items-end gap-1">
              <Badge className="bg-blue-100 text-blue-700 text-xs">Under Review</Badge>
              <span className="text-xs text-slate-400">{formatDate(deliverable.deliveredAt)}</span>
            </div>
          </div>
        </Card>

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-900/30 dark:bg-red-900/10">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {error}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3">
          <Button
            className="bg-emerald-600 hover:bg-emerald-700"
            onClick={handleApprove}
            disabled={approving || revising || disputing}
          >
            <CheckCircle2 className="mr-2 h-4 w-4" />
            {approving ? "Approving…" : "Approve & Release Funds"}
          </Button>

          <Button
            variant="outline"
            className="border-amber-200 text-amber-700 hover:bg-amber-50 dark:border-amber-700 dark:text-amber-400"
            onClick={() => setRevisionOpen(true)}
            disabled={approving || revising || disputing}
          >
            <XCircle className="mr-2 h-4 w-4" />
            Request Revision
          </Button>

          <Button
            variant="ghost"
            className="text-slate-500 hover:text-red-600"
            onClick={() => setDisputeOpen(true)}
            disabled={approving || revising || disputing}
          >
            <Shield className="mr-2 h-4 w-4" />
            Raise Dispute
          </Button>
        </div>

        <p className="text-xs text-slate-400">
          Approving releases funds immediately. A revision restarts the 14-day review window.
          Use dispute only if the deliverable fundamentally misses agreed terms.
        </p>
      </div>

      <RevisionModal
        open={revisionOpen}
        onOpenChange={setRevisionOpen}
        onSubmit={handleRevision}
        isLoading={revising}
        revisionsLeft={revisionsLeft}
      />
      <DisputeModal
        open={disputeOpen}
        onOpenChange={setDisputeOpen}
        onSubmit={handleDispute}
        isLoading={disputing}
      />
    </>
  );
}
