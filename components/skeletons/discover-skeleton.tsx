import { X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function FeedSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="rounded-sm border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0f1a2e]">
          <div className="flex gap-3">
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <div className="w-full space-y-2">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <div className="mt-4 space-y-3">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-5 w-3/4" />
          </div>
          <div className="mt-6 flex justify-between border-t border-slate-100 pt-4 dark:border-white/5">
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-8 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DiscoverSkeleton({ 
  error,
  onRetry 
}: { 
  error?: string | null;
  onRetry?: () => void;
}) {
  return (
    <main className="app-shell min-h-screen">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      
      {/* Decorative background blobs to match the real page */}
      <div className="absolute -left-40 top-20 size-96 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="absolute -bottom-32 -right-16 size-104 rounded-full bg-violet-400/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-7xl px-4 pb-14 pt-6 sm:px-6 lg:px-8">
        <section className="grid gap-5 md:grid-cols-[16rem_minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,1fr)_20rem] lg:items-start">
          
          {/* Left Column: Profile Rail Skeleton */}
          <aside className="order-2 hidden self-start md:order-1 md:block md:sticky md:top-20">
            <div className="overflow-hidden rounded-sm border border-slate-200/70 bg-white shadow-sm dark:border-white/10 dark:bg-[#0f1a2e]">
              <Skeleton className="h-20 w-full rounded-none" />
              <div className="px-4 pb-6 pt-0">
                <div className="relative -mt-8 mb-4">
                  <Skeleton className="size-16 rounded-full border-4 border-white dark:border-[#0f1a2e]" />
                </div>
                <div className="space-y-3">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-full" />
                </div>
                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 dark:border-white/5">
                  <div className="space-y-2 text-center">
                    <Skeleton className="mx-auto h-4 w-12" />
                    <Skeleton className="mx-auto h-4 w-8" />
                  </div>
                  <div className="space-y-2 text-center">
                    <Skeleton className="mx-auto h-4 w-12" />
                    <Skeleton className="mx-auto h-4 w-8" />
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Middle Column: Feed Skeleton or Error */}
          <section className="order-1 min-w-0 space-y-4 lg:order-2">
            {error ? (
              <div className="rounded-sm border border-slate-200/70 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-[#0f1a2e]">
                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
                  <X className="size-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  Could not load profile
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {error}
                </p>
                {onRetry && (
                  <button
                    onClick={onRetry}
                    className="mt-6 rounded-full bg-slate-900 px-6 py-2 text-sm font-bold text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                  >
                    Try again
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Composer Trigger Skeleton */}
                <div className="rounded-xl border border-slate-200/70 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#0f1a2e]">
                  <div className="flex gap-3">
                    <Skeleton className="size-10 shrink-0 rounded-full" />
                    <Skeleton className="h-10 w-full rounded-full" />
                  </div>
                  <div className="mt-4 flex justify-between border-t border-slate-100 pt-3 dark:border-white/5">
                    <div className="flex gap-4">
                      <Skeleton className="h-8 w-20 rounded-md" />
                      <Skeleton className="h-8 w-20 rounded-md" />
                      <Skeleton className="h-8 w-20 rounded-md" />
                    </div>
                    <Skeleton className="h-8 w-16 rounded-full" />
                  </div>
                </div>

                {/* Post Cards Skeletons */}
                <FeedSkeleton count={3} />
              </>
            )}
          </section>


          {/* Right Column: Insights Skeleton */}
          <aside className="order-3 hidden lg:block">
            <div className="space-y-5 sticky top-20">
              {/* Trending Now */}
              <div className="rounded-sm border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0f1a2e]">
                <Skeleton className="mb-5 h-5 w-32" />
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-3">
                      <Skeleton className="size-8 shrink-0 rounded-full" />
                      <div className="w-full space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-3 w-2/3" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* People to follow */}
              <div className="rounded-sm border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0f1a2e]">
                <div className="mb-5 flex items-center justify-between">
                  <Skeleton className="h-5 w-36" />
                  <Skeleton className="h-4 w-12" />
                </div>
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex gap-3">
                        <Skeleton className="size-10 shrink-0 rounded-full" />
                        <div className="space-y-1.5">
                          <Skeleton className="h-4 w-24" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                      </div>
                      <Skeleton className="h-8 w-16 rounded-full" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>

        </section>
      </div>
    </main>
  );
}
