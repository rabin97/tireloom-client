"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, startTransition, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  AuthInput,
  Field,
  FormSection,
  FormNotice,
} from "@/features/auth/components/auth-form-primitives";
import { AuthRoleExperiencePanel } from "@/features/auth/components/auth-role-experience-panel";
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

const registerRoleCopy: Record<
  RegisterFormValues["role"],
  {
    railDescription: string;
  }
> = {
  CREATOR: {
    railDescription: "Profile, proof, and creator-ready setup",
  },
  BRAND: {
    railDescription: "Team identity, targeting, and campaign setup",
  },
  AGENCY: {
    railDescription: "Services, clients, talent, and delivery flow",
  },
};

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

  const selectedRole = useWatch({
    control: form.control,
    name: "role",
  });
  const selectedRoleValue = (selectedRole ?? "CREATOR") as RegisterFormValues["role"];

  function blockDisabledSignup() {
    form.setError("role", {
      type: "manual",
      message: SIGNUP_DISABLED_ROLE_MESSAGE,
    });
    setSubmissionError(SIGNUP_DISABLED_ROLE_MESSAGE);
  }

  function handleRoleSelect(nextValue: RegisterFormValues["role"]) {
    if (!isSignupRoleAllowed(nextValue)) {
      blockDisabledSignup();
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
      <div className="space-y-4">
        <div className="space-y-1.5">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
            Verify email
          </p>
          <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
            {pendingVerification.verificationEmailQueued
              ? "Check your inbox."
              : "Account created. Verify next."}
          </h2>
          <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            {pendingVerification.verificationEmailQueued ? (
              <>
                We sent a magic link to{" "}
                <span className="font-semibold text-slate-950 dark:text-white">
                  {pendingVerification.email}
                </span>
                . Open it to verify your account and continue onboarding.
              </>
            ) : (
              <>
                Your account was created for{" "}
                <span className="font-semibold text-slate-950 dark:text-white">
                  {pendingVerification.email}
                </span>
                , but the verification email could not be queued right away.
              </>
            )}
          </p>
        </div>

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
                ? `The link expires in ${expiresInMinutes} minutes. If it expires, sign in with this email and password and the server will send a fresh link automatically.`
                : "If the link expires, sign in with this email and password and the server will send a fresh link automatically."
              : "Sign in with this email and password. The server will automatically send a new verification link if the account is still unverified."
          }
        />

        <p className="text-sm text-slate-600 dark:text-slate-400">
          Need another link later?{" "}
          <Link
            className="font-semibold text-slate-950 dark:text-white"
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
    <div className="space-y-3">
      <div className="space-y-1.5">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
          Account Setup
        </p>
        <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
          Create your account and keep moving.
        </h2>
        <p className="max-w-2xl text-sm leading-5 text-slate-600 dark:text-slate-300">
          Choose your role, add your details, and we will move you straight into
          the setup flow that fits your workspace.
        </p>
      </div>

      {submissionError ? (
        <FormNotice
          tone="error"
          title="Registration failed"
          description={submissionError}
        />
      ) : null}

      <form className="space-y-3" onSubmit={handleFormSubmit}>
        <AuthRoleExperiencePanel
          value={selectedRoleValue}
          onChange={handleRoleSelect}
          error={form.formState.errors.role?.message}
          disabled={form.formState.isSubmitting}
          disabledRoles={SIGNUP_DISABLED_ROLES}
          disabledRoleMessage={SIGNUP_DISABLED_ROLE_MESSAGE}
          sectionEyebrow="Role"
          sectionDescription="Pick your workspace lane."
          fieldLabel="Join Tierloom as"
          copyByRole={registerRoleCopy}
        />

        <FormSection
          title="Account details"
          description="Add the basics for the account you want to start with."
          className="p-4 sm:p-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="First name"
              error={form.formState.errors.firstName?.message}
            >
              <AuthInput
                {...form.register("firstName")}
                autoComplete="given-name"
                className="h-11"
                placeholder="Rabin"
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
                className="h-11"
                placeholder="Karmakar"
                error={Boolean(form.formState.errors.lastName)}
              />
            </Field>

            <Field label="Email" error={form.formState.errors.email?.message}>
              <AuthInput
                {...form.register("email")}
                autoComplete="email"
                className="h-11"
                placeholder="you@company.com"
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
                className="h-11"
                placeholder="rabin.builds"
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
                className="h-11"
                placeholder="StrongPass123!"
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
                className="h-11"
                placeholder="Repeat password"
                type="password"
                error={Boolean(form.formState.errors.confirmPassword)}
              />
            </Field>
          </div>

          <label className="auth-panel mt-4 flex items-start gap-3 rounded-[1.3rem] p-3.5">
            <input
              type="checkbox"
              className="mt-1 size-4 rounded border-slate-300 text-slate-950 focus:ring-cyan-300 dark:border-white/20 dark:bg-slate-950 dark:text-cyan-300"
              {...form.register("acceptTermsAndConditions")}
            />
            <span className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
              <span className="block font-medium text-slate-950 dark:text-slate-100">
                I accept the platform{" "}
                <Link
                  href="/terms-and-conditions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-600 underline underline-offset-2 hover:text-cyan-700 dark:text-cyan-300 dark:hover:text-cyan-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  Terms &amp; Conditions
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-600 underline underline-offset-2 hover:text-cyan-700 dark:text-cyan-300 dark:hover:text-cyan-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  Privacy Policy
                </Link>
                .
              </span>
              <span className="block leading-6">
                This lets us create your account and continue into setup.
              </span>
              {form.formState.errors.acceptTermsAndConditions?.message ? (
                <span className="block font-medium text-rose-600 dark:text-rose-400">
                  {form.formState.errors.acceptTermsAndConditions.message}
                </span>
              ) : null}
            </span>
          </label>
        </FormSection>

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full rounded-full bg-slate-950 text-base text-white shadow-[0_18px_40px_rgba(15,23,42,0.16)] hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:shadow-[0_18px_44px_rgba(0,0,0,0.34)] dark:hover:bg-slate-200"
          disabled={
            form.formState.isSubmitting || !isSignupRoleAllowed(selectedRoleValue)
          }
        >
          {form.formState.isSubmitting
            ? "Creating account and sending magic link..."
            : "Create account"}
        </Button>
      </form>

      <p className="text-sm text-slate-600 dark:text-slate-400">
        Already have an account?{" "}
        <Link className="font-semibold text-slate-950 dark:text-white" href="/login">
          Sign in
        </Link>
      </p>
    </div>
  );
}
