import { LoginForm } from "@/features/auth/components/login-form";
import { GetSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { LandingNav } from "@/components/landing-nav";
import { PublicFooter } from "@/components/public-footer";
import { Sparkles } from "lucide-react";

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
    <main className="relative flex flex-col min-h-screen">
      {/* Background with login shades (cyan, amber, sky) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute inset-x-0 top-0 h-[44rem] bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.15),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_22%),radial-gradient(circle_at_bottom_left,rgba(192,132,252,0.1),transparent_30%),linear-gradient(180deg,rgba(15,23,42,0.95),rgba(15,23,42,0.86)_45%,transparent)] dark:bg-transparent" />
        <div className="absolute left-[-8rem] top-24 size-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute right-[10%] top-[20%] size-64 rounded-full bg-sky-300/8 blur-3xl" />
        <div className="absolute bottom-[-6rem] right-[-5rem] size-72 rounded-full bg-amber-300/10 blur-3xl" />
      </div>
      
      <LandingNav />

      <section className="relative flex-grow flex items-center pt-32 pb-24 md:pt-48 md:pb-32 bg-slate-50/30 dark:bg-transparent border-b border-slate-200/50 dark:border-transparent">
        <div className="grid-surface absolute inset-0 opacity-15" />
        <div className="mx-auto max-w-7xl w-full px-6 lg:px-8">
          <div className="relative grid gap-16 lg:grid-cols-2 lg:gap-24 lg:items-center">
            
            {/* Left side texts - reduced and similar to landing page */}
            <div className="space-y-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary dark:border-primary/20 dark:bg-primary/10 dark:text-primary-foreground">
                <Sparkles className="size-4" />
                Welcome back
              </span>
              
              <div className="space-y-6">
                <h1 className="font-heading max-w-xl text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">
                  Pick up the <span className="text-primary">campaigns</span> already in motion.
                </h1>
                <p className="max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                  Return to your workspace to manage briefs, approvals, and conversations without friction.
                </p>
              </div>
            </div>

            {/* Right side form */}
            <div className="relative w-full max-w-md mx-auto lg:mx-0 lg:max-w-lg lg:justify-self-end">
              {/* Outer premium glow aura */}
              <div className="absolute -inset-1.5 rounded-[2.5rem] bg-gradient-to-tr from-primary/20 via-cyan-400/10 to-amber-300/10 opacity-60 blur-xl dark:opacity-40" />

              <div className="auth-paper relative isolate overflow-hidden rounded-[2.5rem] border border-slate-200/50 p-8 text-slate-950 dark:text-slate-100 sm:p-10 shadow-[0_24px_70px_-10px_rgba(15,23,42,0.15)] dark:shadow-[0_24px_70px_-10px_rgba(0,0,0,0.45)] dark:border-white/[0.06]">
                <div className="grid-surface absolute inset-0 opacity-[0.03] [mask-image:linear-gradient(180deg,rgba(255,255,255,0.92),transparent_90%)]" />
                <div className="relative z-10">
                  <LoginForm
                    initialEmail={params.email ?? ""}
                    showResumeNotice={Boolean(params.email)}
                    redirectTo={params.redirectTo}  
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <PublicFooter />
    </main>
  );
}
