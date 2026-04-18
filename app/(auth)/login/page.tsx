import { redirect } from "next/navigation";
import { getSessionSafe } from "@/lib/session";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";

type LoginPageProps = {
  searchParams: Promise<{
    email?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await getSessionSafe();
  if (session) redirect("/pulse");

  const params = await searchParams;

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in once and we will reopen the right Tierloom workflow automatically."
      description="This sign-in is built for real creators, brands, and agencies, but the role no longer has to be chosen here. Enter your email and password, and Tierloom will resolve the correct account context from the backend before routing you into the right next step."
      highlights={[
        {
          label: "Backend-resolved access",
          body: "We identify the correct account role after sign-in, so the page stays simpler while routing stays accurate.",
        },
        {
          label: "Smooth continuation",
          body: "If onboarding is still in progress, we resume it automatically instead of asking you to figure out the next screen yourself.",
        },
        {
          label: "Cleaner sign-in UX",
          body: "No role selection, less scrolling, and a faster path back into creator, brand, or agency work.",
        },
      ]}
      footer={
        <p>
          If you just created your account, sign in here and we will resume the
          right onboarding flow automatically.
        </p>
      }
    >
      <LoginForm
        initialEmail={params.email ?? ""}
        showResumeNotice={Boolean(params.email)}
      />
    </AuthShell>
  );
}
