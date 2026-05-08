function WorkspaceEntryStatePage({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl items-center px-6 py-12 lg:px-8">
        <section className="w-full space-y-6 rounded-[2.3rem] border border-slate-200/70 bg-white/80 p-8 shadow-[0_40px_120px_rgba(2,6,23,0.2)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
            {eyebrow}
          </div>
          <div className="space-y-4">
            <h1 className="font-heading max-w-3xl text-5xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-6xl">
              {title}
            </h1>
            <p className="max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              {description}
            </p>
          </div>
          {action ? <div className="flex flex-wrap gap-3">{action}</div> : null}
        </section>
      </div>
    </main>
  );
}

export function WorkspaceEntryPage() {
  return (
    <WorkspaceEntryStatePage
      eyebrow="Workspace"
      title="Opening your workspace..."
      description="We are resolving the correct workspace for this account."
    />
  );
}
