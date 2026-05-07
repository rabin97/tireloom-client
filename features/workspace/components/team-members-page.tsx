"use client";

import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Clock3,
  FileSignature,
  Filter,
  KeyRound,
  Mail,
  MessageSquareMore,
  Search,
  ShieldCheck,
  UserPlus,
  UsersRound,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type SystemRole = "CREATOR" | "BRAND" | "AGENCY" | "ADMIN" | "MODERATOR" | "VIEWER";
type WorkspaceRole = "OWNER" | "ADMIN" | "MANAGER" | "ANALYST" | "MEMBER" | "GUEST";
type MemberAccess = WorkspaceRole;
type MemberStatus = "ACTIVE" | "PENDING" | "LIMITED";
type MemberFilter = MemberAccess | MemberStatus | "ALL";
type PermissionLevel = "none" | "view" | "edit" | "admin";
type PermissionAction =
  | "CAMPAIGN_VIEW"
  | "CAMPAIGN_CREATE"
  | "CAMPAIGN_EDIT"
  | "APPLICATION_REVIEW"
  | "DEAL_VIEW"
  | "DEAL_SIGN_CONTRACT"
  | "PAYMENT_VIEW"
  | "PAYMENT_RELEASE"
  | "ANALYTICS_VIEW_WORKSPACE"
  | "TEAM_INVITE"
  | "TEAM_CHANGE_ROLE"
  | "ADMIN_AUDIT_VIEW";
type PermissionModuleId =
  | "campaigns"
  | "creatorShortlist"
  | "brandRecords"
  | "contracts"
  | "wallet"
  | "settings";

type WorkspaceMember = {
  id: string;
  name: string;
  email: string;
  systemRole: SystemRole;
  role: string;
  access: MemberAccess;
  customRoleId?: string;
  groupIds: string[];
  status: MemberStatus;
  focus: string;
  campaigns: number;
  brands: number;
  approvals: number;
  lastActive: string;
  workload: number;
  permissions: string[];
  nextAction: string;
};

type PermissionModule = {
  id: PermissionModuleId;
  label: string;
  description: string;
  icon: typeof BriefcaseBusiness;
  sensitive?: boolean;
};

type PermissionMatrix = Record<string, Record<PermissionModuleId, PermissionLevel>>;

type Role = {
  id: string;
  name: string;
  displayName: string;
  description: string;
  isSystem: boolean;
  isDefault: boolean;
  workspaceRole: WorkspaceRole;
};

type Group = {
  id: string;
  name: string;
  description: string;
  roleId: string;
  memberIds: string[];
};

type AuditLog = {
  id: string;
  actor: string;
  action: string;
  target: string;
  createdAt: string;
  detail: string;
};

const memberFilters: { value: MemberFilter; label: string }[] = [
  { value: "ALL", label: "All members" },
  { value: "OWNER", label: "Owners" },
  { value: "ADMIN", label: "Admins" },
  { value: "MANAGER", label: "Managers" },
  { value: "ANALYST", label: "Analysts" },
  { value: "MEMBER", label: "Members" },
  { value: "GUEST", label: "Guests" },
  { value: "PENDING", label: "Pending" },
  { value: "LIMITED", label: "Limited" },
];

const members: WorkspaceMember[] = [
  {
    id: "member-priya",
    name: "Priya Shah",
    email: "priya@tierloom.demo",
    systemRole: "AGENCY",
    role: "Workspace lead",
    access: "OWNER",
    customRoleId: "role-agency-owner",
    groupIds: ["group-leadership", "group-finance"],
    status: "ACTIVE",
    focus: "Brand relationships and approvals",
    campaigns: 8,
    brands: 5,
    approvals: 14,
    lastActive: "Now",
    workload: 82,
    permissions: ["Billing", "Contracts", "Team access"],
    nextAction: "Review high-value payout release",
  },
  {
    id: "member-maya",
    name: "Maya Chen",
    email: "maya@tierloom.demo",
    systemRole: "AGENCY",
    role: "Campaign manager",
    access: "ADMIN",
    customRoleId: "role-campaign-admin",
    groupIds: ["group-campaign-ops"],
    status: "ACTIVE",
    focus: "Creator shortlist and campaign operations",
    campaigns: 6,
    brands: 3,
    approvals: 21,
    lastActive: "12m ago",
    workload: 76,
    permissions: ["Campaigns", "Creators", "Contracts"],
    nextAction: "Assign GlowLab shortlist review",
  },
  {
    id: "member-arjun",
    name: "Arjun Mehta",
    email: "arjun@tierloom.demo",
    systemRole: "AGENCY",
    role: "Finance ops",
    access: "MANAGER",
    customRoleId: "role-finance-manager",
    groupIds: ["group-finance"],
    status: "ACTIVE",
    focus: "Escrow, payout, and fee reconciliation",
    campaigns: 4,
    brands: 4,
    approvals: 8,
    lastActive: "1h ago",
    workload: 61,
    permissions: ["Wallet", "Payouts", "Contracts"],
    nextAction: "Confirm Northline payment schedule",
  },
  {
    id: "member-ellis",
    name: "Ellis Brown",
    email: "ellis@tierloom.demo",
    systemRole: "BRAND",
    role: "Brand reviewer",
    access: "GUEST",
    customRoleId: "role-brand-reviewer",
    groupIds: ["group-brand-review"],
    status: "PENDING",
    focus: "Creative feedback and asset review",
    campaigns: 2,
    brands: 1,
    approvals: 0,
    lastActive: "Invite sent",
    workload: 18,
    permissions: ["Review only", "No billing"],
    nextAction: "Accept invite before Luma review",
  },
  {
    id: "member-noah",
    name: "Noah Grant",
    email: "noah@tierloom.demo",
    systemRole: "AGENCY",
    role: "Client success",
    access: "MANAGER",
    customRoleId: "role-brand-manager",
    groupIds: ["group-brand-ops"],
    status: "LIMITED",
    focus: "At-risk brand recovery",
    campaigns: 3,
    brands: 2,
    approvals: 5,
    lastActive: "Yesterday",
    workload: 43,
    permissions: ["Brand records", "Messaging"],
    nextAction: "Recover Fieldwork feedback loop",
  },
];

const roles: Role[] = [
  {
    id: "role-agency-owner",
    name: "agency_owner",
    displayName: "Agency owner",
    description: "Full workspace control including billing, team access, contracts, and payouts.",
    isSystem: true,
    isDefault: true,
    workspaceRole: "OWNER",
  },
  {
    id: "role-campaign-admin",
    name: "campaign_admin",
    displayName: "Campaign admin",
    description: "Runs campaign boards, creator shortlists, applications, and contract handoffs.",
    isSystem: false,
    isDefault: false,
    workspaceRole: "ADMIN",
  },
  {
    id: "role-finance-manager",
    name: "finance_manager",
    displayName: "Finance manager",
    description: "Manages wallet visibility, escrow checks, payout release prep, and contract values.",
    isSystem: false,
    isDefault: false,
    workspaceRole: "MANAGER",
  },
  {
    id: "role-brand-reviewer",
    name: "brand_reviewer",
    displayName: "Brand reviewer",
    description: "Scoped review access for deliverables, applications, and brand-facing notes.",
    isSystem: false,
    isDefault: false,
    workspaceRole: "GUEST",
  },
];

const permissionActions: {
  action: PermissionAction;
  label: string;
  resourceType: string;
}[] = [
  { action: "CAMPAIGN_VIEW", label: "View campaigns", resourceType: "CAMPAIGN" },
  { action: "CAMPAIGN_CREATE", label: "Create campaigns", resourceType: "CAMPAIGN" },
  { action: "CAMPAIGN_EDIT", label: "Edit campaigns", resourceType: "CAMPAIGN" },
  { action: "APPLICATION_REVIEW", label: "Review applications", resourceType: "APPLICATION" },
  { action: "DEAL_VIEW", label: "View deals", resourceType: "DEAL" },
  { action: "DEAL_SIGN_CONTRACT", label: "Sign contracts", resourceType: "DEAL" },
  { action: "PAYMENT_VIEW", label: "View payments", resourceType: "PAYMENT" },
  { action: "PAYMENT_RELEASE", label: "Release payments", resourceType: "PAYMENT" },
  { action: "ANALYTICS_VIEW_WORKSPACE", label: "Workspace analytics", resourceType: "ANALYTICS" },
  { action: "TEAM_INVITE", label: "Invite team", resourceType: "TEAM" },
  { action: "TEAM_CHANGE_ROLE", label: "Change roles", resourceType: "TEAM" },
  { action: "ADMIN_AUDIT_VIEW", label: "View audit logs", resourceType: "ADMIN" },
];

const rolePermissionDefaults: Record<string, PermissionAction[]> = {
  "role-agency-owner": permissionActions.map((item) => item.action),
  "role-campaign-admin": [
    "CAMPAIGN_VIEW",
    "CAMPAIGN_CREATE",
    "CAMPAIGN_EDIT",
    "APPLICATION_REVIEW",
    "DEAL_VIEW",
    "DEAL_SIGN_CONTRACT",
    "ANALYTICS_VIEW_WORKSPACE",
    "TEAM_INVITE",
  ],
  "role-finance-manager": [
    "CAMPAIGN_VIEW",
    "DEAL_VIEW",
    "DEAL_SIGN_CONTRACT",
    "PAYMENT_VIEW",
    "PAYMENT_RELEASE",
    "ANALYTICS_VIEW_WORKSPACE",
  ],
  "role-brand-reviewer": [
    "CAMPAIGN_VIEW",
    "APPLICATION_REVIEW",
    "DEAL_VIEW",
  ],
};

const groups: Group[] = [
  {
    id: "group-leadership",
    name: "Leadership",
    description: "Workspace owners and senior operators.",
    roleId: "role-agency-owner",
    memberIds: ["member-priya"],
  },
  {
    id: "group-campaign-ops",
    name: "Campaign ops",
    description: "Operators who manage campaigns, creators, and applications.",
    roleId: "role-campaign-admin",
    memberIds: ["member-maya"],
  },
  {
    id: "group-finance",
    name: "Finance",
    description: "Finance users who watch escrow, contract value, and payout state.",
    roleId: "role-finance-manager",
    memberIds: ["member-priya", "member-arjun"],
  },
  {
    id: "group-brand-review",
    name: "Brand reviewers",
    description: "External or client-side reviewers with scoped visibility.",
    roleId: "role-brand-reviewer",
    memberIds: ["member-ellis"],
  },
  {
    id: "group-brand-ops",
    name: "Brand ops",
    description: "Relationship owners for brand records and recovery workflows.",
    roleId: "role-campaign-admin",
    memberIds: ["member-noah"],
  },
];

const auditLogs: AuditLog[] = [
  {
    id: "audit-1",
    actor: "Priya Shah",
    action: "TEAM_CHANGE_ROLE",
    target: "Arjun Mehta",
    createdAt: "Today, 10:42",
    detail: "Changed workspace role to MANAGER and enabled payment release review.",
  },
  {
    id: "audit-2",
    actor: "Maya Chen",
    action: "TEAM_INVITE",
    target: "Ellis Brown",
    createdAt: "Yesterday, 16:10",
    detail: "Invited brand reviewer as GUEST for Luma Linen review access.",
  },
  {
    id: "audit-3",
    actor: "Priya Shah",
    action: "ADMIN_AUDIT_VIEW",
    target: "Workspace audit log",
    createdAt: "May 6, 09:15",
    detail: "Reviewed wallet and contract permission changes before payout release.",
  },
];

const permissionModules: PermissionModule[] = [
  {
    id: "campaigns",
    label: "Campaigns",
    description: "Create, publish, and manage campaign boards.",
    icon: BriefcaseBusiness,
  },
  {
    id: "creatorShortlist",
    label: "Creator shortlist",
    description: "Review creators, shortlist fits, and assign outreach.",
    icon: UsersRound,
  },
  {
    id: "brandRecords",
    label: "Brand records",
    description: "Edit brand relationship notes, health, and owners.",
    icon: Building2,
  },
  {
    id: "contracts",
    label: "Contracts",
    description: "Draft contracts, review terms, and approve lifecycle changes.",
    icon: FileSignature,
    sensitive: true,
  },
  {
    id: "wallet",
    label: "Wallet & payouts",
    description: "View escrow, fees, and release payout actions.",
    icon: Wallet,
    sensitive: true,
  },
  {
    id: "settings",
    label: "Settings",
    description: "Manage workspace identity, integrations, and team access.",
    icon: KeyRound,
    sensitive: true,
  },
];

const permissionLevelLabels: Record<PermissionLevel, string> = {
  none: "None",
  view: "View",
  edit: "Edit",
  admin: "Admin",
};

const permissionLevelClasses: Record<PermissionLevel, string> = {
  none: "border-slate-200 bg-slate-50 text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400",
  view: "border-cyan-300/25 bg-cyan-300/10 text-cyan-700 dark:text-cyan-100",
  edit: "border-violet-300/25 bg-violet-300/12 text-violet-700 dark:text-violet-100",
  admin: "border-emerald-300/25 bg-emerald-300/10 text-emerald-700 dark:text-emerald-100",
};

function permissionsForAccess(access: MemberAccess): Record<PermissionModuleId, PermissionLevel> {
  if (access === "OWNER") {
    return {
      campaigns: "admin",
      creatorShortlist: "admin",
      brandRecords: "admin",
      contracts: "admin",
      wallet: "admin",
      settings: "admin",
    };
  }

  if (access === "ADMIN") {
    return {
      campaigns: "admin",
      creatorShortlist: "admin",
      brandRecords: "edit",
      contracts: "edit",
      wallet: "view",
      settings: "view",
    };
  }

  if (access === "MANAGER") {
    return {
      campaigns: "edit",
      creatorShortlist: "edit",
      brandRecords: "edit",
      contracts: "view",
      wallet: "view",
      settings: "none",
    };
  }

  if (access === "ANALYST") {
    return {
      campaigns: "view",
      creatorShortlist: "view",
      brandRecords: "view",
      contracts: "view",
      wallet: "view",
      settings: "none",
    };
  }

  if (access === "MEMBER") {
    return {
      campaigns: "view",
      creatorShortlist: "edit",
      brandRecords: "view",
      contracts: "view",
      wallet: "none",
      settings: "none",
    };
  }

  return {
    campaigns: "view",
    creatorShortlist: "view",
    brandRecords: "view",
    contracts: "view",
    wallet: "none",
    settings: "none",
  };
}

function buildInitialPermissions(): PermissionMatrix {
  return Object.fromEntries(
    members.map((member) => [
      member.id,
      member.status === "PENDING"
        ? {
            campaigns: "none",
            creatorShortlist: "none",
            brandRecords: "none",
            contracts: "none",
            wallet: "none",
            settings: "none",
          }
        : permissionsForAccess(member.access),
    ]),
  ) as PermissionMatrix;
}

const accessLabels: Record<MemberAccess, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  MANAGER: "Manager",
  ANALYST: "Analyst",
  MEMBER: "Member",
  GUEST: "Guest",
};

const statusLabels: Record<MemberStatus, string> = {
  ACTIVE: "Active",
  PENDING: "Pending",
  LIMITED: "Limited",
};

const accessClasses: Record<MemberAccess, string> = {
  OWNER:
    "border-cyan-300/25 bg-cyan-300/12 text-cyan-700 dark:text-cyan-100",
  ADMIN:
    "border-emerald-300/25 bg-emerald-300/10 text-emerald-700 dark:text-emerald-100",
  MANAGER:
    "border-violet-300/25 bg-violet-300/12 text-violet-700 dark:text-violet-100",
  ANALYST:
    "border-amber-300/30 bg-amber-300/14 text-amber-700 dark:text-amber-100",
  MEMBER:
    "border-slate-300/60 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300",
  GUEST:
    "border-slate-300/60 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300",
};

const statusClasses: Record<MemberStatus, string> = {
  ACTIVE:
    "border-emerald-300/25 bg-emerald-300/10 text-emerald-700 dark:text-emerald-100",
  PENDING:
    "border-amber-300/30 bg-amber-300/14 text-amber-700 dark:text-amber-100",
  LIMITED:
    "border-rose-300/25 bg-rose-300/12 text-rose-700 dark:text-rose-100",
};

function getInitials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function matchesMember(member: WorkspaceMember, filter: MemberFilter, query: string) {
  const filterMatch =
    filter === "ALL" || member.access === filter || member.status === filter;

  if (!filterMatch) {
    return false;
  }

  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return true;
  }

  return [
    member.name,
    member.email,
    member.role,
    member.focus,
    member.nextAction,
    ...member.permissions,
  ].some((value) => value.toLowerCase().includes(normalizedQuery));
}

function TeamMetric({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof UsersRound;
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

function WorkloadBar({ value }: { value: number }) {
  const heavy = value >= 75;

  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600 dark:text-slate-300">
          Workload
        </span>
        <span className="font-semibold text-slate-950 dark:text-white">
          {value}%
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
        <div
          className={cn(
            "h-full rounded-full",
            heavy ? "bg-amber-500 dark:bg-amber-300" : "bg-cyan-500 dark:bg-cyan-300",
          )}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function PermissionPill({ level }: { level: PermissionLevel }) {
  return (
    <span
      className={cn(
        "rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
        permissionLevelClasses[level],
      )}
    >
      {permissionLevelLabels[level]}
    </span>
  );
}

function RoleManager({
  rolesList,
  selectedRoleId,
  rolePermissions,
  onSelectRole,
}: {
  rolesList: Role[];
  selectedRoleId: string;
  rolePermissions: Record<string, PermissionAction[]>;
  onSelectRole: (roleId: string) => void;
}) {
  return (
    <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center gap-2">
        <ShieldCheck className="size-4 text-cyan-700 dark:text-cyan-100" />
        <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
          RoleManager
        </h2>
      </div>
      <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
        Mirrors the server Role model: name, displayName, isSystem,
        isDefault, and RolePermission actions.
      </p>
      <div className="mt-4 grid gap-2 md:grid-cols-2">
        {rolesList.map((role) => {
          const active = selectedRoleId === role.id;
          const permissionCount = rolePermissions[role.id]?.length ?? 0;

          return (
            <button
              key={role.id}
              type="button"
              onClick={() => onSelectRole(role.id)}
              className={cn(
                "rounded-xl border p-3 text-left transition",
                active
                  ? "border-cyan-300/30 bg-cyan-300/12"
                  : "border-slate-200/70 bg-slate-50/70 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]",
              )}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-slate-950 dark:text-white">
                  {role.displayName}
                </span>
                <span
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
                    accessClasses[role.workspaceRole],
                  )}
                >
                  {accessLabels[role.workspaceRole]}
                </span>
                {role.isSystem ? (
                  <span className="rounded-full border border-amber-300/30 bg-amber-300/14 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-100">
                    System
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {role.name} | {permissionCount} actions
              </p>
              <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
                {role.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PermissionMatrix({
  selectedRole,
  rolePermissions,
  onToggleAction,
}: {
  selectedRole: Role;
  rolePermissions: PermissionAction[];
  onToggleAction: (action: PermissionAction) => void;
}) {
  return (
    <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-cyan-700 dark:text-cyan-100" />
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
              PermissionMatrix
            </h2>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
            RolePermission action matrix for {selectedRole.displayName}.
          </p>
        </div>
        <span className="rounded-full border border-slate-200/70 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
          {rolePermissions.length} enabled
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200/70 dark:border-white/10">
        <div className="grid grid-cols-[minmax(12rem,1fr)_8rem_5rem] bg-slate-100 px-3 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:bg-white/[0.06] dark:text-slate-400">
          <span>Action</span>
          <span>Resource</span>
          <span className="text-right">Allow</span>
        </div>
        <div className="divide-y divide-slate-200/70 dark:divide-white/10">
          {permissionActions.map((item) => {
            const enabled = rolePermissions.includes(item.action);

            return (
              <div
                key={item.action}
                className="grid grid-cols-[minmax(12rem,1fr)_8rem_5rem] items-center px-3 py-2 text-sm"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-slate-950 dark:text-white">
                    {item.label}
                  </span>
                  <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                    {item.action}
                  </span>
                </span>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {item.resourceType}
                </span>
                <button
                  type="button"
                  aria-pressed={enabled}
                  aria-label={`${enabled ? "Disable" : "Enable"} ${item.label}`}
                  onClick={() => onToggleAction(item.action)}
                  className={cn(
                    "ml-auto relative h-6 w-11 rounded-full border transition",
                    enabled
                      ? "border-cyan-500 bg-cyan-500"
                      : "border-slate-300 bg-slate-200 dark:border-white/10 dark:bg-white/[0.08]",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-1/2 size-4 -translate-y-1/2 rounded-full bg-white shadow-sm transition",
                      enabled ? "left-6" : "left-1",
                    )}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function UserPermissions({
  membersList,
  selectedMember,
  permissions,
  onSelectMember,
  onPermissionChange,
}: {
  membersList: WorkspaceMember[];
  selectedMember: WorkspaceMember;
  permissions: Record<PermissionModuleId, PermissionLevel>;
  onSelectMember: (memberId: string) => void;
  onPermissionChange: (moduleId: PermissionModuleId, level: PermissionLevel) => void;
}) {
  const enabledCount = Object.values(permissions).filter((level) => level !== "none").length;
  const sensitiveCount = permissionModules.filter(
    (module) => module.sensitive && permissions[module.id] !== "none",
  ).length;

  return (
    <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
        <aside className="w-full xl:w-72">
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-cyan-700 dark:text-cyan-100" />
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
              UserPermissions
            </h2>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
            Select a member, then set module-level access for the workspace.
          </p>

          <div className="mt-4 space-y-2">
            {membersList.map((member) => {
              const active = selectedMember.id === member.id;

              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => onSelectMember(member.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition",
                    active
                      ? "border-cyan-300/30 bg-cyan-300/12"
                      : "border-slate-200/70 bg-slate-50/70 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]",
                  )}
                >
                  <Avatar className="size-8 border border-slate-200/70 bg-white text-slate-950 dark:border-white/10 dark:bg-white/[0.08] dark:text-white">
                    <AvatarFallback className="text-xs font-semibold">
                      {getInitials(member.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-slate-950 dark:text-white">
                      {member.name}
                    </span>
                    <span className="block truncate text-[0.68rem] text-slate-500 dark:text-slate-400">
                      {accessLabels[member.access]} | {statusLabels[member.status]}
                    </span>
                  </span>
                  {active ? <CheckCircle2 className="size-4 text-cyan-700 dark:text-cyan-100" /> : null}
                </button>
              );
            })}
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                  {selectedMember.name}
                </h3>
                <span
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
                    accessClasses[selectedMember.access],
                  )}
                >
                  {accessLabels[selectedMember.access]}
                </span>
              </div>
              <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                {enabledCount} modules enabled | {sensitiveCount} sensitive modules visible
              </p>
            </div>
            <Button
              size="sm"
              className="h-8 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            >
              Save permissions
            </Button>
          </div>

          <div className="mt-4 grid gap-3">
            {permissionModules.map((module) => {
              const Icon = module.icon;
              const currentLevel = permissions[module.id];

              return (
                <div
                  key={module.id}
                  className="rounded-xl border border-slate-200/70 bg-slate-50/78 p-3 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-white text-slate-700 shadow-sm dark:bg-white/[0.07] dark:text-slate-200">
                        <Icon className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-slate-950 dark:text-white">
                            {module.label}
                          </p>
                          {module.sensitive ? (
                            <span className="rounded-full border border-amber-300/30 bg-amber-300/14 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-100">
                              Sensitive
                            </span>
                          ) : null}
                          <PermissionPill level={currentLevel} />
                        </div>
                        <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                          {module.description}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-1 rounded-full border border-slate-200/70 bg-white/84 p-1 dark:border-white/10 dark:bg-white/[0.05] lg:w-[18rem]">
                      {(["none", "view", "edit", "admin"] as PermissionLevel[]).map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => onPermissionChange(module.id, level)}
                          className={cn(
                            "h-7 rounded-full px-2 text-[0.68rem] font-semibold transition",
                            currentLevel === level
                              ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                              : "text-slate-500 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white",
                          )}
                        >
                          {permissionLevelLabels[level]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 rounded-xl border border-amber-300/25 bg-amber-300/10 p-3 text-xs leading-5 text-amber-800 dark:text-amber-100">
            Owner and admin access should be reviewed before changing wallet,
            contracts, or settings permissions.
          </div>
        </section>
      </div>
    </div>
  );
}

function GroupAssignments({
  groupsList,
  membersList,
  rolesList,
}: {
  groupsList: Group[];
  membersList: WorkspaceMember[];
  rolesList: Role[];
}) {
  return (
    <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center gap-2">
        <UsersRound className="size-4 text-cyan-700 dark:text-cyan-100" />
        <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
          GroupAssignments
        </h2>
      </div>
      <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
        Local groups that bundle users under a workspace role.
      </p>
      <div className="mt-4 grid gap-2 lg:grid-cols-2">
        {groupsList.map((group) => {
          const role = rolesList.find((item) => item.id === group.roleId);
          const groupMembers = membersList.filter((member) =>
            group.memberIds.includes(member.id),
          );

          return (
            <div
              key={group.id}
              className="rounded-xl border border-slate-200/70 bg-slate-50/78 p-3 dark:border-white/10 dark:bg-white/[0.03]"
            >
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-slate-950 dark:text-white">
                  {group.name}
                </p>
                {role ? (
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
                      accessClasses[role.workspaceRole],
                    )}
                  >
                    {role.displayName}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                {group.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {groupMembers.map((member) => (
                  <span
                    key={member.id}
                    className="rounded-full border border-slate-200/70 bg-white px-2 py-1 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300"
                  >
                    {member.name}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AuditTrail({ logs }: { logs: AuditLog[] }) {
  return (
    <div className="rounded-[1rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex items-center gap-2">
        <Activity className="size-4 text-cyan-700 dark:text-cyan-100" />
        <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
          AuditTrail
        </h2>
      </div>
      <div className="mt-4 space-y-2">
        {logs.map((log) => (
          <div
            key={log.id}
            className="rounded-xl border border-slate-200/70 bg-slate-50/78 p-3 dark:border-white/10 dark:bg-white/[0.03]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-950 dark:text-white">
                {log.action}
              </p>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {log.createdAt}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {log.actor} {"->"} {log.target}
            </p>
            <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
              {log.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PermissionsDashboard({
  membersList,
  selectedMember,
  selectedRole,
  selectedPermissions,
  rolePermissions,
  onSelectMember,
  onSelectRole,
  onPermissionChange,
  onToggleRoleAction,
}: {
  membersList: WorkspaceMember[];
  selectedMember: WorkspaceMember;
  selectedRole: Role;
  selectedPermissions: Record<PermissionModuleId, PermissionLevel>;
  rolePermissions: Record<string, PermissionAction[]>;
  onSelectMember: (memberId: string) => void;
  onSelectRole: (roleId: string) => void;
  onPermissionChange: (moduleId: PermissionModuleId, level: PermissionLevel) => void;
  onToggleRoleAction: (action: PermissionAction) => void;
}) {
  return (
    <div className="space-y-4">
      <RoleManager
        rolesList={roles}
        selectedRoleId={selectedRole.id}
        rolePermissions={rolePermissions}
        onSelectRole={onSelectRole}
      />
      <PermissionMatrix
        selectedRole={selectedRole}
        rolePermissions={rolePermissions[selectedRole.id] ?? []}
        onToggleAction={onToggleRoleAction}
      />
      <UserPermissions
        membersList={membersList}
        selectedMember={selectedMember}
        permissions={selectedPermissions}
        onSelectMember={onSelectMember}
        onPermissionChange={onPermissionChange}
      />
      <GroupAssignments groupsList={groups} membersList={membersList} rolesList={roles} />
      <AuditTrail logs={auditLogs} />
    </div>
  );
}

function MemberCard({ member }: { member: WorkspaceMember }) {
  return (
    <article className="rounded-[1.2rem] border border-slate-200/70 bg-white/86 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex gap-3">
            <Avatar className="size-12 border border-slate-200/70 bg-white text-slate-950 dark:border-white/10 dark:bg-white/[0.08] dark:text-white">
              <AvatarFallback className="bg-cyan-50 text-sm font-semibold text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-100">
                {getInitials(member.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                  {member.name}
                </h3>
                <span
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
                    accessClasses[member.access],
                  )}
                >
                  {accessLabels[member.access]}
                </span>
                <span
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
                    statusClasses[member.status],
                  )}
                >
                  {statusLabels[member.status]}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {member.email} | {member.role} | {member.lastActive}
              </p>
              <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-600 dark:text-slate-300">
                {member.focus}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {member.permissions.map((permission) => (
              <span
                key={permission}
                className="rounded-full border border-slate-200/70 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300"
              >
                {permission}
              </span>
            ))}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {member.campaigns}
              </span>
              Campaigns
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {member.brands}
              </span>
              Brands
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-white/[0.07] dark:text-slate-200">
              <span className="block font-semibold text-slate-950 dark:text-white">
                {member.approvals}
              </span>
              Approvals
            </div>
          </div>
        </div>

        <aside className="w-full rounded-[1rem] border border-slate-200/70 bg-slate-50/78 p-3 dark:border-white/10 dark:bg-white/[0.03] xl:w-72">
          <WorkloadBar value={member.workload} />
          <div className="mt-4">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Next action
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
              {member.nextAction}
            </p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="h-8 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
            >
              <Mail className="size-3.5" />
              Email
            </Button>
            <Button
              size="sm"
              className="h-8 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            >
              Manage
              <ArrowUpRight className="size-3.5" />
            </Button>
          </div>
        </aside>
      </div>
    </article>
  );
}

export function TeamMembersPage() {
  const [activeFilter, setActiveFilter] = useState<MemberFilter>("ALL");
  const [query, setQuery] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState(members[0].id);
  const [selectedRoleId, setSelectedRoleId] = useState(roles[0].id);
  const [permissionMatrix, setPermissionMatrix] = useState<PermissionMatrix>(
    () => buildInitialPermissions(),
  );
  const [rolePermissions, setRolePermissions] = useState(rolePermissionDefaults);

  const visibleMembers = useMemo(
    () => members.filter((member) => matchesMember(member, activeFilter, query)),
    [activeFilter, query],
  );

  const activeCount = members.filter((member) => member.status === "ACTIVE").length;
  const pendingCount = members.filter((member) => member.status === "PENDING").length;
  const adminCount = members.filter(
    (member) => member.access === "OWNER" || member.access === "ADMIN",
  ).length;
  const selectedMember =
    members.find((member) => member.id === selectedMemberId) ?? members[0];
  const selectedPermissions = permissionMatrix[selectedMember.id];
  const selectedRole = roles.find((role) => role.id === selectedRoleId) ?? roles[0];

  function handlePermissionChange(
    moduleId: PermissionModuleId,
    level: PermissionLevel,
  ) {
    setPermissionMatrix((current) => ({
      ...current,
      [selectedMember.id]: {
        ...current[selectedMember.id],
        [moduleId]: level,
      },
    }));
  }

  function handleToggleRoleAction(action: PermissionAction) {
    setRolePermissions((current) => {
      const currentActions = current[selectedRole.id] ?? [];
      const nextActions = currentActions.includes(action)
        ? currentActions.filter((item) => item !== action)
        : [...currentActions, action];

      return {
        ...current,
        [selectedRole.id]: nextActions,
      };
    });
  }

  return (
    <section className="flex min-h-0 flex-1 overflow-auto pb-8 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="relative w-full pb-8">
        <section className="rounded-[1.4rem] border border-slate-200/70 bg-white/82 p-4 shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/18 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-50">
                <UsersRound className="size-3.5" />
                Team members
              </div>
              <h1 className="font-heading mt-4 text-3xl font-semibold tracking-[-0.045em] text-slate-950 dark:text-white sm:text-4xl">
                Balance access, ownership, and workload.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                Review who can manage campaigns, creators, contracts, payouts,
                and brand records before assigning more work.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="ghost"
                className="h-9 rounded-full border border-slate-200/70 bg-white/84 px-3 text-xs text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.1]"
              >
                <MessageSquareMore className="size-4" />
                Message team
              </Button>
              <Button className="h-9 rounded-full bg-slate-950 px-3 text-xs text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100">
                <UserPlus className="size-4" />
                Invite member
              </Button>
            </div>
          </div>
        </section>

        <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <TeamMetric
            label="Members"
            value={`${members.length}`}
            detail={`${activeCount} active seats`}
            icon={UsersRound}
          />
          <TeamMetric
            label="Admins"
            value={`${adminCount}`}
            detail="Owner and admin seats"
            icon={ShieldCheck}
          />
          <TeamMetric
            label="Invites"
            value={`${pendingCount}`}
            detail="Awaiting acceptance"
            icon={Clock3}
          />
          <TeamMetric
            label="Approvals"
            value="48"
            detail="Handled this month"
            icon={BadgeCheck}
          />
        </section>

        <div className="mt-4 grid gap-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
          <aside className="rounded-[1rem] border border-slate-200/70 bg-white/80 p-2.5 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] lg:sticky lg:top-20">
            <div className="mb-2 flex items-center justify-between gap-3 px-1">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                  Views
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                  {visibleMembers.length} members
                </p>
              </div>
              <span className="flex size-8 items-center justify-center rounded-md border border-cyan-200/70 bg-cyan-50 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/10 dark:text-cyan-100">
                <Filter className="size-4" />
              </span>
            </div>
            <div className="space-y-1.5">
              {memberFilters.map((filter) => {
                const active = activeFilter === filter.value;
                return (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() => setActiveFilter(filter.value)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs transition",
                      active
                        ? "border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50"
                        : "border-transparent text-slate-600 hover:border-slate-200/70 hover:bg-white/70 hover:text-slate-950 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.06] dark:hover:text-white",
                    )}
                  >
                    <span className="font-semibold">{filter.label}</span>
                    <span className="rounded-full bg-white/80 px-2 py-0.5 text-[0.65rem] text-slate-500 dark:bg-white/[0.08] dark:text-slate-300">
                      {
                        members.filter((member) =>
                          filter.value === "ALL" ||
                          member.access === filter.value ||
                          member.status === filter.value,
                        ).length
                      }
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          <section className="min-w-0 space-y-4">
            <PermissionsDashboard
              membersList={members}
              selectedMember={selectedMember}
              selectedRole={selectedRole}
              selectedPermissions={selectedPermissions}
              rolePermissions={rolePermissions}
              onSelectMember={setSelectedMemberId}
              onSelectRole={setSelectedRoleId}
              onPermissionChange={handlePermissionChange}
              onToggleRoleAction={handleToggleRoleAction}
            />

            <div className="rounded-[1rem] border border-slate-200/70 bg-white/75 px-3.5 py-3 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    Member feed
                  </p>
                  <h2 className="font-heading mt-1 text-xl font-semibold tracking-[-0.035em] text-slate-950 dark:text-white">
                    Access and ownership
                  </h2>
                  <p className="mt-1 line-clamp-1 max-w-xl text-xs leading-5 text-slate-600 dark:text-slate-300">
                    Dummy team records for future workspace member APIs.
                  </p>
                </div>
                <div className="relative w-full xl:w-80">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search members"
                    className="h-9 rounded-full border-slate-200/70 bg-white/90 pl-9 text-sm dark:border-white/10 dark:bg-white/[0.05]"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {visibleMembers.length ? (
                visibleMembers.map((member) => (
                  <MemberCard key={member.id} member={member} />
                ))
              ) : (
                <div className="rounded-[1.5rem] border border-slate-200/70 bg-white/80 p-8 text-center shadow-[0_24px_70px_rgba(2,6,23,0.12)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
                  <UsersRound className="mx-auto size-6 text-cyan-700 dark:text-cyan-100" />
                  <h2 className="font-heading mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
                    No members match.
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
                    Try another role, status, or search term.
                  </p>
                </div>
              )}
            </div>

            <div className="grid gap-3 lg:grid-cols-3">
              {[
                {
                  icon: KeyRound,
                  title: "Permission model",
                  body: "Owners control billing, admins manage work, managers operate assigned surfaces, and viewers review only.",
                },
                {
                  icon: BriefcaseBusiness,
                  title: "Assignment hygiene",
                  body: "Keep brand records, creator shortlists, contracts, and payouts owned by specific team members.",
                },
                {
                  icon: Bell,
                  title: "Review alerts",
                  body: "Pending invites and high-workload owners should be surfaced before new campaigns launch.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-[1rem] border border-slate-200/70 bg-white/75 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]"
                  >
                    <Icon className="size-4 text-cyan-700 dark:text-cyan-100" />
                    <p className="mt-3 text-sm font-semibold text-slate-950 dark:text-white">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                      {item.body}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="rounded-[1rem] border border-slate-200/70 bg-white/75 p-4 shadow-[0_14px_36px_rgba(2,6,23,0.07)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">
                    Team health
                  </p>
                  <p className="mt-1 inline-flex items-center gap-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
                    <Activity className="size-3.5" />
                    One high-workload owner and one pending invite need attention.
                  </p>
                </div>
                <Button
                  variant="ghost"
                  className="h-9 rounded-full border border-emerald-300/25 bg-emerald-300/10 px-3 text-xs text-emerald-700 hover:bg-emerald-300/14 dark:text-emerald-100"
                >
                  <CheckCircle2 className="size-4" />
                  Review ready
                </Button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
