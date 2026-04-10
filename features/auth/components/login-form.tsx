"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { ApiError, fetchCurrentUser, signIn } from "@/features/auth/api";
import {
  AuthInput,
  Field,
  FormSection,
  FormNotice,
  OptionCards,
} from "@/features/auth/components/auth-form-primitives";
import { ROLE_OPTIONS } from "@/features/auth/constants";
import { type LoginFormValues, loginSchema } from "@/features/auth/schemas";
import { setAuthSession } from "@/features/auth/storage";
import { resolvePostSignInHref } from "@/features/auth/utils";

const roleIcons = {
  CREATOR: Sparkles,
  BRAND: Building2,
  AGENCY: Users,
} as const;

export function LoginForm({
  initialEmail = "",
  initialRole = "CREATOR",
  showResumeNotice = false,
}: {
  initialEmail?: string;
  initialRole?: LoginFormValues["role"];
  showResumeNotice?: boolean;
}) {
  const router = useRouter();
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema as never),
    defaultValues: {
      role: initialRole,
      email: initialEmail,
      password: "",
    },
  });

  const selectedRole = useWatch({
    control: form.control,
    name: "role",
  });
  const selectedRoleOption =
    ROLE_OPTIONS.find((option) => option.value === selectedRole) ?? ROLE_OPTIONS[0];

  async function onSubmit(values: LoginFormValues) {
    setSubmissionError(null);

    try {
      const session = await signIn({
        email: values.email,
        password: values.password,
        role: values.role,
      });

      setAuthSession(session);
      const user = await fetchCurrentUser(session.accessToken);

      startTransition(() => {
        router.push(resolvePostSignInHref(user));
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setSubmissionError(error.message);

        Object.entries(error.fieldErrors ?? {}).forEach(([field, message]) => {
          const nextField = field === "role" ? "role" : field;

          if (nextField in values) {
            form.setError(nextField as keyof LoginFormValues, {
              type: "server",
              message,
            });
          }
        });

        return;
      }

      setSubmissionError("We could not sign you in right now.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
          Session Access
        </p>
        <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950">
          Sign in with the role context your backend expects.
        </h2>
        <p className="max-w-2xl text-sm leading-6 text-slate-600">
          The server validates the session against `systemRole`, so this login
          flow makes role choice explicit instead of hiding it after the fact.
        </p>
      </div>

      {showResumeNotice ? (
        <FormNotice
          tone="success"
          title="Your account is ready"
          description="Finish signing in and we will take you directly into the correct onboarding flow."
        />
      ) : null}

      {submissionError ? (
        <FormNotice
          tone="error"
          title="Sign-in blocked"
          description={submissionError}
        />
      ) : null}

      <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
        <FormSection
          title="Role context"
          description="Sessions are checked against the selected system role, so we keep that choice explicit before credentials are submitted."
        >
          <Field
            label="Sign in as"
            hint="Choose the role that matches the account session you want to open."
            error={form.formState.errors.role?.message}
          >
            <OptionCards
              columns="three"
              value={selectedRole}
              onChange={(nextValue) =>
                form.setValue("role", nextValue as LoginFormValues["role"], {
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
              Session mode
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
          title="Credentials"
          description="Once the role and credentials match, we inspect profile completion and route you into the right next step."
        >
          <div className="space-y-5">
            <Field label="Email" error={form.formState.errors.email?.message}>
              <AuthInput
                {...form.register("email")}
                autoComplete="email"
                placeholder="you@company.com"
                error={Boolean(form.formState.errors.email)}
              />
            </Field>

            <Field
              label="Password"
              error={form.formState.errors.password?.message}
            >
              <AuthInput
                {...form.register("password")}
                autoComplete="current-password"
                placeholder="Enter your password"
                type="password"
                error={Boolean(form.formState.errors.password)}
              />
            </Field>
          </div>

          <Button
            type="submit"
            size="lg"
            className="mt-5 h-12 w-full rounded-full bg-slate-950 text-base text-white shadow-[0_18px_40px_rgba(15,23,42,0.16)] hover:bg-slate-800"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "Opening your session..." : "Sign in"}
          </Button>
        </FormSection>
      </form>

      <p className="text-sm text-slate-600">
        New to Tierloom?{" "}
        <Link className="font-semibold text-slate-950" href="/register">
          Create an account
        </Link>
      </p>
    </div>
  );
}
