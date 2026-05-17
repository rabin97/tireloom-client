"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, ExternalLink, FileText, Link as LinkIcon, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSubmitDeliverableMutation, useGetDeliverablesQuery } from "@/redux/features/offers/offerApi";
import type { OfferRecord } from "@/redux/features/offers/offerTypes";
import { formatDate, deadlineCountdown, daysRemaining } from "../data";

// ── Schema ────────────────────────────────────────────────────────────────────

const submitSchema = z.object({
  contentLink: z.string().url("Must be a valid URL"),
  proofOfDelivery: z
    .string()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
  notes: z.string().max(2000, "Notes must be under 2000 characters").optional(),
});
type SubmitForm = z.infer<typeof submitSchema>;

// ── Previous submissions list ─────────────────────────────────────────────────

function PreviousSubmissions({ offerId }: { offerId: string }) {
  const { data: deliverables } = useGetDeliverablesQuery(offerId);
  if (!deliverables || deliverables.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Previous Submissions
      </p>
      {deliverables.map((d) => (
        <div
          key={d.id}
          className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/70 bg-white/60 p-3 dark:border-white/10 dark:bg-white/[0.03]"
        >
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <a
                href={d.contentLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                <ExternalLink className="h-3 w-3" />
                View deliverable
              </a>
              {d.revisionNumber > 0 && (
                <span className="text-xs text-slate-400">Rev. {d.revisionNumber}</span>
              )}
            </div>
            {d.revisionNote && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1.5 text-xs text-amber-700 dark:border-amber-900/30 dark:bg-amber-900/10 dark:text-amber-400">
                Revision note: {d.revisionNote}
              </p>
            )}
            <span className="text-xs text-slate-400">{formatDate(d.deliveredAt)}</span>
          </div>
          <Badge
            className={
              d.status === "ACCEPTED"
                ? "bg-emerald-100 text-emerald-700 text-xs"
                : d.status === "REVISION_REQUESTED"
                  ? "bg-amber-100 text-amber-700 text-xs"
                  : d.status === "REJECTED"
                    ? "bg-red-100 text-red-700 text-xs"
                    : "bg-slate-100 text-slate-600 text-xs"
            }
          >
            {d.status.replace("_", " ")}
          </Badge>
        </div>
      ))}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

interface DeliverableUploaderProps {
  offer: OfferRecord;
}

export function DeliverableUploader({ offer }: DeliverableUploaderProps) {
  const router = useRouter();
  const [submitDeliverable, { isLoading }] = useSubmitDeliverableMutation();
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const deadlineDays = daysRemaining(offer.deliveryDeadline);
  const isUrgent = deadlineDays !== null && deadlineDays <= 3;
  const isRevision = offer.status === "REVISION_REQUESTED";

  const form = useForm<SubmitForm>({
    resolver: zodResolver(submitSchema),
    defaultValues: { contentLink: "", proofOfDelivery: "", notes: "" },
  });

  async function onSubmit(data: SubmitForm) {
    setServerError(null);
    try {
      await submitDeliverable({
        offerId: offer.id,
        body: {
          contentLink: data.contentLink,
          proofOfDelivery: data.proofOfDelivery || undefined,
          notes: data.notes || undefined,
        },
      }).unwrap();
      setSubmitted(true);
    } catch (e: unknown) {
      const err = e as { data?: { message?: string } };
      setServerError(err?.data?.message ?? "Failed to submit. Please try again.");
    }
  }

  if (submitted) {
    return (
      <Card className="flex flex-col items-center gap-4 border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-900/30 dark:bg-emerald-900/10">
        <CheckCircle2 className="h-10 w-10 text-emerald-500" />
        <div>
          <p className="text-base font-bold text-emerald-800 dark:text-emerald-400">
            Deliverable submitted!
          </p>
          <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-500">
            The brand has 14 days to review. Funds are auto-released if no action is taken.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push(`/offers/${offer.id}`)}
        >
          Back to offer
        </Button>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {isRevision ? "Submit Revised Deliverable" : "Submit Your Deliverable"}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {offer.description}
        </p>
      </div>

      {/* Deadline warning */}
      {offer.deliveryDeadline && (
        <div className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
          isUrgent
            ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-400"
            : "border-slate-200 bg-slate-50 text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400"
        }`}>
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            Delivery deadline: {formatDate(offer.deliveryDeadline)} ({deadlineCountdown(offer.deliveryDeadline)})
          </span>
        </div>
      )}

      {/* Revision round indicator */}
      {isRevision && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-900/30 dark:bg-amber-900/10">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
          <span className="text-sm text-amber-700 dark:text-amber-400">
            Revision {offer.revisionRound} of 5 — address the brand&apos;s feedback before resubmitting.
          </span>
        </div>
      )}

      {/* Deliverable scope */}
      {offer.deliverableScope && (
        <Card className="border border-slate-200/70 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex items-start gap-2">
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Brand expects</p>
              <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-300">{offer.deliverableScope}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Previous submissions */}
      <PreviousSubmissions offerId={offer.id} />

      {/* Form */}
      <Card className="border border-slate-200/70 bg-white/90 p-5 dark:border-white/10 dark:bg-white/[0.04]">
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {/* Content link */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Content link <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <LinkIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="url"
                placeholder="https://drive.google.com/… or YouTube link…"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 focus:border-slate-400 focus:outline-none dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
                {...form.register("contentLink")}
              />
            </div>
            {form.formState.errors.contentLink && (
              <p className="text-xs text-red-600">{form.formState.errors.contentLink.message}</p>
            )}
            <p className="text-xs text-slate-400">
              Link to your final content (Google Drive, Dropbox, YouTube, etc.)
            </p>
          </div>

          {/* Proof of delivery */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Proof of delivery
              <span className="ml-1 text-xs font-normal text-slate-400">(optional)</span>
            </label>
            <div className="relative">
              <Upload className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="url"
                placeholder="Screenshot URL, analytics export, live post link…"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 focus:border-slate-400 focus:outline-none dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
                {...form.register("proofOfDelivery")}
              />
            </div>
            {form.formState.errors.proofOfDelivery && (
              <p className="text-xs text-red-600">{form.formState.errors.proofOfDelivery.message}</p>
            )}
          </div>

          {/* Notes */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Notes to brand
              <span className="ml-1 text-xs font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              rows={4}
              placeholder="Any context, usage notes, or details the brand should know…"
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-400 focus:outline-none dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
              {...form.register("notes")}
            />
            <div className="flex justify-between">
              {form.formState.errors.notes && (
                <p className="text-xs text-red-600">{form.formState.errors.notes.message}</p>
              )}
              <span className="ml-auto text-xs text-slate-400">
                {form.watch("notes")?.length ?? 0}/2000
              </span>
            </div>
          </div>

          {serverError && (
            <div className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-900/30 dark:bg-red-900/10">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {serverError}
            </div>
          )}

          <Button type="submit" className="h-10" disabled={isLoading}>
            {isLoading ? (
              "Submitting…"
            ) : (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                {isRevision ? "Submit Revision" : "Submit Deliverable"}
              </>
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
}
