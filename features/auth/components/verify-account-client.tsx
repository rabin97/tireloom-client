"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Fingerprint } from "lucide-react";
import { VerifyAccountFallback } from "./verify-account-fallback";

type VerifyAccountClientProps = {
  token: string;
  verifyAction: (token: string) => Promise<{ success: boolean; nextHref?: string; reason?: string }>;
};

export function VerifyAccountClient({ token, verifyAction }: VerifyAccountClientProps) {
  const [status, setStatus] = useState<"verifying" | "success" | "error">("verifying");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const didVerify = useRef(false);

  useEffect(() => {
    if (didVerify.current) return;
    didVerify.current = true;

    verifyAction(token)
      .then((res) => {
        if (res.success && res.nextHref) {
          setStatus("success");
          window.location.href = res.nextHref;
        } else {
          setStatus("error");
          setErrorMessage(res.reason || "We could not verify this magic link. Request a fresh link and try again.");
        }
      })
      .catch((err) => {
        setStatus("error");
        setErrorMessage(err instanceof Error ? err.message : "We could not verify this magic link. Request a fresh link and try again.");
      });
  }, [token, verifyAction]);

  if (status === "verifying") {
    return (
      <div className="flex flex-col items-center justify-center text-center space-y-6 py-6 w-full">
        {/* Pulsing secure fingerprint loader */}
        <div className="relative flex items-center justify-center size-20">
          <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-pulse" />
          <div className="absolute inset-0 rounded-full border-t-4 border-r-4 border-primary animate-spin" />
          <div className="absolute inset-2 rounded-full bg-primary/5 flex items-center justify-center">
            <Fingerprint className="size-8 text-primary animate-pulse" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h3 className="font-heading text-xl font-bold text-slate-900 dark:text-white">
            Verifying security token...
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
            Please hold on while we securely authenticate and establish your session.
          </p>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center text-center space-y-6 py-6 w-full">
        {/* Success Pop Animation */}
        <div className="relative flex items-center justify-center size-20 rounded-full bg-emerald-500/10 border-2 border-emerald-500/20 text-emerald-500">
          <CheckCircle2 className="size-10" />
          <div className="absolute -inset-1 rounded-full bg-emerald-500/5 blur-md animate-pulse" />
        </div>
        
        <div className="space-y-2">
          <h3 className="font-heading text-xl font-bold text-slate-900 dark:text-white">
            Account verified!
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
            Your session is confirmed. Redirecting you to your dashboard...
          </p>
        </div>
      </div>
    );
  }

  return <VerifyAccountFallback reason={errorMessage} />;
}
