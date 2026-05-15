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
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WorkspaceSectionHeader } from "@/features/workspace/components/workspace-section-header";
import { cn } from "@/lib/utils";

type SettingToggle = {
  id: string;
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
    id: "creator-approval-alerts",
    label: "New creator applications",
    description: "Notify campaign owners when a creator applies or changes application status.",
    enabled: true,
  },
  {
    id: "message-mentions",
    label: "Messages and mentions",
    description: "Send alerts when a teammate, creator, or brand contact needs a response.",
    enabled: true,
  },
  {
    id: "offer-contract-updates",
    label: "Offer and contract movement",
    description: "Track counter-offers, signature status, and contract stage changes.",
    enabled: true,
  },
  {
    id: "deliverable-review",
    label: "Deliverable review deadlines",
    description: "Warn owners before approval windows close or feedback becomes overdue.",
    enabled: true,
  },
  {
    id: "payment-risk-alerts",
    label: "Payment and escrow risk",
    description: "Flag unfunded work, delayed escrow, and payout-sensitive exceptions.",
    enabled: true,
  },
  {
    id: "premium-intent-teasers",
    label: "Premium insight teasers",
    description: "Show anonymized signals without exposing identity or private details.",
    enabled: true,
  },
  {
    id: "weekly-brand-digest",
    label: "Weekly workspace digest",
    description: "Send a summary of campaign, creator, and approval movement.",
    enabled: false,
  },
];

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

function SettingMetric({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof Settings;
}) {
  return (
    <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center justify-between gap-3">
        <span className="flex size-9 items-center justify-center rounded-md bg-slate-100 text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
          <Icon className="size-4" />
        </span>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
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
  onToggle,
}: {
  item: SettingToggle;
  onToggle: (id: string) => void;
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
        onClick={() => onToggle(item.id)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full border transition",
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

function InsightTeaser({
  item,
}: {
  item: (typeof insightTeasers)[number];
}) {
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

function AccessSummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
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

export function WorkspaceSettingsPage() {
  const [toggles, setToggles] = useState(initialToggles);

  function handleToggle(id: string) {
    setToggles((current) =>
      current.map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item,
      ),
    );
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
                variant="ghost"
                className="h-9 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
              >
                <UserCheck className="size-4" />
                Owner review
              </Button>
              <Button className="h-9 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100">
                <Save className="size-4" />
                Save changes
              </Button>
            </>
          }
        />

        <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
                    defaultValue="Tierloom Agency Studio"
                    className="h-9 rounded-xl border-slate-200/70 bg-white/90 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Public handle
                  </span>
                  <Input
                    defaultValue="@tierloom-studio"
                    className="h-9 rounded-xl border-slate-200/70 bg-white/90 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                  />
                </label>
                <label className="space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Workspace note
                  </span>
                  <Input
                    defaultValue="Creator commerce workspace for brand campaigns, contracts, and payouts."
                    className="h-9 rounded-xl border-slate-200/70 bg-white/90 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                  />
                </label>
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
                  <ToggleRow key={item.id} item={item} onToggle={handleToggle} />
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
                <AccessSummaryRow label="Admin seats" value="2 active" />
                <AccessSummaryRow label="Pending invites" value="1 review" />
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
                    Notifications, approval defaults, and owner controls are ready
                    for normal campaign operations.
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
