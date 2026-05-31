"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, startTransition, useState, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { LoaderCircle, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  AuthInput,
  Field,
  FormNotice,
} from "@/features/auth/components/auth-form-primitives";
import {
  SIGNUP_DISABLED_ROLE_MESSAGE,
  isSignupRoleAllowed,
} from "@/features/auth/constants";
import { serverSignIn } from "@/features/auth/actions";
import {
  type RegisterFormValues,
  registerSchema,
} from "@/features/auth/schemas";
import type { RegisterResult } from "@/features/auth/types";
import { getOnboardingHref } from "@/features/auth/utils";
import { useRegisterMutation } from "@/redux/features/auth/authApi";

export function RegisterForm({
  role = "CREATOR",
  onBack,
}: {
  role?: RegisterFormValues["role"];
  onBack?: () => void;
}) {
  const router = useRouter();
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [pendingVerification, setPendingVerification] = useState<{
    email: string;
    verificationEmailQueued: boolean;
    expiresIn?: number;
  } | null>(null);

  const [register] = useRegisterMutation();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema as never),
    defaultValues: {
      role: role,
      firstName: "",
      lastName: "",
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
      acceptTermsAndConditions: false,
    },
  });

  useEffect(() => {
    form.setValue("role", role);
    if (role === "BRAND") {
      form.setValue("lastName", "Brand");
    } else {
      form.setValue("lastName", "");
    }
  }, [role, form]);

  const selectedRole = useWatch({
    control: form.control,
    name: "role",
  });
  const selectedRoleValue = (selectedRole ?? role) as RegisterFormValues["role"];

  function blockDisabledSignup() {
    form.setError("role", {
      type: "manual",
      message: SIGNUP_DISABLED_ROLE_MESSAGE,
    });
    setSubmissionError(SIGNUP_DISABLED_ROLE_MESSAGE);
  }

  async function onSubmit(values: RegisterFormValues) {
    setSubmissionError(null);

    if (!isSignupRoleAllowed(values.role)) {
      blockDisabledSignup();
      return;
    }

    let registration: RegisterResult;
    try {
      registration = await register({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        username: values.username,
        password: values.password,
        systemRole: values.role,
        acceptTermsAndConditions: true,
      }).unwrap();
    } catch (error) {
      const err = error as { data?: { message?: string; errors?: Record<string, string> } };
      const message = err.data?.message ?? "We could not create your account right now.";

      setSubmissionError(message);

      Object.entries(err.data?.errors ?? {}).forEach(([field, msg]) => {
        const nextField = field === "systemRole" ? "role" : field;
        if (nextField in values || nextField === "acceptTermsAndConditions") {
          form.setError(nextField as keyof RegisterFormValues, {
            type: "server",
            message: msg,
          });
        }
      });

      return;
    }

    if (registration.verificationRequired) {
      setPendingVerification({
        email: values.email.trim().toLowerCase(),
        verificationEmailQueued: registration.verificationEmailQueued !== false,
        expiresIn: registration.expiresIn,
      });
      form.reset({
        ...values,
        password: "",
        confirmPassword: "",
        acceptTermsAndConditions: false,
      });
      return;
    }

    try {
      await serverSignIn(
        {
          email: values.email,
          password: values.password,
        },
        getOnboardingHref(values.role),
      );
    } catch (error) {
      if (error instanceof Error) {
        setSubmissionError(error.message);
        return;
      }

      startTransition(() => {
        router.push(`/login?email=${encodeURIComponent(values.email)}`);
      });
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    if (!isSignupRoleAllowed(selectedRoleValue)) {
      event.preventDefault();
      blockDisabledSignup();
      return;
    }

    void form.handleSubmit(onSubmit)(event);
  }

  if (pendingVerification) {
    const expiresInMinutes = pendingVerification.expiresIn
      ? Math.max(1, Math.round(pendingVerification.expiresIn / 60))
      : null;

    return (
      <div className="flex flex-col gap-6 text-center py-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-6" />
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            {pendingVerification.verificationEmailQueued
              ? "Check your inbox"
              : "Account created"}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            {pendingVerification.verificationEmailQueued ? (
              <>
                We sent a magic link to{" "}
                <span className="font-semibold text-slate-950 dark:text-white">
                  {pendingVerification.email}
                </span>
                . Open it to verify your account and continue.
              </>
            ) : (
              <>
                Your account was created for{" "}
                <span className="font-semibold text-slate-950 dark:text-white">
                  {pendingVerification.email}
                </span>
                , but verification email could not be sent.
              </>
            )}
          </p>
        </div>

        <div className="mt-2">
          <FormNotice
            tone={pendingVerification.verificationEmailQueued ? "success" : "default"}
            title={
              pendingVerification.verificationEmailQueued
                ? "Magic link sent"
                : "How to verify"
            }
            description={
              pendingVerification.verificationEmailQueued
                ? expiresInMinutes
                  ? `The link expires in ${expiresInMinutes} minutes. If it expires, sign in to send a new one.`
                  : "If the link expires, sign in to send a new one."
                : "Sign in with your email and password to receive a new verification link."
            }
          />
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <Button
            asChild
            size="lg"
            className="w-full rounded-[1rem] bg-primary text-base font-semibold text-white shadow-[0_8px_20px_rgba(133,92,255,0.25)] hover:bg-primary/90 transition-all"
          >
            <Link href={`/login?email=${encodeURIComponent(pendingVerification.email)}`}>
              Sign In to Continue
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            Register as a {role === "CREATOR" ? "Creator" : "Brand"}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Enter your details to create your workspace.
          </p>
        </div>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors"
          >
            Change role
          </button>
        )}
      </div>

      {submissionError ? (
        <FormNotice
          tone="error"
          title="Registration failed"
          description={submissionError}
        />
      ) : null}

      <form className="flex flex-col gap-5" onSubmit={handleFormSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          {selectedRoleValue === "BRAND" ? (
            <div className="sm:col-span-2">
              <Field
                label="Company name"
                error={form.formState.errors.firstName?.message}
              >
                <AuthInput
                  {...form.register("firstName")}
                  autoComplete="organization"
                  className="pl-4 h-12 bg-white/70 dark:bg-slate-950/40 border-slate-200/60 dark:border-white/5 focus:border-primary/50 focus:ring-primary/10"
                  placeholder="e.g. Acme Corp"
                  error={Boolean(form.formState.errors.firstName)}
                />
              </Field>
            </div>
          ) : (
            <>
              <Field
                label="First name"
                error={form.formState.errors.firstName?.message}
              >
                <AuthInput
                  {...form.register("firstName")}
                  autoComplete="given-name"
                  className="pl-4 h-12 bg-white/70 dark:bg-slate-950/40 border-slate-200/60 dark:border-white/5 focus:border-primary/50 focus:ring-primary/10"
                  placeholder="e.g. John"
                  error={Boolean(form.formState.errors.firstName)}
                />
              </Field>

              <Field
                label="Last name"
                error={form.formState.errors.lastName?.message}
              >
                <AuthInput
                  {...form.register("lastName")}
                  autoComplete="family-name"
                  className="pl-4 h-12 bg-white/70 dark:bg-slate-950/40 border-slate-200/60 dark:border-white/5 focus:border-primary/50 focus:ring-primary/10"
                  placeholder="e.g. Doe"
                  error={Boolean(form.formState.errors.lastName)}
                />
              </Field>
            </>
          )}

          <Field label="Email" error={form.formState.errors.email?.message}>
            <AuthInput
              {...form.register("email")}
              autoComplete="email"
              className="pl-4 h-12 bg-white/70 dark:bg-slate-950/40 border-slate-200/60 dark:border-white/5 focus:border-primary/50 focus:ring-primary/10"
              placeholder="you@example.com"
              error={Boolean(form.formState.errors.email)}
            />
          </Field>

          <Field
            label="Username"
            error={form.formState.errors.username?.message}
          >
            <AuthInput
              {...form.register("username")}
              autoCapitalize="none"
              autoComplete="username"
              className="pl-4 h-12 bg-white/70 dark:bg-slate-950/40 border-slate-200/60 dark:border-white/5 focus:border-primary/50 focus:ring-primary/10"
              placeholder="e.g. johndoe"
              error={Boolean(form.formState.errors.username)}
            />
          </Field>

          <Field
            label="Password"
            error={form.formState.errors.password?.message}
          >
            <AuthInput
              {...form.register("password")}
              autoComplete="new-password"
              className="pl-4 h-12 bg-white/70 dark:bg-slate-950/40 border-slate-200/60 dark:border-white/5 focus:border-primary/50 focus:ring-primary/10"
              placeholder="••••••••"
              type="password"
              error={Boolean(form.formState.errors.password)}
            />
          </Field>

          <Field
            label="Confirm password"
            error={form.formState.errors.confirmPassword?.message}
          >
            <AuthInput
              {...form.register("confirmPassword")}
              autoComplete="new-password"
              className="pl-4 h-12 bg-white/70 dark:bg-slate-950/40 border-slate-200/60 dark:border-white/5 focus:border-primary/50 focus:ring-primary/10"
              placeholder="••••••••"
              type="password"
              error={Boolean(form.formState.errors.confirmPassword)}
            />
          </Field>
        </div>

        <label className="auth-panel flex items-start gap-3 rounded-[1.3rem] p-3.5 border border-slate-200/40 dark:border-white/5 bg-slate-50/20 dark:bg-transparent">
          <input
            type="checkbox"
            className="mt-1 size-4 rounded border-slate-300 text-primary focus:ring-primary/20 dark:border-white/20 dark:bg-slate-950 dark:text-primary"
            {...form.register("acceptTermsAndConditions")}
          />
          <span className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="block font-semibold text-slate-900 dark:text-slate-200">
              I accept the platform{" "}
              <Link
                href="/terms-and-conditions"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline hover:text-primary/80"
                onClick={(e) => e.stopPropagation()}
              >
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline hover:text-primary/80"
                onClick={(e) => e.stopPropagation()}
              >
                Privacy Policy
              </Link>
              .
            </span>
            <span className="block leading-5">
              This lets us create your account and continue into setup.
            </span>
            {form.formState.errors.acceptTermsAndConditions?.message ? (
              <span className="block font-medium text-rose-600 dark:text-rose-400">
                {form.formState.errors.acceptTermsAndConditions.message}
              </span>
            ) : null}
          </span>
        </label>

        <Button
          type="submit"
          size="lg"
          className="mt-2 h-12 w-full rounded-[1rem] bg-primary text-base font-semibold text-white shadow-[0_8px_20px_rgba(133,92,255,0.25)] hover:bg-primary/90 hover:shadow-[0_8px_25px_rgba(133,92,255,0.35)] hover:-translate-y-[1px] transition-all duration-300 dark:shadow-[0_8px_20px_rgba(133,92,255,0.15)] disabled:opacity-70 disabled:hover:bg-primary disabled:hover:translate-y-0"
          disabled={
            form.formState.isSubmitting || !isSignupRoleAllowed(role)
          }
        >
          {form.formState.isSubmitting ? (
            <>
              <LoaderCircle className="mr-2 size-5 animate-spin" />
              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <div className="mt-2 flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <span>Already have an account?</span>
        <Link className="font-semibold text-primary hover:text-primary/80 transition-colors" href="/login">
          Sign in
        </Link>
      </div>
    </div>
  );
}
