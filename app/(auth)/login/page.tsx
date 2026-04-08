import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";
import { isSystemRole } from "@/features/auth/utils";

type LoginPageProps = {
  searchParams: Promise<{
    email?: string;
    role?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const roleParam = params.role?.toUpperCase();
  const initialRole =
    roleParam && isSystemRole(roleParam) ? roleParam : "CREATOR";

  return (
    <AuthShell
      eyebrow="Login"
      title="Open the right session for the right role."
      description="Because the backend validates sign-in against `systemRole`, this login flow makes role context explicit. That keeps onboarding, permissions, and workspace behavior aligned from the first request."
      highlights={[
        {
          label: "Role-matched",
          body: "The selected role is checked against the account before the session is issued.",
        },
        {
          label: "Profile-aware",
          body: "After sign-in, we inspect profile completion and route unfinished accounts straight into onboarding.",
        },
        {
          label: "Clean handoff",
          body: "No guesswork about whether the next screen should be discovery, workspace setup, or creator onboarding.",
        },
      ]}
      footer={
        <p>
          This is designed around the actual backend auth flow, not a generic
          email-password screen copied from a starter template.
        </p>
      }
    >
      <LoginForm
        initialEmail={params.email ?? ""}
        initialRole={initialRole}
        showResumeNotice={Boolean(params.email)}
      />
    </AuthShell>
  );
}
