"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, ArrowRight, CheckCircle2, RefreshCw, User } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  useCounterOfferMutation,
  useAcceptOfferMutation,
} from "@/redux/features/offers/offerApi";
import type { DiscussionRecord, OfferRecord } from "@/redux/features/offers/offerTypes";
import { formatCurrency, formatDate, getMyRole, canAccept, canCounter } from "../data";

// ── Counter form schema ────────────────────────────────────────────────────────

const counterSchema = z.object({
  amountOffer: z.preprocess(
    (v) => Number(v),
    z.number().positive("Amount must be positive"),
  ),
  message: z.string().max(1000).optional(),
});
type CounterForm = z.infer<typeof counterSchema>;
type CounterFormInput = z.input<typeof counterSchema>;

// ── Discussion entry ──────────────────────────────────────────────────────────

function DiscussionEntry({
  entry,
  myId,
  currency,
}: {
  entry: DiscussionRecord;
  myId: string;
  currency: string;
}) {
  const isMine = entry.authorId === myId;
  const isSystem = entry.action === "SYSTEM_NOTE";

  if (isSystem) {
    return (
      <div className="flex justify-center py-2">
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500 dark:bg-white/[0.06] dark:text-slate-400">
          {entry.message}
        </span>
      </div>
    );
  }

  const actionLabel =
    entry.action === "INITIAL_OFFER"
      ? "Initial offer"
      : entry.action === "COUNTER"
        ? `Round ${entry.round} counter`
        : entry.action === "ACCEPT"
          ? "Accepted"
          : entry.action === "WITHDRAW"
            ? "Withdrew"
            : entry.action;

  const actionColor =
    entry.action === "ACCEPT"
      ? "bg-emerald-100 text-emerald-700"
      : entry.action === "WITHDRAW"
        ? "bg-red-100 text-red-700"
        : entry.action === "COUNTER"
          ? "bg-amber-100 text-amber-700"
          : "bg-blue-100 text-blue-700";

  return (
    <div className={`flex gap-3 ${isMine ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
        {entry.author?.name?.[0]?.toUpperCase() ?? <User className="h-4 w-4" />}
      </div>

      {/* Bubble */}
      <div className={`flex max-w-[72%] flex-col gap-1.5 ${isMine ? "items-end" : "items-start"}`}>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            {isMine ? "You" : (entry.author?.name ?? entry.authorRole)}
          </span>
          <Badge className={`text-[10px] font-medium ${actionColor}`}>
            {actionLabel}
          </Badge>
        </div>

        {(entry.amountOffer != null || entry.message) && (
          <div className={`rounded-2xl px-4 py-3 ${isMine
            ? "rounded-tr-[1px] bg-slate-900 text-white dark:bg-white dark:text-slate-900"
            : "rounded-tl-[1px] bg-slate-100 text-slate-900 dark:bg-white/[0.06] dark:text-white"
          }`}>
            {entry.amountOffer != null && (
              <p className="mb-1 text-base font-bold">
                {formatCurrency(entry.amountOffer, currency)}
              </p>
            )}
            {entry.message && (
              <p className="text-sm leading-relaxed">{entry.message}</p>
            )}
          </div>
        )}

        <span className="text-[10px] text-slate-400">
          {new Date(entry.createdAt).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

interface NegotiationThreadProps {
  offer: OfferRecord;
  myId: string;
}

export function NegotiationThread({ offer, myId }: NegotiationThreadProps) {
  const myRole = getMyRole(offer, myId);
  const discussions = offer.discussions ?? [];
  const isStalemate = offer.status === "ARCHIVED_STALEMATE";
  const canAct = !isStalemate && (offer.status === "SENT" || offer.status === "NEGOTIATING");
  const roundsLeft = 5 - offer.negotiationRound;
  const hasActions = myRole ? (canAccept(offer, myRole) || canCounter(offer, myRole)) : false;
  const [showCounterForm, setShowCounterForm] = useState(false);

  const [counterOffer, { isLoading: countering }] = useCounterOfferMutation();
  const [acceptOffer, { isLoading: accepting }] = useAcceptOfferMutation();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<CounterFormInput, unknown, CounterForm>({
    resolver: zodResolver(counterSchema),
    defaultValues: {
      amountOffer: offer.finalAmount ?? offer.initialAmount,
      message: "",
    },
  });

  async function onCounter(data: CounterForm) {
    setError(null);
    try {
      await counterOffer({
        offerId: offer.id,
        body: { amountOffer: data.amountOffer, message: data.message },
      }).unwrap();
      setShowCounterForm(false);
      form.reset();
    } catch (e: unknown) {
      const err = e as { data?: { message?: string } };
      setError(err?.data?.message ?? "Something went wrong. Please try again.");
    }
  }

  async function onAccept() {
    setError(null);
    try {
      await acceptOffer(offer.id).unwrap();
    } catch (e: unknown) {
      const err = e as { data?: { message?: string } };
      setError(err?.data?.message ?? "Something went wrong. Please try again.");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* ── Round indicator ──────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Negotiation Thread
        </h3>
        {!isStalemate && offer.negotiationRound > 0 && (
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className={`h-2 w-2 rounded-full ${
                  i <= offer.negotiationRound
                    ? "bg-amber-500"
                    : "bg-slate-200 dark:bg-white/10"
                }`}
              />
            ))}
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {offer.negotiationRound}/5
            </span>
          </div>
        )}
      </div>

      {/* ── Stalemate banner ─────────────────────────────────────────────── */}
      {isStalemate && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/40 dark:bg-amber-900/10">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-400">
              Negotiation stalemate — 5 rounds reached
            </p>
            <p className="mt-0.5 text-xs text-amber-700 dark:text-amber-500">
              This offer is now archived. The discussion log is preserved for reference.
              {myRole === "BRAND" && " Create a new offer to restart negotiations."}
            </p>
          </div>
        </div>
      )}

      {/* ── Discussion log ───────────────────────────────────────────────── */}
      <Card className="flex flex-col gap-3 border border-slate-200/70 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
        {discussions.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">No discussion yet.</p>
        ) : (
          discussions.map((entry) => (
            <DiscussionEntry
              key={entry.id}
              entry={entry}
              myId={myId}
              currency={offer.currency}
            />
          ))
        )}
      </Card>

      {/* ── Actions ──────────────────────────────────────────────────────── */}
      {canAct && myRole && !isStalemate && hasActions && (
        <div className="flex flex-col gap-3">
          {/* Warning on last round */}
          {roundsLeft === 1 && (
            <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:border-amber-900/30 dark:bg-amber-900/10 dark:text-amber-400">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              This is the final round. A counter offer here will trigger stalemate if rejected.
            </div>
          )}

          {error && (
            <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
          )}

          {!showCounterForm ? (
            <div className="flex flex-wrap gap-2">
              {canAccept(offer, myRole) && (
                <Button
                  size="sm"
                  className="h-8 bg-emerald-600 text-xs hover:bg-emerald-700"
                  onClick={onAccept}
                  disabled={accepting}
                >
                  <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                  {accepting ? "Accepting…" : "Accept Terms"}
                </Button>
              )}
              {canCounter(offer, myRole) && roundsLeft > 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs"
                  onClick={() => setShowCounterForm(true)}
                >
                  <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                  Counter
                </Button>
              )}
            </div>
          ) : (
            <Card className="border border-slate-200/70 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <form onSubmit={form.handleSubmit(onCounter)} className="flex flex-col gap-3">
                <p className="text-sm font-semibold text-slate-800 dark:text-white">
                  Send Counter Offer
                </p>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Your amount ({offer.currency})
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">₹</span>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-7 pr-3 text-sm text-slate-900 focus:border-slate-400 focus:outline-none dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
                      {...form.register("amountOffer")}
                    />
                  </div>
                  {form.formState.errors.amountOffer && (
                    <p className="text-xs text-red-600">{form.formState.errors.amountOffer.message}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Message (optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Add context or reason for the counter…"
                    className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-400 focus:outline-none dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
                    {...form.register("message")}
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    type="submit"
                    size="sm"
                    className="h-8 text-xs"
                    disabled={countering}
                  >
                    <ArrowRight className="mr-1.5 h-3.5 w-3.5" />
                    {countering ? "Sending…" : "Send Counter"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-8 text-xs"
                    onClick={() => setShowCounterForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      )}

      {/* Waiting for response label */}
      {canAct && myRole && !isStalemate && !hasActions && (
        <p className="text-center text-xs text-slate-500 italic mt-2">
          Waiting for the {myRole === "BRAND" ? "creator" : "brand"} to respond to the latest terms...
        </p>
      )}

      {/* Read-only label */}
      {isStalemate && (
        <p className="text-center text-xs text-slate-400">
          Thread is archived — read-only
        </p>
      )}
    </div>
  );
}
