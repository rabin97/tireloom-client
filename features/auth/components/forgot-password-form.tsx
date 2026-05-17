"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, LoaderCircle, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { serverForgotPassword } from "@/features/auth/actions";
import {
  AuthInput,
  Field,
  FormNotice,
} from "@/features/auth/components/auth-form-primitives";
import { type ForgotPasswordFormValues, forgotPasswordSchema } from "@/features/auth/schemas";

export function ForgotPasswordForm() {
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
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
    setSuccessNotice(null);
    setStatusMessage("Processing password reset request.");

    const result = await serverForgotPassword(values);

    if (result.success) {
      setSuccessNotice(result.message);
      setStatusMessage("Password reset email sent. Check your inbox.");
      form.reset();
    } else {
      setSubmissionError(result.message);
      setStatusMessage("Password reset request failed. Review the message and try again.");
    }
  }

  return (
    <div className="space-y-4">
      <p className="sr-only" aria-live="polite">
        {statusMessage}
      </p>

      {successNotice ? (
        <FormNotice
          tone="success"
          title="Reset link sent"
          description={successNotice}
        />
      ) : null}

      {submissionError ? (
        <FormNotice
          tone="error"
          title="Request blocked"
          description={submissionError}
        />
      ) : null}

      <form className="space-y-3.5" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-3">
          <Field label="Email" error={form.formState.errors.email?.message}>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
              <AuthInput
                {...form.register("email")}
                autoComplete="email"
                autoFocus
                className="pl-8 h-10 rounded-lg border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a1220] shadow-sm focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all text-xs font-medium"
                disabled={isBusy}
                placeholder="you@company.com"
                error={Boolean(form.formState.errors.email)}
              />
            </div>
          </Field>
        </div>

        <Button
          type="submit"
          size="lg"
          className="mt-1 h-10 w-full rounded-lg bg-gradient-to-r from-[#0a66c2] to-cyan-600 text-xs font-bold text-white shadow-md hover:from-[#004182] hover:to-cyan-700 dark:from-[#0a66c2] dark:to-cyan-500 transition-all hover:shadow-lg hover:scale-[1.01]"
          disabled={isBusy}
        >
          {isBusy ? (
            <>
              <LoaderCircle className="size-3.5 animate-spin mr-2" />
              Sending reset link...
            </>
          ) : (
            <>
              Send reset link
              <ArrowRight className="ml-1.5 size-3.5" />
            </>
          )}
        </Button>
      </form>

      <div className="pt-3 border-t border-slate-100 dark:border-white/10 text-center space-y-1">
        <p className="text-xs leading-6 text-slate-600 dark:text-slate-400 font-medium">
          Remember your password?{" "}
          <Link className="font-bold text-[#0a66c2] dark:text-cyan-400 hover:underline" href="/login">
            Sign in here
          </Link>{" "}
          to access your workspace.
        </p>
      </div>
    </div>
  );
}
