"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { ApiError, registerUser, signIn } from "@/features/auth/api";
import {
  AuthInput,
  Field,
  FormSection,
  FormNotice,
  OptionCards,
} from "@/features/auth/components/auth-form-primitives";
import { ROLE_OPTIONS } from "@/features/auth/constants";
import {
  type RegisterFormValues,
  registerSchema,
} from "@/features/auth/schemas";
import { setAuthSession } from "@/features/auth/storage";
import { getOnboardingHref } from "@/features/auth/utils";

const roleIcons = {
  CREATOR: Sparkles,
  BRAND: Building2,
  AGENCY: Users,
} as const;

export function RegisterForm() {
  const router = useRouter();
  const [submissionError, setSubmissionError] = useState<string | null>(null);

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
  const selectedRoleOption =
    ROLE_OPTIONS.find((option) => option.value === selectedRole) ?? ROLE_OPTIONS[0];

  async function onSubmit(values: RegisterFormValues) {
    setSubmissionError(null);

    try {
      await registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        username: values.username,
        password: values.password,
        systemRole: values.role,
        acceptTermsAndConditions: true,
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setSubmissionError(error.message);

        Object.entries(error.fieldErrors ?? {}).forEach(([field, message]) => {
          const nextField = field === "systemRole" ? "role" : field;

          if (nextField in values || nextField === "acceptTermsAndConditions") {
            form.setError(nextField as keyof RegisterFormValues, {
              type: "server",
              message,
            });
          }
        });

        return;
      }

      setSubmissionError("We could not create your account right now.");
      return;
    }

    try {
      const session = await signIn({
        email: values.email,
        password: values.password,
        role: values.role,
      });

      setAuthSession(session);

      startTransition(() => {
        router.push(getOnboardingHref(values.role));
      });
    } catch (error) {
      if (error instanceof ApiError) {
        startTransition(() => {
          router.push(
            `/login?email=${encodeURIComponent(values.email)}&role=${encodeURIComponent(values.role)}`,
          );
        });
        return;
      }

      startTransition(() => {
        router.push(
          `/login?email=${encodeURIComponent(values.email)}&role=${encodeURIComponent(values.role)}`,
        );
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
        <FormSection
          title="Role lens"
          description="Pick the operating context now so the backend can create the right user role and route you into the correct profile onboarding."
        >
          <Field
            label="I am joining as"
            hint="This sets the system role used by registration and the onboarding flow that follows."
            error={form.formState.errors.role?.message}
          >
            <OptionCards
              columns="three"
              value={selectedRole}
              onChange={(nextValue) =>
                form.setValue("role", nextValue as RegisterFormValues["role"], {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              options={ROLE_OPTIONS.map((option) => ({
                value: option.value,
                label: option.shortLabel,
                description: option.description,
                icon: roleIcons[option.value],
                accent: option.accent,
              }))}
            />
          </Field>

          <div className="mt-4 rounded-[1.5rem] border border-slate-900/8 bg-slate-950 px-4 py-4 text-white shadow-[0_18px_40px_rgba(15,23,42,0.12)]">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-cyan-200/80">
              Selected path
            </p>
            <p className="font-heading mt-2 text-2xl font-semibold">
              {selectedRoleOption.title}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {selectedRoleOption.description}
            </p>
          </div>
        </FormSection>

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
