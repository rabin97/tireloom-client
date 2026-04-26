"use client";

import { useRouter } from "next/navigation";
import { startTransition, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  resolveCurrentUserSession,
  signOutEverywhere,
} from "@/features/auth/client-session";
import {
  getOnboardingHref,
  getProductHomeHref,
  getWorkspaceHref,
  hasCompletedOnboarding,
} from "@/features/auth/utils";

type WorkspaceEntryState =
  | { status: "loading" }
  | { status: "redirecting"; title: string; description: string }
  | { status: "error"; message: string };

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
  const router = useRouter();
  const [state, setState] = useState<WorkspaceEntryState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function resolveDestination() {
      try {
        const current = await resolveCurrentUserSession();

        if (!current) {
          if (active) {
            setState({
              status: "redirecting",
              title: "Redirecting to sign in...",
              description:
                "Workspace access depends on an authenticated session, so we are taking you to login first.",
            });
          }

          startTransition(() => {
            router.replace("/login");
          });
          return;
        }

        const { user } = current;

        if (!hasCompletedOnboarding(user, user.systemRole)) {
          if (active) {
            setState({
              status: "redirecting",
              title: "Redirecting to onboarding...",
              description:
                "Your role setup needs to be completed before Tierloom can open the right workspace context.",
            });
          }

          startTransition(() => {
            router.replace(getOnboardingHref(user.systemRole));
          });
          return;
        }

        if (user.systemRole === "CREATOR") {
          if (active) {
            setState({
              status: "redirecting",
              title: "Creators do not have a workspace yet...",
              description:
                "For now, creators are routed into campaigns instead of the brand and agency workspace shell.",
            });
          }

          startTransition(() => {
            router.replace("/campaigns");
          });
          return;
        }

        if (active) {
          setState({
            status: "redirecting",
            title: "Opening your workspace...",
            description:
              "We found the correct brand or agency workspace and are routing you there now.",
          });
        }

        startTransition(() => {
          router.replace(getWorkspaceHref(user));
        });
      } catch (error) {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "We could not resolve the workspace entry route right now.",
          });
        }
      }
    }

    void resolveDestination();

    return () => {
      active = false;
    };
  }, [router]);

  if (state.status === "error") {
    return (
      <WorkspaceEntryStatePage
        eyebrow="Workspace"
        title="We could not resolve your workspace."
        description={state.message}
        action={
          <>
            <Button
              className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
              onClick={() => window.location.reload()}
            >
              Try again
            </Button>
            <Button
              variant="ghost"
              className="rounded-full border border-slate-200/70 bg-white/80 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
              onClick={async () => {
                await signOutEverywhere();
                startTransition(() => {
                  router.replace("/login");
                });
              }}
            >
              Start over
            </Button>
          </>
        }
      />
    );
  }

  const title =
    state.status === "redirecting" ? state.title : "Opening workspace...";
  const description =
    state.status === "redirecting"
      ? state.description
      : "We are resolving the correct workspace for this account.";

  return (
    <WorkspaceEntryStatePage
      eyebrow="Workspace"
      title={title}
      description={description}
      action={
        state.status === "redirecting" ? (
          <Button
            variant="ghost"
            className="rounded-full border border-slate-200/70 bg-white/80 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
            onClick={() => {
              startTransition(() => {
                router.replace(getProductHomeHref());
              });
            }}
          >
            Go to Pulse
          </Button>
        ) : undefined
      }
    />
  );
}
