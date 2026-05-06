"use client";

import { useEffect, useState } from "react";
import type { CurrentUser } from "@/features/auth/types";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import { WalletPanel } from "./wallet-panel";

export function WalletPageComponent() {
  const [user, setUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    resolveCurrentUserSession().then((session) => {
      if (session) setUser(session.user);
    });
  }, []);

  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto w-full max-w-3xl px-4 py-8 lg:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Wallet</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Your balance, escrow holds, and recent transactions.
          </p>
        </div>
        <WalletPanel myId={user?.id} />
      </div>
    </main>
  );
}
