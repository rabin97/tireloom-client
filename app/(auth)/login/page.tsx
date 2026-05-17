import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";
import { GetSession } from "@/lib/session";
import { redirect } from "next/navigation";

type LoginPageProps = {
    searchParams: Promise<{
        email?: string;
        redirectTo?: string;
    }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
    const session = await GetSession();
    if (session) redirect("/discover");

    const params = await searchParams;

    return (
        <AuthShell
            eyebrow="Welcome back"
            title="Sign in to Tierloom"
            description="Enter your credentials to access your campaign briefs, approvals, and active escrow payouts."
        >
            <LoginForm
                initialEmail={params.email ?? ""}
                showResumeNotice={Boolean(params.email)}
                redirectTo={params.redirectTo}
            />
        </AuthShell>
    );
}
