"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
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
      <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
        <Loader2 className="size-10 animate-spin text-cyan-600 dark:text-cyan-400 mx-auto" />
        <h3 className="font-heading text-xl font-semibold text-slate-900 dark:text-white">
          Verifying your secure magic link...
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
          Please hold on while we authenticate your session.
        </p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
        <Loader2 className="size-10 animate-spin text-emerald-600 dark:text-emerald-400 mx-auto" />
        <h3 className="font-heading text-xl font-semibold text-slate-900 dark:text-white">
          Account verified successfully!
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
          Redirecting you to your destination...
        </p>
      </div>
    );
  }

  return <VerifyAccountFallback reason={errorMessage} />;
}
