import { redirect } from "next/navigation";
import { getSessionSafe } from "@/lib/session";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { RegisterForm } from "@/features/auth/components/register-form";

export default async function RegisterPage() {
  const session = await getSessionSafe();
  if (session) redirect("/pulse");
  return (
    <AuthShell
      eyebrow="Registration"
      title="Register the account first, then let the profile story unfold."
      description="The server schema starts with `User`, then connects the correct profile relation by role. This page respects that architecture while still feeling fast and seamless for the person signing up."
      highlights={[
        {
          label: "User-first",
          body: "Create the core identity once before branching into creator, brand, or agency onboarding.",
        },
        {
          label: "Role-aware",
          body: "Choose the role up front so the right profile contract and onboarding flow follow immediately.",
        },
        {
          label: "Seamless",
          body: "After registration, we sign you in and move directly into onboarding without making you repeat work.",
        },
      ]}
      footer={
        <p>
          Better UX for this backend means treating registration and onboarding as
          connected phases, not as one overloaded form.
        </p>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
