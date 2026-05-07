"use client";

import {
  BadgeCheck,
  Bell,
  Building2,
  Check,
  ChevronRight,
  CreditCard,
  KeyRound,
  Link2,
  LockKeyhole,
  Mail,
  PlugZap,
  Save,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  UsersRound,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type SettingToggle = {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
};

type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: string;
  access: "Owner" | "Admin" | "Manager" | "Viewer";
  status: "Active" | "Pending";
};

const initialToggles: SettingToggle[] = [
  {
    id: "creator-approval-alerts",
    label: "Creator approval alerts",
    description: "Notify the team when a creator is ready for review.",
    enabled: true,
  },
  {
    id: "payment-risk-alerts",
    label: "Payment risk alerts",
    description: "Flag unfunded contracts and delayed escrow release windows.",
    enabled: true,
  },
  {
    id: "weekly-brand-digest",
    label: "Weekly brand digest",
    description: "Send a summary of campaign, creator, and payout movement.",
    enabled: false,
  },
  {
    id: "premium-signal-routing",
    label: "Premium signal routing",
    description: "Route high-intent creator signals into priority workspace views.",
    enabled: true,
  },
];

const teamMembers: TeamMember[] = [
  {
    id: "team-priya",
    name: "Priya Shah",
    email: "priya@tierloom.demo",
    role: "Workspace lead",
    access: "Owner",
    status: "Active",
  },
  {
    id: "team-maya",
    name: "Maya Chen",
    email: "maya@tierloom.demo",
    role: "Campaign manager",
    access: "Admin",
    status: "Active",
  },
  {
    id: "team-arjun",
    name: "Arjun Mehta",
    email: "arjun@tierloom.demo",
    role: "Finance ops",
    access: "Manager",
    status: "Active",
  },
  {
    id: "team-ellis",
    name: "Ellis Brown",
    email: "ellis@tierloom.demo",
    role: "Brand reviewer",
    access: "Viewer",
    status: "Pending",
  },
];

const integrations = [
  {
    id: "razorpay",
    label: "Razorpay",
    detail: "Payments and escrow collection",
    status: "Connected",
  },
  {
    id: "google-drive",
    label: "Google Drive",
    detail: "Deliverable storage and proof folders",
    status: "Ready",
  },
  {
    id: "slack",
    label: "Slack",
    detail: "Campaign and payout notifications",
    status: "Not connected",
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

function TeamMemberRow({ member }: { member: TeamMember }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200/70 bg-slate-50/78 px-3 py-3 dark:border-white/10 dark:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-slate-950 dark:text-white">
            {member.name}
          </p>
          <span
            className={cn(
              "rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
              member.status === "Active"
                ? "border-emerald-300/25 bg-emerald-300/10 text-emerald-700 dark:text-emerald-100"
                : "border-amber-300/30 bg-amber-300/14 text-amber-700 dark:text-amber-100",
            )}
          >
            {member.status}
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {member.email} | {member.role}
        </p>
      </div>
      <Button
        variant="ghost"
        className="h-8 justify-between rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1] sm:w-32"
      >
        {member.access}
        <ChevronRight className="size-3.5" />
      </Button>
    </div>
  );
}

function IntegrationRow({
  item,
}: {
  item: (typeof integrations)[number];
}) {
  const connected = item.status === "Connected";

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/70 bg-slate-50/78 px-3 py-3 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-md",
            connected
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-300/10 dark:text-emerald-100"
              : "bg-slate-100 text-slate-600 dark:bg-white/[0.07] dark:text-slate-300",
          )}
        >
          {connected ? <Check className="size-4" /> : <PlugZap className="size-4" />}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-950 dark:text-white">
            {item.label}
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
            {item.detail}
          </p>
        </div>
      </div>
      <span className="shrink-0 rounded-full border border-slate-200/70 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
        {item.status}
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
        <section className="rounded-[1.4rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/18 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-50">
                <Settings className="size-3.5" />
                Settings
              </div>
              <h1 className="font-heading mt-4 text-3xl font-semibold tracking-[-0.045em] text-slate-950 dark:text-white sm:text-4xl">
                Configure the workspace operating layer.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                Manage identity, access, notifications, billing defaults,
                security posture, and connected tools from one place.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="ghost"
                className="h-9 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
              >
                <ShieldCheck className="size-4" />
                Audit log
              </Button>
              <Button className="h-9 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100">
                <Save className="size-4" />
                Save changes
              </Button>
            </div>
          </div>
        </section>

        <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SettingMetric
            label="Members"
            value={`${teamMembers.length}`}
            detail="Workspace access seats"
            icon={UsersRound}
          />
          <SettingMetric
            label="Alerts"
            value={`${toggles.filter((item) => item.enabled).length}`}
            detail="Enabled notification rules"
            icon={Bell}
          />
          <SettingMetric
            label="Security"
            value="MFA"
            detail="Required for admins"
            icon={LockKeyhole}
          />
          <SettingMetric
            label="Billing"
            value="5% / 10%"
            detail="Brand fee and creator fee"
            icon={CreditCard}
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
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <UsersRound className="size-4 text-cyan-700 dark:text-cyan-100" />
                  <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                    Team access
                  </h2>
                </div>
                <Button
                  variant="ghost"
                  className="h-8 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
                >
                  Invite
                </Button>
              </div>
              <div className="mt-4 space-y-2">
                {teamMembers.map((member) => (
                  <TeamMemberRow key={member.id} member={member} />
                ))}
              </div>
            </div>

            <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center gap-2">
                <Bell className="size-4 text-cyan-700 dark:text-cyan-100" />
                <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                  Notifications
                </h2>
              </div>
              <div className="mt-4 space-y-2">
                {toggles.map((item) => (
                  <ToggleRow key={item.id} item={item} onToggle={handleToggle} />
                ))}
              </div>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center gap-2">
                <CreditCard className="size-4 text-cyan-700 dark:text-cyan-100" />
                <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                  Billing defaults
                </h2>
              </div>
              <div className="mt-4 space-y-2">
                {[
                  ["Brand fee", "5% added to deal value"],
                  ["Creator fee", "10% deducted from payout"],
                  ["Escrow release", "After approval window"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-slate-200/70 bg-slate-50/78 px-3 py-3 dark:border-white/10 dark:bg-white/[0.03]"
                  >
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {label}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center gap-2">
                <KeyRound className="size-4 text-cyan-700 dark:text-cyan-100" />
                <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                  Security
                </h2>
              </div>
              <div className="mt-4 space-y-2">
                {[
                  ["Admin MFA", "Required"],
                  ["Session timeout", "12 hours"],
                  ["Invite expiry", "7 days"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/78 px-3 py-3 dark:border-white/10 dark:bg-white/[0.03]"
                  >
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {label}
                    </span>
                    <span className="text-xs font-semibold text-slate-950 dark:text-white">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center gap-2">
                <Link2 className="size-4 text-cyan-700 dark:text-cyan-100" />
                <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                  Integrations
                </h2>
              </div>
              <div className="mt-4 space-y-2">
                {integrations.map((item) => (
                  <IntegrationRow key={item.id} item={item} />
                ))}
              </div>
            </div>

            <div className="rounded-[1rem] border border-amber-300/25 bg-amber-300/10 p-4 text-amber-800 dark:text-amber-100">
              <div className="flex items-start gap-3">
                <SlidersHorizontal className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">Change control</p>
                  <p className="mt-1 text-xs leading-5">
                    Role, billing, and security changes should be reviewed by a
                    workspace owner before launch.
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
                    Payments, access, and notification defaults are ready for
                    normal campaign operations.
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
