import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";
import { GetSession } from "@/lib/session";
import { redirect } from "next/navigation";

type LoginPageProps = {
  searchParams: Promise<{
    email?: string;
    redirectTo?: string;   // ← added: where to send the user after sign-in
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await GetSession();
  if (session) redirect("/discover");

  const params = await searchParams;

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Pick up the campaigns already in motion."
      description="Tierloom brings creators, brands, and agencies back into one shared workspace so you can return to briefs, approvals, and conversations without friction."
      visuals={
        <div className="grid gap-4 lg:grid-cols-[1.08fr_0.92fr] [@media(max-height:920px)]:hidden">
          <div className="relative overflow-hidden rounded-[1.7rem] border border-slate-200/70 bg-white/70 p-4 shadow-[0_18px_48px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            <div
              className="h-32 rounded-[1.35rem] bg-cover bg-center lg:h-36"
              style={{
                backgroundImage:
                  "url(https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&auto=format&fit=crop&q=80)",
              }}
            />
            <div className="mt-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-heading text-lg font-semibold text-slate-950">
                  Shared campaign rhythm
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Creators, operators, and brand teams all pick up the same thread.
                </p>
              </div>
              <div className="rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-700">
                Live
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:gap-3">
            <div
              className="overflow-hidden rounded-[1.7rem] border border-slate-200/70 bg-cover bg-center shadow-[0_18px_48px_rgba(15,23,42,0.08)]"
              style={{
                backgroundImage:
                  "linear-gradient(180deg, rgba(255,255,255,0.25), rgba(255,255,255,0.78)), url(https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&auto=format&fit=crop&q=80)",
              }}
            >
              <div className="p-5">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500">
                  Approvals
                </p>
                <p className="font-heading mt-3 text-base font-semibold text-slate-950">
                  Feedback stays close to the work.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/75 p-4 shadow-[0_14px_36px_rgba(15,23,42,0.06)] backdrop-blur-xl">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500">
                  Messages
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Conversations and next steps stay in one place.
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/75 p-4 shadow-[0_14px_36px_rgba(15,23,42,0.06)] backdrop-blur-xl">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500">
                  Payouts
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Deliverables, proof, and payment all move together.
                </p>
              </div>
            </div>
          </div>
        </div>
      }
      footer={
        <p>
          If your account is already verified, sign in here to continue into
          your workspace.
        </p>
      }
    >
      <LoginForm
        initialEmail={params.email ?? ""}
        showResumeNotice={Boolean(params.email)}
        redirectTo={params.redirectTo}  
      />
    </AuthShell>
  );
}
