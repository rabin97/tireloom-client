import { AuthShell } from "@/features/auth/components/auth-shell";
import { RegisterForm } from "@/features/auth/components/register-form";
import { GetSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function RegisterPage() {
    const session = await GetSession();
    if (session) redirect("/discover");

    return (
        <AuthShell
            eyebrow="Create account"
            title="Start your workspace"
            description="Choose your role, add your details, and move straight into your tailored workspace setup."
        >
            <RegisterForm />
        </AuthShell>
    );
}
