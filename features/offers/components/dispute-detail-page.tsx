"use client";

import { DisputeView } from "./dispute-view";

interface DisputeDetailPageProps {
  disputeId: string;
}

export function DisputeDetailPage({ disputeId }: DisputeDetailPageProps) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto w-full max-w-5xl px-4 py-8 lg:px-6">
        <DisputeView disputeId={disputeId} />
      </div>
    </main>
  );
}
