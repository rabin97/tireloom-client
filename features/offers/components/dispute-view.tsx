"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MessageSquare,
  Shield,
  User,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  useAdminGetDisputeQuery,
  useAdminMarkUnderReviewMutation,
  useAdminResolveDisputeMutation,
} from "@/redux/features/offers/offerApi";
import type { DisputeOutcome } from "@/redux/features/offers/offerTypes";
import {
  OFFER_STATUS_LABELS,
  OFFER_STATUS_COLORS,
  formatCurrency,
  formatDate,
} from "../data";

// ── Resolve form schema ────────────────────────────────────────────────────────

const resolveSchema = z
  .object({
    outcome: z.enum([
      "RESOLVED_BRAND_FAVOUR",
      "RESOLVED_CREATOR_FAVOUR",
      "RESOLVED_SPLIT",
    ] as const),
    resolution: z.string().min(20, "Provide at least 20 characters explaining the decision"),
    creatorSharePct: z.preprocess(
      (v) => (v === "" || v === undefined ? undefined : Number(v)),
      z.number().min(0.01).max(0.99).optional(),
    ),
  })
  .superRefine((data, ctx) => {
    if (data.outcome === "RESOLVED_SPLIT" && !data.creatorSharePct) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Creator share % is required for split outcome",
        path: ["creatorSharePct"],
      });
    }
  });
type ResolveForm = z.infer<typeof resolveSchema>;
type ResolveFormInput = z.input<typeof resolveSchema>;

const OUTCOME_LABELS: Record<DisputeOutcome, string> = {
  RESOLVED_BRAND_FAVOUR: "Resolve in Brand's Favour",
  RESOLVED_CREATOR_FAVOUR: "Resolve in Creator's Favour",
  RESOLVED_SPLIT: "Split Resolution",
};

const OUTCOME_DESCRIPTIONS: Record<DisputeOutcome, string> = {
  RESOLVED_BRAND_FAVOUR: "Brand is refunded (minus gateway fee). Creator receives nothing.",
  RESOLVED_CREATOR_FAVOUR: "Creator receives full net payout. Brand's funds are released to creator.",
  RESOLVED_SPLIT: "Funds split between brand and creator per defined percentage.",
};

// ── Main component ─────────────────────────────────────────────────────────────

interface DisputeViewProps {
  disputeId: string;
}

export function DisputeView({ disputeId }: DisputeViewProps) {
  const { data: dispute, isLoading, isError } = useAdminGetDisputeQuery(disputeId);
  const [markUnderReview, { isLoading: marking }] = useAdminMarkUnderReviewMutation();
  const [resolveDispute, { isLoading: resolving }] = useAdminResolveDisputeMutation();
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [resolved, setResolved] = useState(false);

  const form = useForm<ResolveFormInput, unknown, ResolveForm>({
    resolver: zodResolver(resolveSchema),
    defaultValues: { outcome: "RESOLVED_BRAND_FAVOUR", resolution: "", creatorSharePct: undefined },
  });
  const selectedOutcome = form.watch("outcome");
  const creatorSharePctValue = form.watch("creatorSharePct");
  const creatorSharePct =
    typeof creatorSharePctValue === "number"
      ? creatorSharePctValue
      : Number(creatorSharePctValue);

  async function handleMarkReview() {
    try {
      await markUnderReview(disputeId).unwrap();
    } catch {
      // ignore
    }
  }

  async function handleResolve(data: ResolveForm) {
    setResolveError(null);
    try {
      await resolveDispute({
        disputeId,
        body: {
          outcome: data.outcome,
          resolution: data.resolution,
          creatorSharePct: data.creatorSharePct,
        },
      }).unwrap();
      setResolved(true);
    } catch (e: unknown) {
      const err = e as { data?: { message?: string } };
      setResolveError(err?.data?.message ?? "Failed to resolve. Please try again.");
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (isError || !dispute) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <p className="text-sm text-slate-500">Dispute not found.</p>
        <Link href="/admin/disputes" className="mt-3 inline-flex items-center gap-1 text-sm text-blue-600 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> All disputes
        </Link>
      </div>
    );
  }

  const offer = dispute.offer;
  const isResolvable = ["OPEN", "UNDER_REVIEW"].includes(dispute.status);

  if (resolved) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <CheckCircle2 className="h-10 w-10 text-emerald-500" />
        <div>
          <p className="text-base font-bold text-slate-900 dark:text-white">Dispute resolved</p>
          <p className="mt-1 text-sm text-slate-500">Payment has been processed according to the outcome.</p>
        </div>
        <Link href="/admin/disputes" className="mt-2 text-sm text-blue-600 hover:underline">
          Back to disputes
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/disputes"
            className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All disputes
          </Link>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Dispute Review
          </h1>
          <p className="text-sm text-slate-500">ID: {disputeId}</p>
        </div>
        <Badge
          className={`text-xs ${
            dispute.status === "OPEN"
              ? "bg-red-100 text-red-700"
              : dispute.status === "UNDER_REVIEW"
                ? "bg-amber-100 text-amber-700"
                : "bg-emerald-100 text-emerald-700"
          }`}
        >
          {dispute.status.replace(/_/g, " ")}
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* ── Left: Offer context ──────────────────────────────────────── */}
        <div className="flex flex-col gap-4">
          {/* Dispute details */}
          <Card className="border border-slate-200/70 bg-white/90 p-5 dark:border-white/10 dark:bg-white/[0.04]">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="h-4 w-4 text-red-500" />
              <p className="text-sm font-bold text-slate-800 dark:text-white">Dispute Reason</p>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {dispute.reason}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Raised by {dispute.raisedById.slice(0, 8)} · {formatDate(dispute.createdAt)}
            </p>
          </Card>

          {/* Offer summary */}
          {offer && (
            <Card className="border border-slate-200/70 bg-white/90 p-5 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="mb-3 text-sm font-bold text-slate-800 dark:text-white">Offer Summary</p>
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Status</span>
                  <Badge className={`text-xs ${OFFER_STATUS_COLORS[offer.status]}`}>
                    {OFFER_STATUS_LABELS[offer.status]}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Deal value</span>
                  <span className="font-medium">{formatCurrency(offer.finalAmount ?? offer.initialAmount, offer.currency)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Brand paid</span>
                  <span className="font-medium">{formatCurrency(offer.brandTotalCost, offer.currency)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Creator payout</span>
                  <span className="font-medium">{formatCurrency(offer.netPayout, offer.currency)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Revision round</span>
                  <span className="font-medium">{offer.revisionRound} of 5</span>
                </div>
              </div>
              <div className="mt-3 border-t border-slate-100 pt-3 dark:border-white/[0.06]">
                <p className="text-xs font-semibold text-slate-500 mb-1">Brief</p>
                <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-3">{offer.description}</p>
              </div>
            </Card>
          )}

          {/* Participants */}
          {offer && (
            <Card className="border border-slate-200/70 bg-white/90 p-5 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="mb-3 text-sm font-bold text-slate-800 dark:text-white">Participants</p>
              <div className="flex flex-col gap-3">
                {[
                  { label: "Brand", user: offer.brand, id: offer.brandId },
                  { label: "Creator", user: offer.creator, id: offer.creatorId },
                ].map(({ label, user: u, id }) => (
                  <div key={id} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-white/10">
                      <User className="h-4 w-4 text-slate-500" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{label}</p>
                      <p className="text-sm font-medium text-slate-800 dark:text-white">
                        {u?.name ?? id.slice(0, 12)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* ── Right: Thread + deliverables ────────────────────────────── */}
        <div className="flex flex-col gap-4">
          {/* Deliverables */}
          {offer?.deliverables && offer.deliverables.length > 0 && (
            <Card className="border border-slate-200/70 bg-white/90 p-5 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="mb-3 text-sm font-bold text-slate-800 dark:text-white">
                Deliverables ({offer.deliverables.length})
              </p>
              <div className="flex flex-col gap-2">
                {offer.deliverables.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 p-3 dark:border-white/[0.06]"
                  >
                    <div className="flex flex-col gap-1">
                      <a
                        href={d.contentLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        View deliverable
                      </a>
                      {d.notes && (
                        <p className="text-xs text-slate-500 line-clamp-2">{d.notes}</p>
                      )}
                      {d.revisionNote && (
                        <p className="text-xs text-amber-600">{d.revisionNote}</p>
                      )}
                      <span className="text-xs text-slate-400">
                        Rev. {d.revisionNumber} · {formatDate(d.deliveredAt)}
                      </span>
                    </div>
                    <Badge className={`text-[10px] shrink-0 ${
                      d.status === "ACCEPTED"
                        ? "bg-emerald-100 text-emerald-700"
                        : d.status === "REVISION_REQUESTED"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-slate-100 text-slate-600"
                    }`}>
                      {d.status.replace("_", " ")}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Negotiation thread */}
          {offer?.discussions && offer.discussions.length > 0 && (
            <Card className="border border-slate-200/70 bg-white/90 p-5 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="mb-3 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-slate-400" />
                <p className="text-sm font-bold text-slate-800 dark:text-white">
                  Negotiation Thread ({offer.discussions.length} entries)
                </p>
              </div>
              <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
                {offer.discussions.map((d) => (
                  <div key={d.id} className="rounded-lg bg-slate-50 p-3 dark:bg-white/[0.03]">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-slate-500">{d.authorRole}</span>
                      <span className="text-[10px] text-slate-400">Round {d.round}</span>
                    </div>
                    {d.amountOffer != null && (
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {formatCurrency(d.amountOffer, offer.currency)}
                      </p>
                    )}
                    {d.message && (
                      <p className="text-xs text-slate-600 dark:text-slate-400">{d.message}</p>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* ── Admin actions ──────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4">
        {/* Mark under review */}
        {dispute.status === "OPEN" && (
          <Card className="border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/30 dark:bg-amber-900/10">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-amber-700 dark:text-amber-400">
                Mark this dispute as under review to notify both parties that the team is investigating.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="shrink-0 border-amber-300 text-amber-700 hover:bg-amber-100"
                onClick={handleMarkReview}
                disabled={marking}
              >
                {marking ? "Marking…" : "Mark Under Review"}
              </Button>
            </div>
          </Card>
        )}

        {/* Resolve form */}
        {isResolvable && (
          <Card className="border border-slate-200/70 bg-white/90 p-5 dark:border-white/10 dark:bg-white/[0.04]">
            <div className="mb-4 flex items-center gap-2">
              <Shield className="h-4 w-4 text-slate-500" />
              <p className="text-sm font-bold text-slate-800 dark:text-white">Resolve Dispute</p>
            </div>

            <form onSubmit={form.handleSubmit(handleResolve)} className="flex flex-col gap-4">
              {/* Outcome selector */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Outcome <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-col gap-2">
                  {(["RESOLVED_BRAND_FAVOUR", "RESOLVED_CREATOR_FAVOUR", "RESOLVED_SPLIT"] as DisputeOutcome[]).map(
                    (outcome) => (
                      <label
                        key={outcome}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                          selectedOutcome === outcome
                            ? "border-slate-900 bg-slate-50 dark:border-white/30 dark:bg-white/[0.06]"
                            : "border-slate-200 hover:border-slate-300 dark:border-white/10"
                        }`}
                      >
                        <input
                          type="radio"
                          value={outcome}
                          className="mt-0.5"
                          {...form.register("outcome")}
                        />
                        <div>
                          <p className="text-sm font-medium text-slate-800 dark:text-white">
                            {OUTCOME_LABELS[outcome]}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {OUTCOME_DESCRIPTIONS[outcome]}
                          </p>
                        </div>
                      </label>
                    ),
                  )}
                </div>
              </div>

              {/* Split percentage */}
              {selectedOutcome === "RESOLVED_SPLIT" && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Creator share (0.01 – 0.99) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="0.99"
                    placeholder="e.g. 0.60 for 60%"
                    className="h-9 w-40 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-slate-400 focus:outline-none dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
                    {...form.register("creatorSharePct")}
                  />
                  {form.formState.errors.creatorSharePct && (
                    <p className="text-xs text-red-600">{form.formState.errors.creatorSharePct.message}</p>
                  )}
                  {offer && offer.netPayout != null && Number.isFinite(creatorSharePct) && creatorSharePct > 0 && (
                    <p className="text-xs text-slate-400">
                      Creator receives ~{formatCurrency(offer.netPayout * creatorSharePct, offer.currency)},
                      brand refunded ~{formatCurrency(offer.netPayout * (1 - creatorSharePct), offer.currency)}
                    </p>
                  )}
                </div>
              )}

              {/* Resolution note */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Resolution note <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  placeholder="Explain the decision for both parties. This will be shared with brand and creator."
                  className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-400 focus:outline-none dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
                  {...form.register("resolution")}
                />
                {form.formState.errors.resolution && (
                  <p className="text-xs text-red-600">{form.formState.errors.resolution.message}</p>
                )}
              </div>

              {resolveError && (
                <div className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-900/30 dark:bg-red-900/10">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {resolveError}
                </div>
              )}

              <Button
                type="submit"
                className="self-start bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900"
                disabled={resolving}
              >
                {resolving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Resolving…
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Confirm Resolution
                  </>
                )}
              </Button>
            </form>
          </Card>
        )}

        {/* Already resolved */}
        {!isResolvable && dispute.resolution && (
          <Card className="border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/30 dark:bg-emerald-900/10">
            <p className="text-xs font-semibold text-emerald-600 mb-1">Resolution note</p>
            <p className="text-sm text-emerald-800 dark:text-emerald-300">{dispute.resolution}</p>
            <p className="mt-2 text-xs text-emerald-600">
              Resolved {formatDate(dispute.resolvedAt)} · Outcome: {dispute.status.replace(/_/g, " ")}
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
