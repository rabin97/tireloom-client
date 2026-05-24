import { Skeleton } from "@/components/ui/skeleton";

export function CampaignDetailsSkeleton() {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-12 pt-3 sm:px-6 lg:px-8 animate-pulse">
        {/* Back button skeleton */}
        <Skeleton className="mb-4 h-8 w-36 rounded-full" />

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* Left Column: Main Content */}
          <div className="min-w-0 space-y-4">
            {/* Header Card */}
            <section className="overflow-hidden rounded-[1.25rem] bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
              {/* Banner Placeholder */}
              <div className="relative h-[200px] sm:h-[240px] bg-slate-100 dark:bg-white/[0.03]" />

              <div className="px-6 py-5">
                {/* Meta details placeholder */}
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4.5 w-20 rounded-md" />
                  <span className="size-1 rounded-full bg-slate-200 dark:bg-white/10" />
                  <Skeleton className="h-4 w-28" />
                </div>

                {/* Campaign Title Placeholder */}
                <Skeleton className="mt-3 h-8 w-2/3" />

                {/* Creator Attribution & Stats Bar Placeholder */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-white/5">
                  <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 py-1.5 pl-2.5 pr-3.5 dark:bg-white/[0.03]">
                    <Skeleton className="size-7 rounded-lg shrink-0" />
                    <div className="space-y-1">
                      <Skeleton className="h-2 w-12" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>

                  {/* Stats Row Placeholder */}
                  <div className="flex flex-wrap items-center gap-3.5">
                    <Skeleton className="h-4.5 w-12" />
                    <Skeleton className="h-4.5 w-16" />
                    <Skeleton className="h-4.5 w-12" />
                    <Skeleton className="h-4.5 w-28" />
                  </div>
                </div>
              </div>
            </section>

            {/* About this campaign Card */}
            <section className="rounded-[1.25rem] bg-white px-6 py-5 shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
              <Skeleton className="h-5 w-40 mb-4" />
              <div className="grid overflow-hidden rounded-xl bg-slate-100 dark:bg-white/[0.02] md:grid-cols-2 gap-px">
                <div className="bg-white p-4 dark:bg-slate-950 space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-28" />
                </div>
                <div className="bg-white p-4 dark:bg-slate-950 space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <div className="bg-white p-4 dark:bg-slate-950 space-y-2 md:col-span-2">
                  <Skeleton className="h-3 w-16" />
                  <div className="flex gap-2 pt-1">
                    <Skeleton className="h-5 w-16 rounded-full" />
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                </div>
              </div>
            </section>

            {/* Deliverables Card */}
            <section className="rounded-[1.25rem] bg-white px-6 py-5 shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)] space-y-4">
              <Skeleton className="h-5 w-32" />
              {/* Grid of deliverables */}
              <div className="grid overflow-hidden rounded-xl bg-slate-100 dark:bg-white/[0.02] sm:grid-cols-2 lg:grid-cols-4 gap-px">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="bg-white p-4 dark:bg-slate-950 space-y-2.5">
                    <Skeleton className="size-8 rounded-lg" />
                    <Skeleton className="h-6 w-8" />
                    <Skeleton className="h-3 w-12" />
                  </div>
                ))}
              </div>
              {/* Deliverables Note */}
              <div className="border-t border-slate-200/60 dark:border-white/10 pt-4 space-y-2">
                <Skeleton className="h-3.5 w-28" />
                <div className="space-y-2 pt-1">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-11/12" />
                  <Skeleton className="h-4 w-4/5" />
                </div>
              </div>
              {/* Dos & Donts columns */}
              <div className="grid gap-3 md:grid-cols-2 pt-2">
                <div className="rounded-xl border border-slate-100 dark:border-white/5 p-4 space-y-3">
                  <Skeleton className="h-4 w-12" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                  </div>
                </div>
                <div className="rounded-xl border border-slate-100 dark:border-white/5 p-4 space-y-3">
                  <Skeleton className="h-4 w-14" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                  </div>
                </div>
              </div>
            </section>

            {/* Eligibility Section */}
            <section className="rounded-[1.25rem] bg-white px-6 py-5 shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
              <Skeleton className="h-5 w-48 mb-4" />
              <div className="grid overflow-hidden rounded-xl bg-slate-100 dark:bg-white/[0.02] md:grid-cols-2 gap-px">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="bg-white p-4 dark:bg-slate-950 space-y-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-4.5 w-36" />
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Sidebar */}
          <aside className="flex flex-col gap-4 lg:sticky lg:top-20">
            {/* Call to Action Card */}
            <section className="overflow-hidden rounded-[1.25rem] bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
              <div className="h-1.5 bg-slate-200 dark:bg-white/10" />
              <div className="flex flex-col gap-4 px-5 py-5">
                <div className="flex items-center gap-3.5 border-b border-dashed border-slate-200 pb-3.5 dark:border-white/10">
                  <Skeleton className="h-12 w-12 rounded-lg" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between"><Skeleton className="h-4.5 w-24" /><Skeleton className="h-4.5 w-20" /></div>
                  <div className="flex justify-between"><Skeleton className="h-4.5 w-20" /><Skeleton className="h-4.5 w-16" /></div>
                  <div className="flex justify-between"><Skeleton className="h-4.5 w-16" /><Skeleton className="h-4.5 w-24" /></div>
                </div>

                {/* Progress bar area */}
                <div className="rounded-xl bg-slate-50 dark:bg-white/[0.02] p-3.5 space-y-2">
                  <div className="flex justify-between"><Skeleton className="h-3.5 w-16" /><Skeleton className="h-3.5 w-16" /></div>
                  <Skeleton className="h-2 w-full rounded-full" />
                  <div className="flex justify-between"><Skeleton className="h-3 w-28" /><Skeleton className="h-3 w-16" /></div>
                </div>

                {/* Main Action Button */}
                <Skeleton className="h-11 w-full rounded-xl" />

                {/* Row of small buttons */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <Skeleton className="h-8 w-16 rounded-full" />
                  <Skeleton className="h-8 w-16 rounded-full" />
                  <Skeleton className="h-8 w-18 rounded-full" />
                </div>
              </div>
            </section>

            {/* Audience Targeting Card */}
            <section className="rounded-[1.25rem] bg-white px-5 py-5 shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
              <Skeleton className="h-4.5 w-32 mb-4" />
              <div className="space-y-3.5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Skeleton className="size-8 rounded-lg shrink-0" />
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-4 w-28" />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* About the Brand Card */}
            <section className="rounded-[1.25rem] bg-white px-5 py-5 shadow-[0_0_0_1px_rgba(15,23,42,0.1)] dark:bg-slate-950 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1)] space-y-4">
              <Skeleton className="h-4.5 w-28" />
              <div className="flex items-center gap-3">
                <Skeleton className="size-13 rounded-xl shrink-0" />
                <div className="space-y-1.5 min-w-0 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-40" />
                </div>
              </div>
              <Skeleton className="h-8 w-full rounded-full" />
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
