import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.18),_transparent_28%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_48%,_#fff7ed_100%)]">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.04)_1px,transparent_1px)] bg-[size:44px_44px] opacity-40" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-16">
        <section className="w-full rounded-[2rem] border border-white/70 bg-white/85 p-8 shadow-[0_28px_90px_rgba(15,23,42,0.12)] backdrop-blur md:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.26em] text-cyan-700">
            Error 404
          </p>
          <div className="mt-5 max-w-3xl space-y-4">
            <h1 className="font-heading text-4xl font-semibold tracking-[-0.06em] text-slate-950 sm:text-5xl">
              This page does not exist in Tierloom.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-600">
              The link may be broken, the route may have moved, or you may have opened a
              page that is not available from this account state.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild className="rounded-full bg-slate-950 px-6 text-white hover:bg-slate-800">
              <Link href="/">Back to home</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-slate-300 bg-white/80 px-6 text-slate-950"
            >
              <Link href="/login">Go to login</Link>
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
