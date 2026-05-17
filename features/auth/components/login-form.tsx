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
    <div className="space-y-4">
      <p className="sr-only" aria-live="polite">
        {statusMessage}
      </p>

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
          title="Sign-in blocked"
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
                autoFocus={!initialEmail}
                className="pl-8 h-10 rounded-lg border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a1220] shadow-sm focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all text-xs font-medium"
                disabled={isBusy}
                placeholder="you@company.com"
                error={Boolean(form.formState.errors.email)}
              />
            </div>
          </Field>

          <Field
            label="Password"
            error={form.formState.errors.password?.message}
          >
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
              <AuthInput
                {...form.register("password")}
                autoComplete="current-password"
                className="pl-8 pr-10 h-10 rounded-lg border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a1220] shadow-sm focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all text-xs font-medium"
                disabled={isBusy}
                placeholder="Enter your password"
                type={showPassword ? "text" : "password"}
                error={Boolean(form.formState.errors.password)}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? (
                  <EyeOff className="size-3.5" />
                ) : (
                  <Eye className="size-3.5" />
                )}
              </button>
            </div>
            <div className="flex justify-end pt-1">
              <Link href="/forgot-password" className="text-[0.7rem] text-[#0a66c2] hover:underline font-bold dark:text-cyan-400">
                Forgot password?
              </Link>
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
              Opening workspace...
            </>
          ) : (
            <>
              Continue to Tierloom
              <ArrowRight className="ml-1.5 size-3.5" />
            </>
          )}
        </Button>
      </form>

      <div className="pt-3 border-t border-slate-100 dark:border-white/10 text-center space-y-1">
        <p className="text-xs leading-6 text-slate-600 dark:text-slate-400 font-medium">
          New to Tierloom?{" "}
          <Link className="font-bold text-[#0a66c2] dark:text-cyan-400 hover:underline" href="/register">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
