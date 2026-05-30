"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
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
import { serverConfirmForgotPassword } from "@/features/auth/actions";
import {
  type ForgotPasswordConfirmFormValues,
  forgotPasswordConfirmSchema,
} from "@/features/auth/schemas";

type ForgotPasswordConfirmFormProps = {
  token?: string;
};

export function ForgotPasswordConfirmForm({
  token,
}: ForgotPasswordConfirmFormProps) {
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<ForgotPasswordConfirmFormValues>({
    resolver: zodResolver(forgotPasswordConfirmSchema as never),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const isBusy = form.formState.isSubmitting;

  async function onSubmit(values: ForgotPasswordConfirmFormValues) {
    if (!token) return;

    setSubmissionError(null);
    setSuccessMessage(null);
    setStatusMessage("Updating your password...");
    form.clearErrors();

    const result = await serverConfirmForgotPassword(token, values.password);

    if (result.success) {
      setSuccessMessage(result.message);
      setStatusMessage("Password updated successfully.");
      form.reset();
    } else {
      setSubmissionError(result.fieldErrors?.general || result.message);
      setStatusMessage("Password update failed. Try again.");

      Object.entries(result.fieldErrors ?? {}).forEach(([field, message]) => {
        if (field === "password" || field === "confirmPassword") {
          form.setError(field, {
            type: "server",
            message,
          });
        }
      });
    }
  }

  if (!token) {
    return (
      <div className="flex flex-col gap-6 py-4 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/30 dark:text-rose-300">
          <KeyRound className="size-6" />
        </div>
        <div className="space-y-2">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            Magic link missing
          </h2>
          <p className="mx-auto max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            Request a fresh forgot password link and open the newest email from
            Tierloom.
          </p>
        </div>
        <Button
          asChild
          size="lg"
          className="w-full rounded-[1rem] bg-primary text-base font-semibold text-white shadow-[0_8px_20px_rgba(133,92,255,0.25)] transition-all hover:bg-primary/90"
        >
          <Link href="/forgot-password">Request forgot password link</Link>
        </Button>
      </div>
    );
  }

  if (successMessage) {
    return (
      <div className="flex flex-col gap-6 py-4 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
          <CheckCircle2 className="size-6" />
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            Password updated
          </h2>
          <p className="mx-auto max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {successMessage}
          </p>
        </div>

        <Button
          asChild
          size="lg"
          className="w-full rounded-[1rem] bg-primary text-base font-semibold text-white shadow-[0_8px_20px_rgba(133,92,255,0.25)] transition-all hover:bg-primary/90"
        >
          <Link href="/login">Back to Sign In</Link>
        </Button>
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
          Choose new password
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Create a strong password for your Tierloom account.
        </p>
      </div>

      {submissionError ? (
        <FormNotice
          tone="error"
          title="Forgot Password Failed"
          description={submissionError}
        />
      ) : null}

      <form
        className="flex flex-col gap-5"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <Field
          label="New password"
          error={form.formState.errors.password?.message}
        >
          <div className="group relative">
            <KeyRound className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-primary" />
            <AuthInput
              {...form.register("password")}
              autoComplete="new-password"
              autoFocus
              className="bg-white/70 pl-11 pr-12 focus:border-primary/50 focus:ring-primary/10 dark:border-white/5 dark:bg-slate-950/40"
              disabled={isBusy}
              error={Boolean(form.formState.errors.password)}
              placeholder="Enter your new password"
              type={showPassword ? "text" : "password"}
            />
            <button
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
              disabled={isBusy}
              onClick={() => setShowPassword((current) => !current)}
              type="button"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </Field>

        <Field
          label="Confirm password"
          error={form.formState.errors.confirmPassword?.message}
        >
          <div className="group relative">
            <KeyRound className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-primary" />
            <AuthInput
              {...form.register("confirmPassword")}
              autoComplete="new-password"
              className="bg-white/70 pl-11 focus:border-primary/50 focus:ring-primary/10 dark:border-white/5 dark:bg-slate-950/40"
              disabled={isBusy}
              error={Boolean(form.formState.errors.confirmPassword)}
              placeholder="Confirm your new password"
              type={showPassword ? "text" : "password"}
            />
          </div>
        </Field>

        <Button
          type="submit"
          size="lg"
          className="mt-2 h-12 w-full rounded-[1rem] bg-primary text-base font-semibold text-white shadow-[0_8px_20px_rgba(133,92,255,0.25)] transition-all duration-300 hover:-translate-y-[1px] hover:bg-primary/90 hover:shadow-[0_8px_25px_rgba(133,92,255,0.35)] disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:bg-primary dark:shadow-[0_8px_20px_rgba(133,92,255,0.15)]"
          disabled={isBusy}
        >
          {isBusy ? (
            <>
              <LoaderCircle className="mr-2 size-5 animate-spin" />
              Updating...
            </>
          ) : (
            <>
              Update password
              <ArrowRight className="ml-2 size-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-2 flex items-center justify-center">
        <Link
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
          href="/login"
        >
          <ArrowLeft className="size-4" />
          Back to login
        </Link>
      </div>
    </div>
  );
}
