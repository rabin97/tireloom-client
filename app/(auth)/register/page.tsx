import { AuthShell } from "@/features/auth/components/auth-shell";
import { RegisterForm } from "@/features/auth/components/register-form";
import { GetSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function RegisterPage() {
    const session = await GetSession();
    if (session) redirect("/discover");
    return (
        <AuthShell
            eyebrow="Create your account"
            title="Start your Tierloom workspace."
            description="Choose how you work, create your account, and verify your email before the setup flow opens."
            insightTitle="Why setup feels lighter"
            insightBody="Pick a role, add your account details, and use the magic link we send to continue into a workspace shaped around how you operate."
            visuals={
                <div className="grid gap-4 lg:grid-cols-[1.04fr_0.96fr] [@media(max-height:920px)]:hidden">
                    <div className="relative overflow-hidden rounded-[1.7rem] border border-slate-200/70 bg-white/70 p-4 shadow-[0_18px_48px_rgba(15,23,42,0.08)] backdrop-blur-xl">
                        <div
                            className="h-32 rounded-[1.35rem] bg-cover bg-center lg:h-36"
                            style={{
                                backgroundImage:
                                    "url(https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&auto=format&fit=crop&q=80)",
                            }}
                        />
                        <div className="mt-4 flex items-center justify-between gap-4">
                            <div>
                                <p className="font-heading text-lg font-semibold text-slate-950">
                                    One account, the right path
                                </p>
                                <p className="mt-1 text-sm leading-6 text-slate-600">
                                    Creators, brands, and agencies all begin in
                                    a setup flow that matches the way they work.
                                </p>
                            </div>
                            <div className="rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-700">
                                Guided
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-4 lg:gap-3">
                        <div
                            className="overflow-hidden rounded-[1.7rem] border border-slate-200/70 bg-cover bg-center shadow-[0_18px_48px_rgba(15,23,42,0.08)]"
                            style={{
                                backgroundImage:
                                    "linear-gradient(180deg, rgba(255,255,255,0.24), rgba(255,255,255,0.8)), url(https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=900&auto=format&fit=crop&q=80)",
                            }}
                        >
                            <div className="p-5">
                                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500">
                                    Setup
                                </p>
                                <p className="font-heading mt-3 text-base font-semibold text-slate-950">
                                    Pick a role and keep moving.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                            <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/75 p-4 shadow-[0_14px_36px_rgba(15,23,42,0.06)] backdrop-blur-xl">
                                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500">
                                    Roles
                                </p>
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    Creator, brand, or agency from the first
                                    step.
                                </p>
                            </div>
                            <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/75 p-4 shadow-[0_14px_36px_rgba(15,23,42,0.06)] backdrop-blur-xl">
                                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500">
                                    Momentum
                                </p>
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    Email verification flows into onboarding.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            }
            footer={
                <p>
                    Already started with Tierloom? Sign in to continue where
                    your workspace left off.
                </p>
            }
        >
            <RegisterForm />
        </AuthShell>
    );
}
