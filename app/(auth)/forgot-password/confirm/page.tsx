import { LandingNav } from "@/components/landing-nav";
import { PublicFooter } from "@/components/public-footer";
import { ForgotPasswordConfirmForm } from "@/features/auth/components/forgot-password-confirm-form";
import { GetSession } from "@/lib/session";
import { KeyRound } from "lucide-react";
import { redirect } from "next/navigation";

type ForgotPasswordConfirmPageProps = {
  searchParams: Promise<{
    token?: string;
  }>;
};

export default async function ForgotPasswordConfirmPage({
  searchParams,
}: ForgotPasswordConfirmPageProps) {
  const session = await GetSession();
  if (session) redirect("/discover");

  const params = await searchParams;

  return (
    <main className="relative flex min-h-screen flex-col">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[44rem] bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.15),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_22%),radial-gradient(circle_at_bottom_left,rgba(192,132,252,0.1),transparent_30%),linear-gradient(180deg,rgba(15,23,42,0.95),rgba(15,23,42,0.86)_45%,transparent)] dark:bg-transparent" />
        <div className="absolute left-[-8rem] top-24 size-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute right-[10%] top-[20%] size-64 rounded-full bg-sky-300/8 blur-3xl" />
        <div className="absolute bottom-[-6rem] right-[-5rem] size-72 rounded-full bg-amber-300/10 blur-3xl" />
      </div>

      <LandingNav />

      <section className="relative flex flex-grow items-center border-b border-slate-200/50 bg-slate-50/30 pb-24 pt-32 dark:border-transparent dark:bg-transparent md:pb-32 md:pt-48">
        <div className="grid-surface absolute inset-0 opacity-15" />
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
          <div className="relative grid gap-16 lg:grid-cols-2 lg:items-center lg:gap-24">
            <div className="space-y-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary dark:border-primary/20 dark:bg-primary/10 dark:text-primary-foreground">
                <KeyRound className="size-4" />
                Forgot password
              </span>

              <div className="space-y-6">
                <h1 className="font-heading max-w-xl text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">
                  Create a new <span className="text-primary">password</span>.
                </h1>
                <p className="max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                  Use your secure magic link to update your credentials and get
                  back to your Tierloom workspace.
                </p>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:max-w-lg lg:justify-self-end">
              <div className="absolute -inset-1.5 rounded-[2.5rem] bg-gradient-to-tr from-primary/20 via-cyan-400/10 to-amber-300/10 opacity-60 blur-xl dark:opacity-40" />

              <div className="auth-paper relative isolate overflow-hidden rounded-[2.5rem] border border-slate-200/50 p-8 text-slate-950 shadow-[0_24px_70px_-10px_rgba(15,23,42,0.15)] dark:border-white/[0.06] dark:text-slate-100 dark:shadow-[0_24px_70px_-10px_rgba(0,0,0,0.45)] sm:p-10">
                <div className="grid-surface absolute inset-0 opacity-[0.03] [mask-image:linear-gradient(180deg,rgba(255,255,255,0.92),transparent_90%)]" />
                <div className="relative z-10">
                  <ForgotPasswordConfirmForm token={params.token} />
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
