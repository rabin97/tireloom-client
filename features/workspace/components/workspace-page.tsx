"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowRight,
  BadgePlus,
  CheckCircle2,
  Layers3,
  ShieldCheck,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarItemButton,
} from "@/components/ui/sidebar";
import { CampaignSummaryCard } from "@/features/campaigns/components/campaign-summary-card";
import { resolveCurrentUserSession } from "@/features/auth/client-session";
import type { AuthSession, CurrentUser } from "@/features/auth/types";
import {
  getOnboardingHref,
  getProductHomeHref,
  getWorkspaceContext,
  hasCompletedOnboarding,
} from "@/features/auth/utils";
import {
  mergeWorkspaceCampaigns,
  readStoredWorkspaceCampaigns,
  updateWorkspaceCampaignStatus,
} from "@/features/workspace/campaign-store";
import {
  buildWorkspaceExperience,
  type WorkspaceBrand,
  type WorkspaceCampaignRecord,
  type WorkspaceExperience,
  type WorkspaceRole,
} from "@/features/workspace/data";
import { cn } from "@/lib/utils";

type WorkspaceState =
  | { status: "loading" }
  | { status: "redirecting" }
  | { status: "unauthenticated" }
  | { status: "creator-blocked" }
  | {
      status: "wrong-workspace";
      expectedHref: string;
      expectedSlug: string;
      workspaceName: string;
    }
  | { status: "error"; message: string }
  | { status: "ready"; session: AuthSession; user: CurrentUser };

type CampaignFilter = "ALL" | "Draft" | "Live";

function getInitials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function statusBadge(status: WorkspaceCampaignRecord["status"]) {
  return (
    <span
      className={cn(
        "rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]",
        status === "Live"
          ? "border-emerald-300/25 bg-emerald-300/10 text-emerald-700 dark:text-emerald-100"
          : "border-slate-200/70 bg-white/80 text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200",
      )}
    >
      {status}
    </span>
  );
}

function WorkspaceAccessState({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <main className="app-shell">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl items-center px-6 py-12 lg:px-8">
        <div className="w-full space-y-8 rounded-[2.2rem] border border-slate-200/70 bg-white/82 p-8 shadow-[0_30px_90px_rgba(2,6,23,0.18)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
            {eyebrow}
          </div>
          <div className="space-y-4">
            <h1 className="font-heading max-w-3xl text-5xl font-semibold tracking-[-0.055em] text-slate-950 dark:text-white sm:text-6xl">
              {title}
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              {description}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">{actions}</div>
        </div>
      </div>
    </main>
  );
}

function WorkspaceBrandSidebar({
  experience,
  activeBrand,
  onSelectBrand,
  workspaceSlug,
}: {
  experience: WorkspaceExperience;
  activeBrand: WorkspaceBrand | null;
  onSelectBrand: (brandId: string) => void;
  workspaceSlug: string;
}) {
  return (
    <Sidebar className="h-fit xl:sticky xl:top-24">
      <SidebarHeader>
        <p className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
          Brands
        </p>
        <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
          Switch client brands quickly and keep campaign work separated cleanly.
        </p>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Agency brands</SidebarGroupLabel>
          <SidebarGroupContent>
            {experience.brands.map((brand) => (
              <SidebarItemButton
                key={brand.id}
                active={activeBrand?.id === brand.id}
                onClick={() => onSelectBrand(brand.id)}
              >
                <div className="flex items-center gap-3">
                  <Avatar className="size-11 bg-white/90 text-slate-950 dark:bg-white/[0.08] dark:text-white">
                    <AvatarFallback>{getInitials(brand.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-lg font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">
                      {brand.name}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {brand.category} • {brand.market}
                    </p>
                  </div>
                </div>
              </SidebarItemButton>
            ))}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <Button
          asChild
          variant="ghost"
          className="w-full justify-start rounded-full border border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
        >
          <Link href={`/workspace/${workspaceSlug}/campaigns/new`}>
            <BadgePlus className="size-4" />
            Add brand campaign
          </Link>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}

function RoleCard({ role }: { role: WorkspaceRole }) {
  return (
    <article className="rounded-[1.7rem] border border-slate-200/70 bg-white/82 p-5 shadow-[0_18px_48px_rgba(2,6,23,0.1)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-heading text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
            {role.title}
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {role.summary}
          </p>
        </div>
        <ShieldCheck className="size-5 text-slate-500 dark:text-slate-300" />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {role.members.map((member) => (
          <span
            key={member}
            className="rounded-full border border-slate-200/70 bg-white/80 px-3 py-1.5 text-xs text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
          >
            {member}
          </span>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {role.permissions.map((permission) => (
          <span
            key={permission}
            className="rounded-full border border-cyan-300/18 bg-cyan-300/10 px-3 py-1.5 text-xs font-medium text-cyan-700 dark:text-cyan-50"
          >
            {permission}
          </span>
        ))}
      </div>
    </article>
  );
}

function WorkspaceReadyView({ user, slug }: { user: CurrentUser; slug: string }) {
  const searchParams = useSearchParams();
  const experience = useMemo(() => buildWorkspaceExperience(user), [user]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [filter, setFilter] = useState<CampaignFilter>("ALL");
  const [activeBrandId, setActiveBrandId] = useState<string>(() => {
    const requestedBrand = searchParams.get("brandId");
    return requestedBrand && experience.brands.some((brand) => brand.id === requestedBrand)
      ? requestedBrand
      : experience.brands[0]?.id ?? "";
  });

  void refreshKey;
  const campaigns = mergeWorkspaceCampaigns(
    experience.baseCampaigns,
    readStoredWorkspaceCampaigns(slug),
  );

  const activeBrand =
    experience.brands.find((brand) => brand.id === activeBrandId) ??
    experience.brands[0] ??
    null;

  const visibleCampaigns = useMemo(() => {
    if (!activeBrand) {
      return [];
    }

    return campaigns.filter((campaign) => {
      if (campaign.brandId !== activeBrand.id) {
        return false;
      }

      return filter === "ALL" ? true : campaign.status === filter;
    });
  }, [activeBrand, campaigns, filter]);

  const visibleRoles = useMemo(() => {
    if (!activeBrand) {
      return [];
    }

    return experience.roles.filter((role) => role.brandId === activeBrand.id);
  }, [activeBrand, experience.roles]);

  return (
    <main className="app-shell min-h-screen">
      <div className="app-shell-overlay" />
      <div className="app-shell-grid" />
      <div className="relative mx-auto w-full max-w-[1440px] px-4 pb-14 pt-6 sm:px-6 lg:px-8">
        <div
          className={cn(
            "grid gap-6",
            experience.canManageMultipleBrands
              ? "xl:grid-cols-[280px_minmax(0,1fr)]"
              : "grid-cols-1",
          )}
        >
          {experience.canManageMultipleBrands ? (
            <WorkspaceBrandSidebar
              experience={experience}
              activeBrand={activeBrand}
              onSelectBrand={setActiveBrandId}
              workspaceSlug={slug}
            />
          ) : null}

          <div className="space-y-6">
            <section className="rounded-[2rem] border border-slate-200/70 bg-white/82 p-6 shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-3">
                  <div className="inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50">
                    {experience.roleLabel}
                  </div>
                  <div>
                    <h1 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">
                      {activeBrand?.name ?? experience.workspaceName}
                    </h1>
                    <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                      {activeBrand?.summary ??
                        "Create campaign drafts, edit them, and launch them from one workspace."}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button
                    asChild
                    variant="ghost"
                    className="rounded-full border border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
                  >
                    <Link href={getProductHomeHref()}>Back to Pulse</Link>
                  </Button>
                  <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
                    <Link
                      href={`/workspace/${slug}/campaigns/new${activeBrand ? `?brandId=${activeBrand.id}` : ""}`}
                    >
                      Create campaign
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {(["ALL", "Draft", "Live"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setFilter(value)}
                    className={cn(
                      "rounded-full border px-4 py-2.5 text-sm transition",
                      filter === value
                        ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50"
                        : "border-slate-200/70 bg-white/80 text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08]",
                    )}
                  >
                    {value === "ALL" ? "All campaigns" : value}
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-5">
              {visibleCampaigns.length ? (
                visibleCampaigns.map((campaign) => (
                  <CampaignSummaryCard
                    key={campaign.id}
                    card={campaign}
                    statusBadge={statusBadge(campaign.status)}
                    footerLabel="Campaign status"
                    footerTitle={campaign.status}
                    footerNote={campaign.updatedAt}
                    secondaryAction={
                      <Button
                        asChild
                        variant="ghost"
                        className="rounded-full border border-slate-200/70 bg-white/84 px-4 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
                      >
                        <Link href={`/workspace/${slug}/campaigns/${campaign.id}/edit`}>
                          Edit campaign
                        </Link>
                      </Button>
                    }
                    primaryAction={
                      campaign.status === "Draft" ? (
                        <Button
                          className="rounded-full bg-white px-5 text-slate-950 hover:bg-cyan-50"
                          onClick={() => {
                            updateWorkspaceCampaignStatus(slug, campaign, "Live");
                            setRefreshKey((current) => current + 1);
                          }}
                        >
                          <CheckCircle2 className="size-4" />
                          Launch campaign
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          className="rounded-full border border-emerald-300/25 bg-emerald-300/10 px-5 text-emerald-700 hover:bg-emerald-300/16 dark:text-emerald-100"
                        >
                          Live now
                        </Button>
                      )
                    }
                  />
                ))
              ) : (
                <div className="rounded-[2rem] border border-slate-200/70 bg-white/82 p-8 text-center shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80">
                    No campaigns here yet
                  </p>
                  <h2 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    Start with a draft and launch it when the brief is ready.
                  </h2>
                  <div className="mt-5">
                    <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
                      <Link
                        href={`/workspace/${slug}/campaigns/new${activeBrand ? `?brandId=${activeBrand.id}` : ""}`}
                      >
                        Create campaign
                      </Link>
                    </Button>
                  </div>
                </div>
              )}
            </section>

            <section className="rounded-[2rem] border border-slate-200/70 bg-white/82 p-6 shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                    Roles and permissions
                  </p>
                  <h2 className="font-heading mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    Keep campaign permissions tied to clear operator roles.
                  </h2>
                </div>

                <Button
                  variant="ghost"
                  className="rounded-full border border-slate-200/70 bg-white/84 text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
                >
                  <Layers3 className="size-4" />
                  Create role
                </Button>
              </div>

              <div className="mt-6 grid gap-4 xl:grid-cols-2">
                {visibleRoles.map((role) => (
                  <RoleCard key={role.id} role={role} />
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

export function WorkspacePage({ slug }: { slug: string }) {
  const router = useRouter();
  const [state, setState] = useState<WorkspaceState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const resolved = await resolveCurrentUserSession();

        if (!resolved) {
          if (active) {
            setState({ status: "unauthenticated" });
          }
          return;
        }

        if (!hasCompletedOnboarding(resolved.user, resolved.user.systemRole)) {
          if (active) {
            setState({ status: "redirecting" });
          }

          router.replace(getOnboardingHref(resolved.user.systemRole));
          return;
        }

        if (resolved.user.systemRole === "CREATOR") {
          if (active) {
            setState({ status: "creator-blocked" });
          }
          return;
        }

        const workspace = getWorkspaceContext(resolved.user);

        if (workspace.slug !== slug) {
          if (active) {
            setState({
              status: "wrong-workspace",
              expectedHref: workspace.href,
              expectedSlug: workspace.slug,
              workspaceName: workspace.name,
            });
          }
          return;
        }

        if (active) {
          setState({
            status: "ready",
            session: resolved.session,
            user: resolved.user,
          });
        }
      } catch (error) {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "We could not open workspace right now. Please try again.",
          });
        }
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [router, slug]);

  if (state.status === "loading") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="Opening workspace..."
        description="We are checking your session and loading the campaign workspace."
        actions={null}
      />
    );
  }

  if (state.status === "redirecting") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="Routing you into onboarding..."
        description="Workspace depends on role context, so we are taking you to the right setup flow first."
        actions={null}
      />
    );
  }

  if (state.status === "unauthenticated") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="Workspace opens after sign-in."
        description="Brand and agency workspaces depend on an authenticated session."
        actions={
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
            <Link href="/login">Sign in</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === "creator-blocked") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="Workspace is currently for brands and agencies."
        description="Creators should use the campaign feed right now. Workspace is reserved for campaign creation, editing, and launch operations."
        actions={
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
            <Link href="/campaigns">Open campaigns</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === "wrong-workspace") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="That workspace slug does not match this account."
        description={`The right workspace for this account is ${state.workspaceName}.`}
        actions={
          <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-cyan-50">
            <Link href={state.expectedHref}>Open correct workspace</Link>
          </Button>
        }
      />
    );
  }

  if (state.status === "error") {
    return (
      <WorkspaceAccessState
        eyebrow="Workspace"
        title="We could not open workspace."
        description={state.message}
        actions={
          <Button
            className="rounded-full bg-white text-slate-950 hover:bg-cyan-50"
            onClick={() => window.location.reload()}
          >
            Try again
          </Button>
        }
      />
    );
  }

  return <WorkspaceReadyView user={state.user} slug={slug} />;
}
