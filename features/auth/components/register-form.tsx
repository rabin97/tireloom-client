"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";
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
  type RegisterFormValues,
  registerSchema,
} from "@/features/auth/schemas";
import { setAuthSession } from "@/features/auth/storage";
import { getOnboardingHref } from "@/features/auth/utils";
import { CreateSession } from "@/lib/session";
import { useRegisterMutation, useSignInMutation } from "@/redux/features/auth/authApi";
import { setTokens } from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";

const registerRoleCopy: Record<
  RegisterFormValues["role"],
  {
    railDescription: string;
    summaryDescription: string;
    outcomes: [string, string, string];
  }
> = {
  CREATOR: {
    railDescription: "Creator profile, proof, and commercial setup",
    summaryDescription:
      "We create your account, sign you in, and start creator onboarding with profile, niche, and commercial setup aligned from the first step.",
    outcomes: [
      "creator profile fields open first",
      "proof and positioning start in the right flow",
      "your onboarding path stays creator-specific end to end",
    ],
  },
  BRAND: {
    railDescription: "Company identity, targeting, and workspace setup",
    summaryDescription:
      "We create the base account, sign you in, and route you into brand onboarding so company, targeting, and workspace setup begin in one motion.",
    outcomes: [
      "company and campaign context start together",
      "brand targeting questions open immediately",
      "workspace setup follows brand operations from day one",
    ],
  },
  AGENCY: {
    railDescription: "Services, clients, talent, and workspace setup",
    summaryDescription:
      "We create the account, sign you in, and launch agency onboarding so service visibility, delivery setup, and workspace structure stay aligned.",
    outcomes: [
      "agency-specific onboarding opens immediately",
      "service and relationship setup start in the right lane",
      "workspace context is shaped for client and talent ops",
    ],
  },
};

export function RegisterForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const [register] = useRegisterMutation();
  const [signIn] = useSignInMutation();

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

  async function onSubmit(values: RegisterFormValues) {
    setSubmissionError(null);

    try {
      await register({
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

    try {
      const session = await signIn({
        email: values.email,
        password: values.password,
      }).unwrap();

      dispatch(setTokens({ accessToken: session.accessToken, refreshToken: session.refreshToken }));
      setAuthSession(session);

      await CreateSession({
        user: session.user,
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
      });

      startTransition(() => {
        router.push(getOnboardingHref(values.role));
      });
    } catch {
      startTransition(() => {
        router.push(`/login?email=${encodeURIComponent(values.email)}`);
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
          Account Setup
        </p>
        <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950">
          Create the user layer first, then flow straight into onboarding.
        </h2>
        <p className="max-w-2xl text-sm leading-6 text-slate-600">
          Registration matches the backend contract: base user first, profile
          relation second. We sign you in automatically after account creation so
          the onboarding flow feels continuous.
        </p>
      </div>

      {submissionError ? (
        <FormNotice
          tone="error"
          title="Registration hit a blocker"
          description={submissionError}
        />
      ) : null}

      <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
        <AuthRoleExperiencePanel
          value={selectedRoleValue}
          onChange={(nextValue) =>
            form.setValue("role", nextValue, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          error={form.formState.errors.role?.message}
          disabled={form.formState.isSubmitting}
          sectionEyebrow="Access mode"
          sectionDescription="Choose the operating role this account should start with so the backend can create the right user role and launch the correct onboarding flow."
          fieldLabel="Join Tierloom as"
          fieldHint="This role shapes the onboarding questions, profile contract, and workspace path that follow."
          summaryEyebrow="What happens after signup"
          copyByRole={registerRoleCopy}
        />

        <FormSection
          title="Base identity"
          description="This creates the primary user record before any creator, brand, or agency profile relation is attached."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="First name"
              error={form.formState.errors.firstName?.message}
            >
              <AuthInput
                {...form.register("firstName")}
                autoComplete="given-name"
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
                placeholder="Karmakar"
                error={Boolean(form.formState.errors.lastName)}
              />
            </Field>
          </div>

          <div className="mt-5 space-y-5">
            <Field label="Email" error={form.formState.errors.email?.message}>
              <AuthInput
                {...form.register("email")}
                autoComplete="email"
                placeholder="you@company.com"
                error={Boolean(form.formState.errors.email)}
              />
            </Field>

            <Field
              label="Username"
              hint="Used for public identity and profile URLs."
              error={form.formState.errors.username?.message}
            >
              <AuthInput
                {...form.register("username")}
                autoCapitalize="none"
                autoComplete="username"
                placeholder="rabin.builds"
                error={Boolean(form.formState.errors.username)}
              />
            </Field>
          </div>
        </FormSection>

        <FormSection
          title="Security"
          description="We create the account, sign you in automatically, then move you straight into onboarding."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Password"
              hint="Use uppercase, lowercase, a number, and a special character."
              error={form.formState.errors.password?.message}
            >
              <AuthInput
                {...form.register("password")}
                autoComplete="new-password"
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
                placeholder="Repeat password"
                type="password"
                error={Boolean(form.formState.errors.confirmPassword)}
              />
            </Field>
          </div>

          <label className="auth-panel mt-5 flex items-start gap-3 rounded-[1.5rem] p-4">
            <input
              type="checkbox"
              className="mt-1 size-4 rounded border-slate-300 text-slate-950 focus:ring-cyan-300"
              {...form.register("acceptTermsAndConditions")}
            />
            <span className="space-y-1 text-sm text-slate-600">
              <span className="block font-medium text-slate-950">
                I accept the platform terms and account policies.
              </span>
              <span className="block leading-6">
                Your role selection controls the onboarding experience, but the
                user account is always created first.
              </span>
              {form.formState.errors.acceptTermsAndConditions?.message ? (
                <span className="block font-medium text-rose-600">
                  {form.formState.errors.acceptTermsAndConditions.message}
                </span>
              ) : null}
            </span>
          </label>

          <Button
            type="submit"
            size="lg"
            className="mt-5 h-12 w-full rounded-full bg-slate-950 text-base text-white shadow-[0_18px_40px_rgba(15,23,42,0.16)] hover:bg-slate-800"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting
              ? "Creating account and starting onboarding..."
              : "Create account"}
          </Button>
        </FormSection>
      </form>

      <p className="text-sm text-slate-600">
        Already have an account?{" "}
        <Link className="font-semibold text-slate-950" href="/login">
          Sign in
        </Link>
      </p>
    </div>
  );
}
