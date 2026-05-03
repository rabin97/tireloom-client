"use client";

import { useEffect } from "react";

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="app-shell flex min-h-screen items-center justify-center px-4">
      <div className="app-shell-overlay" />
      <div className="relative max-w-md rounded-[2rem] border border-rose-200 bg-white/95 p-6 text-center shadow-xl">
        <h1 className="font-heading text-2xl font-semibold text-slate-900">
          Profile unavailable
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          We could not load your profile right now.
        </p>
        <button
          className="mt-5 rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          type="button"
          onClick={() => unstable_retry()}
        >
          Try again
        </button>
      </div>
    </div>
  );
}
