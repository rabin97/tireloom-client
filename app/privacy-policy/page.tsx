import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | Tierloom",
  description: "Privacy policy placeholder for Tierloom.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/discover"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back to Tierloom
        </Link>

        <section className="mt-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-white/[0.08] dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-md bg-cyan-50 text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-200">
              <ShieldCheck className="size-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Tierloom
              </p>
              <h1 className="font-heading text-2xl font-semibold tracking-tight">
                Privacy Policy
              </h1>
            </div>
          </div>

          <div className="mt-6 space-y-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
            <p>
              This page is reserved for Tierloom&apos;s reviewed privacy policy.
              Add the finalized policy text here before production use.
            </p>
            <p>
              Until then, avoid relying on this placeholder as legal policy text
              for users, customers, or partners.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
