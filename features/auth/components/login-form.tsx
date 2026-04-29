"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  Mail,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  AuthInput,
  Field,
  FormNotice,
} from "@/features/auth/components/auth-form-primitives";
import { type LoginFormValues, loginSchema } from "@/features/auth/schemas";
import { hasCompletedOnboarding, resolvePostSignInHref } from "@/features/auth/utils";
import { CreateSession } from "@/lib/session";
import {
  useSignInMutation,
  useLazyGetCurrentUserQuery,
} from "@/redux/features/auth/authApi";
import { setTokens } from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";

export function LoginForm({
  initialEmail = "",
  showResumeNotice = false,
}: {
  initialEmail?: string;
  showResumeNotice?: boolean;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [isRouting, startRouteTransition] = useTransition();

  const [signIn] = useSignInMutation();
  const [fetchCurrentUser] = useLazyGetCurrentUserQuery();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema as never),
    defaultValues: {
      email: initialEmail,
      password: "",
    },
  });

  const isBusy = form.formState.isSubmitting || isRouting;

  useEffect(() => {
    router.prefetch("/register");
    router.prefetch("/pulse");
  }, [router]);

  async function onSubmit(values: LoginFormValues) {
    setSubmissionError(null);
    setStatusMessage("Checking your credentials and loading your account.");

    try {
      const session = await signIn({
        email: values.email,
        password: values.password,
      }).unwrap();

      dispatch(setTokens({ accessToken: session.accessToken, refreshToken: session.refreshToken }));

      const user = await fetchCurrentUser().unwrap();

      await CreateSession({
        user: session.user,
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
        onboardingCompleted: hasCompletedOnboarding(user, user.systemRole),
      });

      const nextHref = resolvePostSignInHref(user);

      router.prefetch(nextHref);
      setStatusMessage("Signed in. Opening your Tierloom workspace.");

      startRouteTransition(() => {
        router.replace(nextHref);
      });
    } catch (error) {
      const err = error as { status?: number; data?: { message?: string; errors?: Record<string, string> } };
      const message = err.data?.message ?? "We could not sign you in right now.";

      setSubmissionError(message);
      setStatusMessage("Sign-in failed. Review the message and try again.");

      Object.entries(err.data?.errors ?? {}).forEach(([field, msg]) => {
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
    <div className="space-y-5">
      <p className="sr-only" aria-live="polite">
        {statusMessage}
      </p>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <div className="flex justify-between ">

          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/85 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-600 shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
            <ShieldCheck className="size-3.5 text-cyan-600" />
            Backend-routed access
          </div>
           <Link
          className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200/80 bg-white/85 px-4 py-2 text-sm font-semibold text-slate-950 shadow-[0_12px_24px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5 hover:bg-white"
          href="/register"
        >
          New account
          <ArrowRight className="size-4" />
        </Link>
          </div>
          <div className="space-y-2">
            <h2 className="font-heading text-3xl font-semibold tracking-[-0.05em] text-slate-950 sm:text-[2.2rem] w-90">
              Continue where your account left off.
            </h2>
            <p className="max-w-2xl text-sm leading-6 text-slate-600">
              Enter your email and password once. After sign-in, Tierloom checks
              the account on the backend, resolves the right creator, brand, or
              agency context, and routes you into the correct next screen.
            </p>
          </div>
        </div>


      </div>

      {showResumeNotice ? (
        <FormNotice
          tone="success"
          title="Your account is ready"
          description="Finish signing in and we will take you directly back into the right onboarding flow."
        />
      ) : null}

      {submissionError ? (
        <FormNotice
          tone="error"
          title="Sign-in blocked"
          description={submissionError}
        />
      ) : null}

      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <section className="auth-panel rounded-[1.85rem] p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500">
                Credentials
              </p>
              <p className="max-w-2xl text-sm leading-6 text-slate-600">
                Once your credentials are confirmed, we resolve your account
                role from the backend and route you into onboarding or Pulse
                automatically.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200/80 bg-white/80 px-3 py-2 text-xs font-medium text-slate-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]">
              <ShieldCheck className="size-3.5 text-cyan-600" />
              fast account handoff
            </div>
          </div>

          <div className="mt-4 space-y-4">
            <Field label="Email" error={form.formState.errors.email?.message}>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <AuthInput
                  {...form.register("email")}
                  autoComplete="email"
                  autoFocus={!initialEmail}
                  className="pl-11"
                  disabled={isBusy}
                  placeholder="you@company.com"
                  error={Boolean(form.formState.errors.email)}
                />
              </div>
            </Field>

            <Field
              label="Password"
              hint="Use the password connected to your Tierloom account."
              error={form.formState.errors.password?.message}
            >
              <div className="relative">
                <AuthInput
                  {...form.register("password")}
                  autoComplete="current-password"
                  className="pr-12"
                  disabled={isBusy}
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  error={Boolean(form.formState.errors.password)}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </Field>
          </div>

          <Button
            type="submit"
            size="lg"
            className="mt-5 h-12 w-full rounded-full bg-slate-950 text-base text-white shadow-[0_18px_40px_rgba(15,23,42,0.16)] hover:bg-slate-800"
            disabled={isBusy}
          >
            {isBusy ? (
              <>
                <LoaderCircle className="size-4 animate-spin" />
                Opening your workspace...
              </>
            ) : (
              <>
                Continue to Tierloom
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full border border-slate-200/80 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-600">
              account role resolved after sign-in
            </span>
            <span className="rounded-full border border-slate-200/80 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-600">
              onboarding resumes automatically
            </span>
            <span className="rounded-full border border-slate-200/80 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-600">
              finished accounts open Pulse directly
            </span>
          </div>
        </section>
      </form>

      <p className="text-sm leading-6 text-slate-600">
        New to Tierloom?{" "}
        <Link className="font-semibold text-slate-950" href="/register">
          Create an account
        </Link>
        {" "}and we will bring you back here only if the next step needs it.
      </p>
    </div>
  );
}
