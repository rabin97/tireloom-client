"use client";

import {
  BadgeCheck,
  Bell,
  Building2,
  Check,
  CalendarClock,
  FileSignature,
  KeyRound,
  LockKeyhole,
  Mail,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WORKSPACE_SLUG_REGEX } from "@/features/auth/constants";
import type { CurrentUser } from "@/features/auth/types";
import { getOwnedWorkspace } from "@/features/auth/utils";
import { WorkspaceSectionHeader } from "@/features/workspace/components/workspace-section-header";
import { cn } from "@/lib/utils";
import {
  useGetWorkspaceSettingsQuery,
  useUpdateWorkspaceIdentityMutation,
  useUpdateWorkspaceSettingsMutation,
} from "@/redux/features/workspace/workspaceApi";
import type { WorkspaceNotificationPreferences } from "@/redux/features/workspace/workspaceTypes";

type SettingToggle = {
  id: keyof WorkspaceNotificationPreferences;
  label: string;
  description: string;
  enabled: boolean;
};

type PolicyRow = {
  id: string;
  label: string;
  value: string;
  detail: string;
};

const initialToggles: SettingToggle[] = [
  {
    id: "creatorApprovalAlerts",
    label: "New creator applications",
    description:
      "Notify campaign owners when a creator applies or changes application status.",
    enabled: true,
  },
  {
    id: "messageMentions",
    label: "Messages and mentions",
    description:
      "Send alerts when a teammate, creator, or brand contact needs a response.",
    enabled: true,
  },
  {
    id: "offerContractUpdates",
    label: "Offer and contract movement",
    description:
      "Track counter-offers, signature status, and contract stage changes.",
    enabled: true,
  },
  {
    id: "deliverableReview",
    label: "Deliverable review deadlines",
    description:
      "Warn owners before approval windows close or feedback becomes overdue.",
    enabled: true,
  },
  {
    id: "paymentRiskAlerts",
    label: "Payment and escrow risk",
    description:
      "Flag unfunded work, delayed escrow, and payout-sensitive exceptions.",
    enabled: true,
  },
  {
    id: "premiumIntentTeasers",
    label: "Premium insight teasers",
    description:
      "Show anonymized signals without exposing identity or private details.",
    enabled: true,
  },
  {
    id: "weeklyBrandDigest",
    label: "Weekly workspace digest",
    description: "Send a summary of campaign, creator, and approval movement.",
    enabled: false,
  },
];

type WorkspaceIdentityForm = {
  workspaceName: string;
  workspaceSlug: string;
  workspaceNote: string;
};

type WorkspaceSettingsSnapshot = {
  identity: WorkspaceIdentityForm;
  toggles: WorkspaceNotificationPreferences;
};

const campaignDefaults: PolicyRow[] = [
  {
    id: "application-window",
    label: "Application review window",
    value: "3 business days",
    detail: "Default response SLA for new campaign applications.",
  },
  {
    id: "deliverable-window",
    label: "Deliverable review window",
    value: "14 days",
    detail: "Default approval window before escalation reminders begin.",
  },
  {
    id: "campaign-contact",
    label: "Default campaign owner",
    value: "Workspace owner",
    detail: "Used when a campaign has no assigned operator.",
  },
  {
    id: "usage-rights",
    label: "Usage rights note",
    value: "Set per campaign",
    detail: "Keeps legal and commercial language out of global defaults.",
  },
];

const approvalPolicies: PolicyRow[] = [
  {
    id: "creator-approval",
    label: "Creator approval",
    value: "Manager or above",
    detail: "Campaign operators can shortlist and approve applicants.",
  },
  {
    id: "deliverable-approval",
    label: "Deliverable approval",
    value: "Admin review",
    detail: "Final content approval stays with workspace admins.",
  },
  {
    id: "contract-signoff",
    label: "Contract sign-off",
    value: "Owner required",
    detail: "Sensitive terms require explicit owner confirmation.",
  },
  {
    id: "payment-sensitive-actions",
    label: "Payment-sensitive actions",
    value: "Owner + finance",
    detail: "Escrow release and exception handling remain gated.",
  },
];

const insightTeasers = [
  {
    id: "profile-view",
    label: "Qualified profile activity",
    copy: "A high-fit creator viewed your campaign workspace.",
  },
  {
    id: "intent-signal",
    label: "Intent signal",
    copy: "New intent activity appeared around a campaign category.",
  },
  {
    id: "search-insight",
    label: "Search insight",
    copy: "Workspace visibility increased in a relevant creator search.",
  },
];

function normalizeWorkspaceSlugInput(value: string) {
  return value
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 50);
}

function trimIdentity(identity: WorkspaceIdentityForm): WorkspaceIdentityForm {
  return {
    workspaceName: identity.workspaceName.trim(),
    workspaceSlug: identity.workspaceSlug.trim().toLowerCase(),
    workspaceNote: identity.workspaceNote.trim(),
  };
}

function getOrganizationName(user: CurrentUser) {
  return user.systemRole === "AGENCY"
    ? user.agencyProfile?.agencyName
    : user.brandProfile?.companyName;
}

function isWorkspaceIdentityRole(
  role: CurrentUser["systemRole"],
): role is "BRAND" | "AGENCY" {
  return role === "BRAND" || role === "AGENCY";
}

function buildInitialIdentity(
  user: CurrentUser,
  workspaceSlug: string,
): WorkspaceIdentityForm {
  const workspace = getOwnedWorkspace(user, user.systemRole);
  const organizationName = getOrganizationName(user);
  const workspaceName =
    workspace?.name ||
    organizationName ||
    `${user.firstName} ${user.lastName} workspace`;

  return {
    workspaceName,
    workspaceSlug: workspace?.slug || workspaceSlug,
    workspaceNote:
      (user.systemRole === "AGENCY"
        ? user.agencyProfile?.description
        : user.brandProfile?.description) ??
      "Creator commerce workspace for brand campaigns, contracts, and payouts.",
  };
}

const defaultNotificationPreferences: WorkspaceNotificationPreferences = {
  creatorApprovalAlerts: true,
  messageMentions: true,
  offerContractUpdates: true,
  deliverableReview: true,
  paymentRiskAlerts: true,
  premiumIntentTeasers: true,
  weeklyBrandDigest: false,
};

function applyNotificationPreferences(
  preferences?: Partial<WorkspaceNotificationPreferences>,
) {
  return initialToggles.map((item) => ({
    ...item,
    enabled: preferences?.[item.id] ?? item.enabled,
  }));
}

function togglesToRecord(
  toggles: SettingToggle[],
): WorkspaceNotificationPreferences {
  return {
    ...defaultNotificationPreferences,
    ...Object.fromEntries(toggles.map((item) => [item.id, item.enabled])),
  };
}

function snapshotsMatch(
  snapshot: WorkspaceSettingsSnapshot,
  identity: WorkspaceIdentityForm,
  toggles: SettingToggle[],
) {
  const trimmedIdentity = trimIdentity(identity);
  const nextToggleRecord = togglesToRecord(toggles);

  return (
    snapshot.identity.workspaceName === trimmedIdentity.workspaceName &&
    snapshot.identity.workspaceSlug === trimmedIdentity.workspaceSlug &&
    snapshot.identity.workspaceNote === trimmedIdentity.workspaceNote &&
    (
      Object.keys(
        nextToggleRecord,
      ) as (keyof WorkspaceNotificationPreferences)[]
    ).every((key) => snapshot.toggles[key] === nextToggleRecord[key])
  );
}

function SettingMetric({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
}) {
  return (
    <div className="h-full rounded-[1rem] border border-slate-200/70 bg-white/82 p-3.5 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] sm:p-4">
      <div className="flex items-start gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          <Icon className="size-4" />
        </span>
        <p className="min-w-0 pt-1 text-[0.66rem] font-semibold uppercase leading-4 tracking-[0.16em] text-slate-500 dark:text-slate-400 sm:text-[0.68rem] sm:tracking-[0.18em]">
          {label}
        </p>
      </div>
      <p className="mt-4 text-2xl font-bold text-slate-950 dark:text-white">
        {value}
      </p>
      <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
        {detail}
      </p>
    </div>
  );
}

function ToggleRow({
  item,
  disabled,
  onToggle,
}: {
  item: SettingToggle;
  disabled?: boolean;
  onToggle: (id: keyof WorkspaceNotificationPreferences) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/70 bg-slate-50/78 px-3 py-3 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-950 dark:text-white">
          {item.label}
        </p>
        <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
          {item.description}
        </p>
      </div>
      <button
        type="button"
        aria-pressed={item.enabled}
        disabled={disabled}
        onClick={() => onToggle(item.id)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full border transition",
          disabled && "cursor-not-allowed opacity-60",
          item.enabled
            ? "border-cyan-500 bg-cyan-500"
            : "border-slate-300 bg-slate-200 dark:border-white/10 dark:bg-white/[0.08]",
        )}
      >
        <span
          className={cn(
            "absolute top-1/2 size-4 -translate-y-1/2 rounded-full bg-white shadow-sm transition",
            item.enabled ? "left-6" : "left-1",
          )}
        />
      </button>
    </div>
  );
}

function PolicyCard({ row }: { row: PolicyRow }) {
  return (
    <div className="rounded-xl border border-slate-200/70 bg-slate-50/78 px-3 py-3 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-950 dark:text-white">
            {row.label}
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
            {row.detail}
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-slate-200/70 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200">
          {row.value}
        </span>
      </div>
    </div>
  );
}

function CompactStatusRow({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200/70 bg-slate-50/78 px-3 py-3 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          {label}
        </span>
        <span className="text-xs font-semibold text-slate-950 dark:text-white">
          {value}
        </span>
      </div>
      <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
        {detail}
      </p>
    </div>
  );
}

function InsightTeaser({ item }: { item: (typeof insightTeasers)[number] }) {
  return (
    <div className="rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-3 text-amber-900 dark:border-amber-300/15 dark:bg-amber-300/[0.06] dark:text-amber-100">
      <div className="flex items-start gap-3">
        <LockKeyhole className="mt-0.5 size-4 shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-semibold">{item.label}</p>
          <p className="mt-1 text-xs leading-5 text-amber-800/85 dark:text-amber-100/80">
            {item.copy}
          </p>
        </div>
      </div>
    </div>
  );
}

function AccessSummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/78 px-3 py-3 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-950 dark:text-white">
          {label}
        </p>
      </div>
      <span className="shrink-0 rounded-full border border-slate-200/70 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
        {value}
      </span>
    </div>
  );
}

type WorkspaceSettingsPageProps = {
  user: CurrentUser;
  workspaceSlug: string;
  workspaceId: string | null;
  workspaceRole: string;
  canWrite: boolean;
  onWorkspaceIdentitySaved?: (slug: string) => void;
};

export function WorkspaceSettingsPage(props: WorkspaceSettingsPageProps) {
  const workspaceId = props.workspaceId ?? "";
  const {
    data: settings,
    isLoading,
    isFetching,
    isError,
  } = useGetWorkspaceSettingsQuery(workspaceId, {
    skip: !workspaceId,
  });

  if (!workspaceId) {
    return (
      <section className="flex min-h-0 flex-1 items-center justify-center overflow-auto pb-8">
        <div className="max-w-xl rounded-[1.8rem] border border-slate-200/70 bg-white/84 p-8 text-center shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
          <h1 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
            Workspace settings need a workspace ID.
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Complete workspace onboarding before changing notification
            preferences.
          </p>
        </div>
      </section>
    );
  }

  if (isLoading && !settings) {
    return (
      <section className="flex min-h-0 flex-1 items-center justify-center overflow-auto pb-8">
        <div className="max-w-xl rounded-[1.8rem] border border-slate-200/70 bg-white/84 p-8 text-center shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
          <h1 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
            Loading workspace settings...
          </h1>
        </div>
      </section>
    );
  }

  return (
    <WorkspaceSettingsForm
      key={`${workspaceId}:${settings?.updatedAt ?? "defaults"}`}
      {...props}
      workspaceId={workspaceId}
      notificationPreferences={
        settings?.notificationPreferences ?? defaultNotificationPreferences
      }
      settingsLoadError={isError}
      isSettingsFetching={isFetching}
    />
  );
}

function WorkspaceSettingsForm({
  user,
  workspaceSlug,
  workspaceId,
  workspaceRole,
  canWrite,
  onWorkspaceIdentitySaved,
  notificationPreferences,
  settingsLoadError,
  isSettingsFetching,
}: WorkspaceSettingsPageProps & {
  workspaceId: string;
  notificationPreferences: WorkspaceNotificationPreferences;
  settingsLoadError: boolean;
  isSettingsFetching: boolean;
}) {
  const initialIdentity = useMemo(
    () => buildInitialIdentity(user, workspaceSlug),
    [user, workspaceSlug],
  );
  const [identity, setIdentity] =
    useState<WorkspaceIdentityForm>(initialIdentity);
  const [toggles, setToggles] = useState(() =>
    applyNotificationPreferences(notificationPreferences),
  );
  const [savedSnapshot, setSavedSnapshot] = useState<WorkspaceSettingsSnapshot>(
    () => ({
      identity: trimIdentity(initialIdentity),
      toggles: togglesToRecord(
        applyNotificationPreferences(notificationPreferences),
      ),
    }),
  );
  const [status, setStatus] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [updateWorkspaceIdentity, { isLoading: isSavingIdentity }] =
    useUpdateWorkspaceIdentityMutation();
  const [updateWorkspaceSettings, { isLoading: isSavingSettings }] =
    useUpdateWorkspaceSettingsMutation();
  const isSaving = isSavingIdentity || isSavingSettings;
  const canEditIdentity =
    canWrite && (user.systemRole === "BRAND" || user.systemRole === "AGENCY");
  const hasChanges = !snapshotsMatch(savedSnapshot, identity, toggles);

  function handleToggle(id: keyof WorkspaceNotificationPreferences) {
    if (!canEditIdentity) return;

    setToggles((current) =>
      current.map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item,
      ),
    );
  }

  function handleReset() {
    setIdentity(savedSnapshot.identity);
    setToggles(applyNotificationPreferences(savedSnapshot.toggles));
    setStatus(null);
  }

  async function handleSave() {
    if (!canEditIdentity || isSaving) return;
    if (!isWorkspaceIdentityRole(user.systemRole)) return;

    const nextIdentity = trimIdentity(identity);
    const nextToggles = togglesToRecord(toggles);
    const organizationName =
      getOrganizationName(user)?.trim() || nextIdentity.workspaceName;

    if (nextIdentity.workspaceName.length < 2) {
      setStatus({
        tone: "error",
        message: "Workspace name must be at least 2 characters.",
      });
      return;
    }

    if (!WORKSPACE_SLUG_REGEX.test(nextIdentity.workspaceSlug)) {
      setStatus({
        tone: "error",
        message:
          "Handle must be 3-50 lowercase letters, numbers, or hyphens, and cannot start or end with a hyphen.",
      });
      return;
    }

    try {
      const result = await updateWorkspaceIdentity({
        role: user.systemRole,
        organizationName,
        workspaceName: nextIdentity.workspaceName,
        workspaceSlug: nextIdentity.workspaceSlug,
        workspaceNote: nextIdentity.workspaceNote,
      }).unwrap();

      await updateWorkspaceSettings({
        workspaceId,
        notificationPreferences: nextToggles,
      }).unwrap();

      const savedIdentity = {
        ...nextIdentity,
        workspaceSlug: result.workspace?.slug ?? nextIdentity.workspaceSlug,
        workspaceName: result.workspace?.name ?? nextIdentity.workspaceName,
      };

      setIdentity(savedIdentity);
      setSavedSnapshot({
        identity: savedIdentity,
        toggles: nextToggles,
      });
      setStatus({
        tone: "success",
        message: "Workspace settings saved.",
      });
      onWorkspaceIdentitySaved?.(savedIdentity.workspaceSlug);
    } catch (error) {
      const message =
        (error as { data?: { message?: string }; message?: string })?.data
          ?.message ??
        (error as { message?: string })?.message ??
        "We could not save these settings. Please try again.";
      setStatus({ tone: "error", message });
    }
  }

  return (
    <section className="flex min-h-0 flex-1 overflow-auto pb-8 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="relative w-full pb-8">
        <WorkspaceSectionHeader
          eyebrow="Settings"
          title="Govern the workspace operating layer."
          description="Set notification rules, campaign defaults, approval policy, and owner controls without exposing commercial terms inside the workspace."
          actions={
            <>
              <Button
                type="button"
                variant="ghost"
                disabled={!hasChanges || isSaving}
                onClick={handleReset}
                className="h-9 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
              >
                <UserCheck className="size-4" />
                Reset
              </Button>
              <Button
                type="button"
                disabled={
                  !canEditIdentity ||
                  !hasChanges ||
                  isSaving ||
                  settingsLoadError
                }
                onClick={handleSave}
                className="h-9 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
              >
                <Save className="size-4" />
                {isSaving ? "Saving..." : "Save changes"}
              </Button>
            </>
          }
        />

        {status ? (
          <div
            className={cn(
              "mt-4 rounded-xl border px-4 py-3 text-sm font-medium",
              status.tone === "success"
                ? "border-emerald-300/30 bg-emerald-300/10 text-emerald-800 dark:text-emerald-100"
                : "border-rose-300/30 bg-rose-300/10 text-rose-700 dark:text-rose-100",
            )}
          >
            {status.message}
          </div>
        ) : null}

        {settingsLoadError ? (
          <div className="mt-4 rounded-xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm font-medium text-amber-800 dark:text-amber-100">
            Notification preferences could not be loaded from the server. Try
            again before saving changes.
          </div>
        ) : isSettingsFetching ? (
          <div className="mt-4 rounded-xl border border-slate-200/70 bg-white/70 px-4 py-3 text-sm font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
            Syncing workspace settings...
          </div>
        ) : null}

        <section className="mt-4 grid grid-cols-2 gap-3">
          <SettingMetric
            label="Alerts"
            value={`${toggles.filter((item) => item.enabled).length}`}
            detail="Active workspace rules"
            icon={Bell}
          />
          <SettingMetric
            label="Approvals"
            value="4"
            detail="Governed checkpoints"
            icon={FileSignature}
          />
          <SettingMetric
            label="Review SLA"
            value="3d / 14d"
            detail="Application and deliverable windows"
            icon={CalendarClock}
          />
          <SettingMetric
            label="Terms"
            value="Private"
            detail="Managed by workspace agreement"
            icon={ShieldCheck}
          />
        </section>

        <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <section className="min-w-0 space-y-4">
            <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center gap-2">
                <Building2 className="size-4 text-cyan-700 dark:text-cyan-100" />
                <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                  Workspace identity
                </h2>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Workspace name
                  </span>
                  <Input
                    value={identity.workspaceName}
                    disabled={!canEditIdentity || isSaving}
                    onChange={(event) =>
                      setIdentity((current) => ({
                        ...current,
                        workspaceName: event.target.value,
                      }))
                    }
                    className="h-9 rounded-xl border-slate-200/70 bg-white/90 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Public handle
                  </span>
                  <Input
                    value={`@${identity.workspaceSlug}`}
                    disabled={!canEditIdentity || isSaving}
                    onChange={(event) =>
                      setIdentity((current) => ({
                        ...current,
                        workspaceSlug: normalizeWorkspaceSlugInput(
                          event.target.value,
                        ),
                      }))
                    }
                    className="h-9 rounded-xl border-slate-200/70 bg-white/90 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                  />
                </label>
                <label className="space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Workspace note
                  </span>
                  <Input
                    value={identity.workspaceNote}
                    disabled={!canEditIdentity || isSaving}
                    onChange={(event) =>
                      setIdentity((current) => ({
                        ...current,
                        workspaceNote: event.target.value,
                      }))
                    }
                    className="h-9 rounded-xl border-slate-200/70 bg-white/90 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                  />
                </label>
                {!canEditIdentity ? (
                  <p className="sm:col-span-2 text-xs leading-5 text-amber-700 dark:text-amber-100">
                    Your current workspace role is {workspaceRole}. Ask an
                    owner, admin, or manager to change workspace settings.
                  </p>
                ) : null}
              </div>
            </div>

            <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center gap-2">
                <Bell className="size-4 text-cyan-700 dark:text-cyan-100" />
                <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                  Notification preferences
                </h2>
              </div>
              <div className="mt-4 space-y-2">
                {toggles.map((item) => (
                  <ToggleRow
                    key={item.id}
                    item={item}
                    disabled={!canEditIdentity || isSaving}
                    onToggle={handleToggle}
                  />
                ))}
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
                <div className="flex items-center gap-2">
                  <CalendarClock className="size-4 text-cyan-700 dark:text-cyan-100" />
                  <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                    Campaign defaults
                  </h2>
                </div>
                <div className="mt-4 space-y-2">
                  {campaignDefaults.map((row) => (
                    <PolicyCard key={row.id} row={row} />
                  ))}
                </div>
              </div>

              <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
                <div className="flex items-center gap-2">
                  <FileSignature className="size-4 text-cyan-700 dark:text-cyan-100" />
                  <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                    Approval workflow
                  </h2>
                </div>
                <div className="mt-4 space-y-2">
                  {approvalPolicies.map((row) => (
                    <PolicyCard key={row.id} row={row} />
                  ))}
                </div>
              </div>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-cyan-700 dark:text-cyan-100" />
                <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                  Commercial terms
                </h2>
              </div>
              <div className="mt-4 space-y-2">
                <CompactStatusRow
                  label="Workspace agreement"
                  value="Managed"
                  detail="Pricing, platform terms, and payment commercials stay outside the operational UI."
                />
                <CompactStatusRow
                  label="Escrow policy"
                  value="Per contract"
                  detail="Release rules are governed by the signed offer and review window."
                />
                <CompactStatusRow
                  label="Finance visibility"
                  value="Restricted"
                  detail="Only approved finance roles should see sensitive payout detail."
                />
              </div>
            </div>

            <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center gap-2">
                <KeyRound className="size-4 text-cyan-700 dark:text-cyan-100" />
                <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                  Access guardrails
                </h2>
              </div>
              <div className="mt-4 space-y-2">
                <AccessSummaryRow label="Owner seats" value="1 active" />
                <AccessSummaryRow
                  label="Current role"
                  value={workspaceRole.toLowerCase()}
                />
                <AccessSummaryRow
                  label="Settings access"
                  value={canEditIdentity ? "enabled" : "view only"}
                />
              </div>
            </div>

            <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center gap-2">
                <LockKeyhole className="size-4 text-cyan-700 dark:text-cyan-100" />
                <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                  Locked insight previews
                </h2>
              </div>
              <div className="mt-4 space-y-2">
                {insightTeasers.map((item) => (
                  <InsightTeaser key={item.id} item={item} />
                ))}
              </div>
            </div>

            <div className="rounded-[1rem] border border-amber-300/25 bg-amber-300/10 p-4 text-amber-800 dark:text-amber-100">
              <div className="flex items-start gap-3">
                <SlidersHorizontal className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">Change control</p>
                  <p className="mt-1 text-xs leading-5">
                    Role, approval, and payment-sensitive changes should be
                    reviewed by a workspace owner before launch.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[1rem] border border-emerald-300/25 bg-emerald-300/10 p-4 text-emerald-800 dark:text-emerald-100">
              <div className="flex items-start gap-3">
                <BadgeCheck className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">Workspace healthy</p>
                  <p className="mt-1 text-xs leading-5">
                    Notifications, approval defaults, and owner controls are
                    ready for normal campaign operations.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-4 rounded-[1rem] border border-slate-200/70 bg-white/75 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-950 dark:text-white">
                Owner notifications
              </p>
              <p className="mt-1 inline-flex items-center gap-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
                <Mail className="size-3.5" />
                Workspace changes send confirmation to owner and admin seats.
              </p>
            </div>
            <Button
              variant="ghost"
              className="h-9 rounded-full border border-emerald-300/25 bg-emerald-300/10 px-3 text-xs text-emerald-700 hover:bg-emerald-300/14 dark:text-emerald-100"
            >
              <Check className="size-4" />
              Ready
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
