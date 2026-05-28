"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  Mail,
  Lock,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { serverSignIn } from "@/features/auth/actions";
import {
  AuthInput,
  Field,
  FormNotice,
} from "@/features/auth/components/auth-form-primitives";
import { type LoginFormValues, loginSchema } from "@/features/auth/schemas";

export function LoginForm({
  initialEmail = "",
  showResumeNotice = false,
  redirectTo,                        
}: {
  initialEmail?: string;
  showResumeNotice?: boolean;
  redirectTo?: string;
}) {
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [verificationNotice, setVerificationNotice] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema as never),
    defaultValues: {
      email: initialEmail,
      password: "",
    },
  });

  const isBusy = form.formState.isSubmitting;

  async function onSubmit(values: LoginFormValues) {
    setSubmissionError(null);
    setVerificationNotice(null);
    setStatusMessage("Checking your credentials and loading your account.");

    const result = await serverSignIn(values, redirectTo);

    if (!result.success) {
      if (result.verificationEmailSent) {
        setVerificationNotice(result.message);
        setStatusMessage("Verification email sent. Check your inbox.");
      } else {
        setSubmissionError(result.message);
        setStatusMessage("Sign-in failed. Review the message and try again.");
      }

      Object.entries(result.fieldErrors ?? {}).forEach(([field, msg]) => {
        if (field in values) {
          form.setError(field as keyof LoginFormValues, {
            type: "server",
            message: msg,
          });
        }
      });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="sr-only" aria-live="polite">
        {statusMessage}
      </p>

      <div className="space-y-1">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
          Sign in to your account
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Enter your credentials to access your workspace.
        </p>
      </div>

      {showResumeNotice ? (
        <FormNotice
          tone="success"
          title="Your account is ready"
          description="Finish signing in and we will take you back to your workspace."
        />
      ) : null}

      {verificationNotice ? (
        <FormNotice
          tone="success"
          title="Verification link sent"
          description={verificationNotice}
        />
      ) : null}

      {submissionError ? (
        <FormNotice
          tone="error"
          title="Sign-in Failed"
          description={submissionError}
        />
      ) : null}

      <form className="flex flex-col gap-5" onSubmit={form.handleSubmit(onSubmit)}>
        <Field label="Email address" error={form.formState.errors.email?.message}>
          <div className="relative group">
            <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" />
            <AuthInput
              {...form.register("email")}
              autoComplete="email"
              autoFocus={!initialEmail}
              className="pl-11 bg-white/70 dark:bg-slate-950/40 border-slate-200/60 dark:border-white/5 focus:border-primary/50 focus:ring-primary/10"
              disabled={isBusy}
              placeholder="you@company.com"
              error={Boolean(form.formState.errors.email)}
            />
          </div>
        </Field>

        <Field label="Password" error={form.formState.errors.password?.message}>
          <div className="relative group">
            <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" />
            <AuthInput
              {...form.register("password")}
              autoComplete="current-password"
              className="pl-11 pr-12 bg-white/70 dark:bg-slate-950/40 border-slate-200/60 dark:border-white/5 focus:border-primary/50 focus:ring-primary/10"
              disabled={isBusy}
              placeholder="Enter your password"
              type={showPassword ? "text" : "password"}
              error={Boolean(form.formState.errors.password)}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
              onClick={() => setShowPassword((current) => !current)}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <div className="mt-1.5 flex justify-end">
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-slate-500 hover:text-primary transition-colors dark:text-slate-400 dark:hover:text-primary"
            >
              Forgot password?
            </Link>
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
              Signing in...
            </>
          ) : (
            <>
              Sign in to Tierloom
              <ArrowRight className="ml-2 size-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-2 flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <span>Don&apos;t have an account?</span>
        <Link
          className="font-semibold text-primary hover:text-primary/80 transition-colors"
          href="/register"
        >
          Create one now
        </Link>
      </div>
    </div>
  );
}
