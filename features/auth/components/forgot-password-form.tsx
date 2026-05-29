"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  ArrowLeft,
  LoaderCircle,
  Mail,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  AuthInput,
  Field,
  FormNotice,
} from "@/features/auth/components/auth-form-primitives";
import {
  type ForgotPasswordFormValues,
  forgotPasswordSchema,
} from "@/features/auth/schemas";
import { serverRequestForgotPasswordLink } from "@/features/auth/actions";

export function ForgotPasswordForm() {
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema as never),
    defaultValues: {
      email: "",
    },
  });

  const isBusy = form.formState.isSubmitting;

  async function onSubmit(values: ForgotPasswordFormValues) {
    setSubmissionError(null);
    setSuccessMessage(null);
    setStatusMessage("Sending forgot password request...");

    const result = await serverRequestForgotPasswordLink(values.email);

    if (result.success) {
      setSuccessMessage(result.message);
      setStatusMessage("Forgot-password instructions sent successfully.");
      form.reset();
    } else {
      setSubmissionError(result.message);
      setStatusMessage("Failed to send forgot password link. Try again.");
    }
  }

  if (successMessage) {
    return (
      <div className="flex flex-col gap-6 text-center py-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-6" />
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            Check your email
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            {successMessage}
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <Button
            asChild
            size="lg"
            className="w-full rounded-[1rem] bg-primary text-base font-semibold text-white shadow-[0_8px_20px_rgba(133,92,255,0.25)] hover:bg-primary/90 transition-all"
          >
            <Link href="/login">Back to Sign In</Link>
          </Button>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-xs font-semibold text-slate-500 hover:text-primary dark:text-slate-400 dark:hover:text-primary transition-colors py-2"
          >
            Resend or try another email
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="sr-only" aria-live="polite">
        {statusMessage}
      </p>

      <div className="space-y-1">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
          Forgot password
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Enter your email to receive a secure magic link.
        </p>
      </div>

      {submissionError ? (
        <FormNotice
          tone="error"
          title="Reset Request Failed"
          description={submissionError}
        />
      ) : null}

      <form
        className="flex flex-col gap-5"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <Field
          label="Email address"
          error={form.formState.errors.email?.message}
        >
          <div className="relative group">
            <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" />
            <AuthInput
              {...form.register("email")}
              autoComplete="email"
              autoFocus
              className="pl-11 bg-white/70 dark:bg-slate-950/40 border-slate-200/60 dark:border-white/5 focus:border-primary/50 focus:ring-primary/10"
              disabled={isBusy}
              placeholder="you@company.com"
              error={Boolean(form.formState.errors.email)}
            />
          </div>
        </Field>

        <Button
          type="submit"
          size="lg"
          className="mt-2 h-12 w-full rounded-[1rem] bg-primary text-base font-semibold text-white shadow-[0_8px_20px_rgba(133,92,255,0.25)] hover:bg-primary/90 hover:shadow-[0_8px_25px_rgba(133,92,255,0.35)] hover:-translate-y-[1px] transition-all duration-300 dark:shadow-[0_8px_20px_rgba(133,92,255,0.15)] disabled:opacity-70 disabled:hover:bg-primary disabled:hover:translate-y-0"
          disabled={isBusy}
        >
          {isBusy ? (
            <>
              <LoaderCircle className="mr-2 size-5 animate-spin" />
              Sending Link...
            </>
          ) : (
            <>
              Send Magic Link
              <ArrowRight className="ml-2 size-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-2 flex items-center justify-center">
        <Link
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
          href="/login"
        >
          <ArrowLeft className="size-4" />
          Back to login
        </Link>
      </div>
    </div>
  );
}
