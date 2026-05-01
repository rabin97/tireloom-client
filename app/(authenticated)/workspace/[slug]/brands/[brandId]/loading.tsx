export default function WorkspaceBrandLoading() {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl items-center px-6 py-12 lg:px-8">
        <div className="w-full space-y-5 rounded-[2rem] border border-slate-200/70 bg-white/86 p-8 shadow-[0_30px_90px_rgba(2,6,23,0.16)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="h-8 w-32 rounded-full bg-slate-200/80 dark:bg-white/10" />
          <div className="h-14 w-full max-w-2xl rounded-3xl bg-slate-200/80 dark:bg-white/10" />
          <div className="h-5 w-full max-w-xl rounded-full bg-slate-200/70 dark:bg-white/10" />
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="h-28 rounded-[1.2rem] bg-slate-200/70 dark:bg-white/10" />
            <div className="h-28 rounded-[1.2rem] bg-slate-200/70 dark:bg-white/10" />
            <div className="h-28 rounded-[1.2rem] bg-slate-200/70 dark:bg-white/10" />
          </div>
        </div>
      </div>
    </main>
  );
}
