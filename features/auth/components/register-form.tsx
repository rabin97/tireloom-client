"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { type FormEvent, startTransition, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, Landmark, Building2, User, Mail, AtSign, Lock, AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  AuthInput,
  Field,
  FormNotice,
} from "@/features/auth/components/auth-form-primitives";
import {
  SIGNUP_DISABLED_ROLES,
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

const ROLE_OPTIONS = [
  { id: "CREATOR", label: "Creator", icon: Sparkles },
  { id: "BRAND", label: "Brand", icon: Landmark },
  { id: "AGENCY", label: "Agency", icon: Building2 },
] as const;

export function RegisterForm() {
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
      role: "CREATOR",
      firstName: "",
      lastName: "",
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
      acceptTermsAndConditions: false,
    },
  });

  const selectedRoleValue = (useWatch({
    control: form.control,
    name: "role",
  }) ?? "CREATOR") as RegisterFormValues["role"];

  function blockNonCreatorSignup() {
    form.setError("role", {
      type: "manual",
      message: SIGNUP_DISABLED_ROLE_MESSAGE,
    });
    setSubmissionError(SIGNUP_DISABLED_ROLE_MESSAGE);
  }

  function handleRoleSelect(nextValue: RegisterFormValues["role"]) {
    if (!isSignupRoleAllowed(nextValue)) {
      blockNonCreatorSignup();
      return;
    }

    form.clearErrors("role");
    form.setValue("role", nextValue, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  async function onSubmit(values: RegisterFormValues) {
    setSubmissionError(null);

    if (!isSignupRoleAllowed(values.role)) {
      blockNonCreatorSignup();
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
      blockNonCreatorSignup();
      return;
    }

    void form.handleSubmit(onSubmit)(event);
  }

  if (pendingVerification) {
    const expiresInMinutes = pendingVerification.expiresIn
      ? Math.max(1, Math.round(pendingVerification.expiresIn / 60))
      : null;

    return (
      <div className="space-y-3">
        <FormNotice
          tone={pendingVerification.verificationEmailQueued ? "success" : "default"}
          title={
            pendingVerification.verificationEmailQueued
              ? "Magic link sent"
              : "How to get a fresh link"
          }
          description={
            pendingVerification.verificationEmailQueued
              ? expiresInMinutes
                ? `We sent a verification link to ${pendingVerification.email}. The link expires in ${expiresInMinutes} minutes.`
                : `We sent a verification link to ${pendingVerification.email}.`
              : "Sign in with your email and password to receive a fresh verification link."
          }
        />

        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium text-center pt-1">
          Need another link later?{" "}
          <Link
            className="font-bold text-[#0a66c2] dark:text-cyan-400 hover:underline"
            href={`/login?email=${encodeURIComponent(pendingVerification.email)}`}
          >
            Sign in
          </Link>
          {" "}and the server will handle it automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {submissionError ? (
        <FormNotice
          tone="error"
          title="Registration hit a blocker"
          description={submissionError}
        />
      ) : null}

      <form className="space-y-4" onSubmit={handleFormSubmit}>
        {/* Ultra-Minimalist Compact Segmented Role Selector */}
        <div className="space-y-1.5">
          <label className="text-[0.65rem] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            1. Select Account Type
          </label>
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-white/5 relative isolate">
            {ROLE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isSelected = selectedRoleValue === opt.id;
              const isDisabled = SIGNUP_DISABLED_ROLES.includes(opt.id);

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleRoleSelect(opt.id)}
                  className={`relative flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all text-xs font-bold ${
                    isSelected ? "text-white shadow-sm" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  } ${isDisabled ? "opacity-40 cursor-not-allowed" : ""}`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeRolePill"
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#0a66c2] to-cyan-600 -z-10"
                    />
                  )}
                  <Icon className={`size-3.5 ${isSelected ? "text-white" : "text-slate-500 dark:text-slate-400"}`} />
                  <span>{opt.label}</span>
                  {isDisabled && (
                    <span className="flex size-3 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300 ml-0.5">
                      <AlertCircle className="size-2" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {form.formState.errors.role?.message ? (
            <p className="text-[0.65rem] font-bold text-rose-600 dark:text-rose-400 pt-0.5">
              {form.formState.errors.role.message}
            </p>
          ) : null}
        </div>

        {/* Compact Two-Column Input Grid */}
        <div className="space-y-1.5 pt-1">
          <label className="text-[0.65rem] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            2. Account Details
          </label>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Field label="First name" error={form.formState.errors.firstName?.message}>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <AuthInput
                  {...form.register("firstName")}
                  autoComplete="given-name"
                  className="pl-8 h-10 rounded-lg border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a1220] shadow-sm focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all text-xs font-medium"
                  placeholder="Rabin"
                  error={Boolean(form.formState.errors.firstName)}
                />
              </div>
            </Field>

            <Field label="Last name" error={form.formState.errors.lastName?.message}>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <AuthInput
                  {...form.register("lastName")}
                  autoComplete="family-name"
                  className="pl-8 h-10 rounded-lg border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a1220] shadow-sm focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all text-xs font-medium"
                  placeholder="Karmakar"
                  error={Boolean(form.formState.errors.lastName)}
                />
              </div>
            </Field>

            <Field label="Email" error={form.formState.errors.email?.message}>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <AuthInput
                  {...form.register("email")}
                  autoComplete="email"
                  className="pl-8 h-10 rounded-lg border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a1220] shadow-sm focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all text-xs font-medium"
                  placeholder="you@company.com"
                  error={Boolean(form.formState.errors.email)}
                />
              </div>
            </Field>

            <Field label="Username" error={form.formState.errors.username?.message}>
              <div className="relative">
                <AtSign className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <AuthInput
                  {...form.register("username")}
                  autoCapitalize="none"
                  autoComplete="username"
                  className="pl-8 h-10 rounded-lg border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a1220] shadow-sm focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all text-xs font-medium"
                  placeholder="rabin.builds"
                  error={Boolean(form.formState.errors.username)}
                />
              </div>
            </Field>

            <Field label="Password" error={form.formState.errors.password?.message}>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <AuthInput
                  {...form.register("password")}
                  autoComplete="new-password"
                  className="pl-8 h-10 rounded-lg border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a1220] shadow-sm focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all text-xs font-medium"
                  placeholder="StrongPass123!"
                  type="password"
                  error={Boolean(form.formState.errors.password)}
                />
              </div>
            </Field>

            <Field label="Confirm password" error={form.formState.errors.confirmPassword?.message}>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <AuthInput
                  {...form.register("confirmPassword")}
                  autoComplete="new-password"
                  className="pl-8 h-10 rounded-lg border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a1220] shadow-sm focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all text-xs font-medium"
                  placeholder="Repeat password"
                  type="password"
                  error={Boolean(form.formState.errors.confirmPassword)}
                />
              </div>
            </Field>
          </div>
        </div>

        {/* Minimalist Terms Card */}
        <label className="flex items-center gap-2.5 rounded-lg p-2.5 border border-slate-200/60 dark:border-white/5 bg-white/50 dark:bg-white/[0.01] shadow-sm cursor-pointer hover:bg-white dark:hover:bg-white/[0.04] transition-all">
          <input
            type="checkbox"
            className="size-3.5 rounded border-slate-300 text-[#0a66c2] focus:ring-cyan-300"
            {...form.register("acceptTermsAndConditions")}
          />
          <span className="text-[0.7rem] text-slate-600 dark:text-slate-400 font-medium select-none flex items-center gap-1">
            <span className="font-bold text-slate-950 dark:text-white">I accept terms & policies.</span>
            {form.formState.errors.acceptTermsAndConditions?.message ? (
              <span className="font-bold text-rose-600 dark:text-rose-400">
                ({form.formState.errors.acceptTermsAndConditions.message})
              </span>
            ) : null}
          </span>
        </label>

        <Button
          type="submit"
          size="lg"
          className="h-10 w-full rounded-lg bg-gradient-to-r from-[#0a66c2] to-cyan-600 text-xs font-bold text-white shadow-md hover:from-[#004182] hover:to-cyan-700 dark:from-[#0a66c2] dark:to-cyan-500 transition-all hover:shadow-lg hover:scale-[1.01]"
          disabled={
            form.formState.isSubmitting || !isSignupRoleAllowed(selectedRoleValue)
          }
        >
          {form.formState.isSubmitting
            ? "Creating account..."
            : "Create account"}
        </Button>
      </form>

      <div className="pt-3 border-t border-slate-100 dark:border-white/10 text-center space-y-1">
        <p className="text-xs leading-6 text-slate-600 dark:text-slate-400 font-medium">
          Already have an account?{" "}
          <Link className="font-bold text-[#0a66c2] dark:text-cyan-400 hover:underline" href="/login">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
