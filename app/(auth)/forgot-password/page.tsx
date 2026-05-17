import { AuthShell } from "@/features/auth/components/auth-shell";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import { GetSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function ForgotPasswordPage() {
    const session = await GetSession();
    if (session) redirect("/discover");

    return (
        <AuthShell
            eyebrow="Account Recovery"
            title="Regain workspace access"
            description="Enter your registered email address. We will send a secure, time-sensitive reset link to verify your identity."
        >
            <ForgotPasswordForm />
        </AuthShell>
    );
}
