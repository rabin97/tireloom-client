import { Skeleton } from "@/components/ui/skeleton";

function NotificationRowSkeleton() {
  return (
    <div className="flex gap-3 px-4 py-4 sm:px-5">
      <Skeleton className="mt-0.5 size-10 shrink-0 rounded-sm" />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-4 w-full max-w-2xl" />
          <Skeleton className="h-4 w-4/5 max-w-xl" />
        </div>
      </div>
    </div>
  );
}

function NotificationGroupSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <section className="overflow-hidden rounded-sm border border-slate-200/70 bg-white/92 shadow-[0_18px_48px_rgba(2,6,23,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="border-b border-slate-200/70 px-4 py-3 dark:border-white/10 sm:px-5">
        <Skeleton className="h-4 w-24" />
      </div>
      <div className="divide-y divide-slate-200/70 dark:divide-white/10">
        {Array.from({ length: rows }).map((_, index) => (
          <NotificationRowSkeleton key={index} />
        ))}
      </div>
    </section>
  );
}

export function NotificationsSkeleton() {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />

      <div className="relative mx-auto w-full max-w-6xl pb-12 pt-6">
        <section className="grid gap-4 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
          <aside className="flex flex-col gap-4 lg:sticky lg:top-20">
            <section className="rounded-sm border border-slate-200/70 bg-white/90 p-4 shadow-[0_18px_48px_rgba(2,6,23,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-6 w-24" />
                </div>
                <Skeleton className="h-6 w-14 rounded-full" />
              </div>
              <Skeleton className="mt-4 h-10 w-full rounded-full" />
            </section>

            <section className="rounded-sm border border-slate-200/70 bg-white/90 p-4 shadow-[0_18px_48px_rgba(2,6,23,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <Skeleton className="h-3 w-16" />
              <div className="mt-3 flex flex-col gap-2">
                <Skeleton className="h-10 w-full rounded-2xl" />
                <Skeleton className="h-10 w-full rounded-2xl" />
                <Skeleton className="h-10 w-full rounded-2xl" />
              </div>
            </section>

            <section className="rounded-sm border border-slate-200/70 bg-white/90 p-4 shadow-[0_18px_48px_rgba(2,6,23,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <Skeleton className="h-3 w-20" />
              <div className="mt-3 flex flex-col gap-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="flex items-center justify-between gap-3">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-6" />
                  </div>
                ))}
              </div>
            </section>
          </aside>

          <div className="flex flex-col gap-4">
            <NotificationGroupSkeleton rows={3} />
            <NotificationGroupSkeleton rows={2} />
          </div>
        </section>
      </div>
    </main>
  );
}
