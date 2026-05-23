"use client";

import { WalletPanel } from "./wallet-panel";

export function WalletPageComponent({ myId }: { myId?: string }) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-start px-6 py-12 lg:px-8">
        <div className="w-full space-y-6">
          <div className="space-y-2">
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Wallet
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Track your balance, escrow holds, and payment history.
            </p>
          </div>
          <WalletPanel myId={myId} />
        </div>
      </div>
    </main>
  );
}
