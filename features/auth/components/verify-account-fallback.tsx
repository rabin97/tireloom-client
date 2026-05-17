"use client";

import Link from "next/link";
import { FormNotice } from "@/features/auth/components/auth-form-primitives";

type VerifyAccountFallbackProps = {
  reason: string;
};

export function VerifyAccountFallback({ reason }: VerifyAccountFallbackProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
          Link expired
        </p>
        <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950">
          Sign in to get a fresh link.
        </h2>
        <p className="max-w-2xl text-sm leading-6 text-slate-600">
          {reason}
        </p>
      </div>

      <FormNotice
        tone="default"
        title="Next step"
        description="Sign in with the email and password you used during registration. If the account is still unverified, the server will automatically send a fresh magic link."
      />

      <p className="text-sm text-slate-600">
        Ready to trigger a new link?{" "}
        <Link className="font-semibold text-slate-950" href="/login">
          Sign in
        </Link>
      </p>
    </div>
  );
}
