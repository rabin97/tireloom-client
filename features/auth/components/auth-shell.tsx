import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type AuthShellProps = {
    eyebrow: string;
    title: string;
    description: string;
    highlights?: Array<{
        label: string;
        body: string;
    }>;
    insightTitle?: string;
    insightBody?: string;
    visuals?: ReactNode;
    children: ReactNode;
    footer: ReactNode;
};

export function AuthShell({
    eyebrow,
    title,
    description,
    highlights = [],
    insightTitle = "Why this sign-in feels different",
    insightBody = "One sign-in brings your people, campaigns, and approvals back into focus without extra setup.",
    visuals,
    children,
    footer,
}: AuthShellProps) {
    const highlightAccents = [
        "from-cyan-300/20 via-blue-400/10 to-transparent",
        "from-amber-300/18 via-orange-300/10 to-transparent",
        "from-fuchsia-300/18 via-violet-400/10 to-transparent",
    ] as const;

    return (
        <main className="app-shell">
            <div className="app-shell-overlay" />
            <div className="app-shell-grid [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0.24))]" />
            <div className="absolute left-[-8rem] top-24 size-80 rounded-full bg-cyan-400/14 blur-3xl" />
            <div className="absolute right-[10%] top-[20%] size-64 rounded-full bg-sky-300/8 blur-3xl" />
            <div className="absolute bottom-[-6rem] right-[-5rem] size-72 rounded-full bg-amber-300/12 blur-3xl" />

            <div className="relative mx-auto flex min-h-dvh w-full max-w-7xl flex-col px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
                <Link
                    href="/"
                    className="absolute left-4 top-3 z-20 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3 py-2 text-sm font-semibold text-slate-700 shadow-[0_12px_28px_rgba(15,23,42,0.08)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white sm:left-6 lg:left-8"
                >
                    <ArrowLeft className="size-4" />
                    Back
                </Link>

                <div className="grid flex-1 gap-6 py-4 sm:py-6 lg:min-h-[calc(100dvh-5.5rem)] lg:grid-cols-[minmax(0,0.9fr)_minmax(27rem,0.86fr)] lg:items-start lg:gap-8 lg:py-5">
                    <section className="order-2 flex flex-col gap-5 pt-12 lg:order-1 lg:min-h-[calc(100dvh-7rem)] lg:pr-4">
                        <div className="space-y-5">
                            <div className="inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50 shadow-[0_12px_30px_rgba(34,211,238,0.1)]">
                                {eyebrow}
                            </div>

                            <div className="space-y-4">
                                <h1 className="font-heading max-w-3xl text-4xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-5xl lg:text-[3.5rem] xl:text-[4.1rem]">
                                    {title}
                                </h1>
                                <p className="max-w-2xl text-sm leading-6 text-slate-600/95 dark:text-slate-300/95 sm:text-base sm:leading-7">
                                    {description}
                                </p>
                            </div>

                            <div className="rounded-sm border border-slate-200/70 bg-white/75 p-4 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                                    {insightTitle}
                                </p>
                                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                                    {insightBody}
                                </p>
                            </div>

                            {visuals ? <div>{visuals}</div> : null}

                            {highlights.length ? (
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {highlights.map((item, index) => (
                                        <div
                                            key={item.label}
                                            className="auth-dark-card relative overflow-hidden rounded-[1.7rem] border border-slate-200/70 p-5 backdrop-blur-md dark:border-white/10"
                                        >
                                            <div
                                                className={`absolute inset-x-0 top-0 h-20 bg-gradient-to-br ${highlightAccents[index % highlightAccents.length]} opacity-90`}
                                            />
                                            <div className="relative">
                                                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                                                    Platform advantage
                                                </p>
                                                <p className="font-heading mt-3 text-lg font-semibold text-slate-950 dark:text-white">
                                                    {item.label}
                                                </p>
                                                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                                                    {item.body}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : null}
                        </div>

                        <footer className="mt-auto pb-2 text-sm text-slate-500 dark:text-slate-400/90">
                            {footer}
                        </footer>
                    </section>

                    <section className="order-1 lg:order-2 lg:justify-self-end lg:w-full lg:max-w-[34rem]">
                        <div className="auth-paper soft-ring relative isolate overflow-hidden rounded-[2rem] border border-white/55 p-4 text-slate-950 dark:text-slate-100 sm:p-5 lg:p-5">
                            <div className="pointer-events-none absolute inset-0 rounded-[inherit] border border-white/45 dark:border-white/10" />
                            <div className="absolute -right-16 top-0 size-44 rounded-full bg-cyan-300/20 blur-3xl" />
                            <div className="absolute -left-12 bottom-0 size-40 rounded-full bg-amber-300/16 blur-3xl" />
                            <div className="grid-surface absolute inset-0 opacity-[0.05] [mask-image:linear-gradient(180deg,rgba(255,255,255,0.92),transparent_90%)]" />
                            <div className="relative">{children}</div>
                        </div>
                    </section>
                </div>
            </div>
        </main>
    );
}
