# Tierloom Phase 2 Workspace Execution Plan

## Why This Document Exists

Phase 1 gives agencies the basic ability to onboard multiple client brands and switch between them in the workspace sidebar.

Phase 2 should turn that into a scalable agency operating system:

- agencies can manage 100+ brands without the sidebar becoming noisy
- teams can invite people into the workspace
- members can be assigned to specific brands
- permissions decide who can view, edit, publish, review, or administer work
- each brand has a proper detail and settings surface after onboarding

This plan is scoped to the client workspace and should be implemented alongside backend support for durable brand, role, permission, and membership records.

## Current Client Context

Relevant current frontend surfaces:

- `features/workspace/components/workspace-page.tsx`
- `features/workspace/components/agency-brand-onboarding-dialog.tsx`
- `features/workspace/agency-brand-api.ts`
- `features/workspace/agency-brand-store.ts`
- `features/workspace/data.ts`
- `features/workspace/components/workspace-campaign-editor-page.tsx`

Current behavior:

- brand and agency users open `/workspace/[slug]`
- agency users can add client brands
- brands appear in the left sidebar
- selected brand controls the visible campaign board
- campaign write access is currently derived from simple role assumptions
- some agency-managed brand state still depends on client-side local storage fallback

Main Phase 2 gap:

- a brand is currently selectable, but not deeply manageable
- permissions are not yet brand-scoped
- workspace membership is not yet visible or manageable in the client
- the brand sidebar will not scale cleanly to 100+ brands

## Product Goal

Make the agency workspace feel like a real multi-client command center.

The target experience:

1. an agency owner adds client brands
2. each brand receives a full detail surface
3. agency owners/admins invite team members
4. team members receive role-based access
5. access can be scoped to all brands or selected brands
6. users only see and act on the brands they are allowed to manage
7. brand, campaign, team, and permission changes are auditable

## Recommended Information Architecture

Keep `/workspace/[slug]` as the agency command center, but add deeper nested surfaces.

Recommended routes:

- `/workspace/[slug]`
  - workspace overview and active brand campaign board
- `/workspace/[slug]/brands`
  - searchable brand directory
- `/workspace/[slug]/brands/[brandId]`
  - brand overview
- `/workspace/[slug]/brands/[brandId]/edit`
  - brand profile and targeting editor
- `/workspace/[slug]/brands/[brandId]/campaigns`
  - brand-specific campaign list
- `/workspace/[slug]/brands/[brandId]/creators`
  - creator shortlist, applications, invited creators, accepted creators
- `/workspace/[slug]/brands/[brandId]/team`
  - brand-scoped access management
- `/workspace/[slug]/settings/team`
  - workspace team and invites
- `/workspace/[slug]/settings/roles`
  - role templates and permissions
- `/workspace/[slug]/settings/activity`
  - workspace audit log

The current `/workspace/[slug]?brandId=...` pattern can remain during migration, but the long-term direction should be route-based brand context.

## Phase 2A: Brand Detail And Edit Surface

### Objective

After agency adds a brand, the agency should be able to inspect and update that brand later.

### Client Work

Add a brand detail page with tabs:

- Overview
- Campaigns
- Creators
- Team Access
- Settings

Add editable brand fields:

- company name
- logo
- website
- industry
- country
- operating markets
- target niches
- preferred platforms
- average campaign budget
- currency
- preferred creator tiers
- internal summary
- active/inactive status

### UX Notes

The brand overview should answer:

- what is this brand?
- what type of creators does it need?
- what campaigns are active?
- who from the agency manages it?
- what changed recently?

Use compact operational UI, not a marketing profile layout. This is a work surface.

### Backend/API Needs

Suggested endpoints:

- `GET /agency/me/brands`
- `GET /agency/me/brands/:brandId`
- `PATCH /agency/me/brands/:brandId`
- `PATCH /agency/me/brands/:brandId/status`

### Acceptance Criteria

- agency can open a brand from the workspace
- agency can view all onboarding details for the brand
- agency can edit brand details
- campaign creation can prefill from brand defaults
- inactive brands are hidden from default lists but still searchable/filterable

## Phase 2B: Scalable Brand Navigation

### Objective

The workspace must remain usable when an agency has more than 100 brands.

### Client Work

Replace the simple sidebar list with a scalable brand navigator.

Required controls:

- brand search
- active/inactive filter
- sort by name
- sort by recently updated
- sort by campaign count
- pinned brands
- recent brands
- assigned-to-me filter

Recommended sidebar structure:

1. workspace identity
2. search input
3. pinned brands
4. recent brands
5. filtered brand list
6. add brand action

For large agencies, add a dedicated `/brands` directory page with a table or dense list view.

Directory columns:

- brand name
- industry
- market
- owner/manager
- active campaigns
- last activity
- status

### Backend/API Needs

Suggested query shape:

```text
GET /agency/me/brands?search=&status=&assignedToMe=&sort=&page=&limit=
```

The client should not load every brand into the sidebar forever. Use server filtering and pagination for the full directory.

### Acceptance Criteria

- brand sidebar remains usable with 100+ brands
- user can find a brand quickly by search
- inactive brands do not crowd the main list
- selected brand is stable across refresh
- brand directory supports bulk scanning

## Phase 2C: Workspace Team Management

### Objective

Agency owners/admins can invite team members and assign workspace-level roles.

### Client Work

Add workspace team settings:

- member list
- pending invites
- invite user by email
- choose workspace role
- assign all-brand access or selected-brand access
- resend invite
- revoke invite
- remove member
- change role

Default role templates:

- Owner
- Admin
- Brand Manager
- Campaign Manager
- Reviewer
- Viewer

### Role Definitions

Owner:

- full workspace access
- billing and settings access
- can manage team, roles, brands, and campaigns

Admin:

- can manage brands, campaigns, and team members
- cannot transfer ownership or manage billing unless explicitly allowed

Brand Manager:

- can manage assigned brands
- can edit brand details
- can create and edit campaigns for assigned brands

Campaign Manager:

- can create and edit campaigns for assigned brands
- can view creator applications
- publishing may be optional based on permission

Reviewer:

- can view assigned brands and campaigns
- can review creator applications if allowed

Viewer:

- read-only access to assigned workspace/brand data

### Backend/API Needs

Suggested endpoints:

- `GET /workspaces/:workspaceId/members`
- `POST /workspaces/:workspaceId/invites`
- `PATCH /workspaces/:workspaceId/members/:memberId`
- `DELETE /workspaces/:workspaceId/members/:memberId`
- `GET /workspaces/:workspaceId/invites`
- `DELETE /workspaces/:workspaceId/invites/:inviteId`

### Acceptance Criteria

- owner/admin can invite team members
- invited users receive a role
- member list shows role, assigned brands, and status
- owner/admin can update access without leaving the workspace
- non-admin users cannot see team management actions

## Phase 2D: Brand-Scoped Permissions

### Objective

Agency members should only access brands and actions they are allowed to manage.

### Permission Model

Use role templates for convenience, but enforce granular permissions.

Recommended permission keys:

- `workspace.view`
- `workspace.update`
- `team.view`
- `team.invite`
- `team.update`
- `role.view`
- `role.update`
- `brand.view`
- `brand.create`
- `brand.update`
- `brand.archive`
- `brand.assignMember`
- `campaign.view`
- `campaign.create`
- `campaign.update`
- `campaign.publish`
- `campaign.archive`
- `creatorApplication.view`
- `creatorApplication.review`
- `activity.view`
- `billing.manage`

Permission scope:

- workspace-wide
- selected brands
- assigned campaigns, later if needed

### Client Rules

The client should derive capabilities from server-provided permissions, not from `systemRole` alone.

Examples:

- show Add brand only if user has `brand.create`
- show Edit brand only if user has `brand.update` for that brand
- show Create campaign only if user has `campaign.create` for that brand
- show Publish only if user has `campaign.publish`
- show creator accept/decline only if user has `creatorApplication.review`
- hide inaccessible brands from sidebar and search

### Backend/API Needs

Current user session should eventually include workspace membership and permissions.

Suggested session shape:

```ts
type WorkspaceAccess = {
  workspaceId: string;
  role: string;
  permissions: string[];
  brandScopes: Array<{
    brandId: string;
    role: string;
    permissions: string[];
  }>;
};
```

### Acceptance Criteria

- a member assigned to two brands only sees those two brands
- a viewer cannot edit brands or campaigns
- a reviewer can accept/decline creators only when permission exists
- direct URL access is blocked for unauthorized brand routes
- UI controls disappear or become disabled based on permission state

## Phase 2E: Activity And Audit Log

### Objective

Agencies need visibility into what changed, who changed it, and when.

### Client Work

Add activity logs at two levels:

- workspace activity log
- brand activity log

Tracked events:

- brand created
- brand updated
- brand archived/reactivated
- campaign created
- campaign updated
- campaign published
- creator accepted/rejected
- member invited
- member removed
- role changed
- brand access changed

### Backend/API Needs

Suggested endpoint:

```text
GET /workspaces/:workspaceId/activity?brandId=&actorId=&eventType=&page=&limit=
```

### Acceptance Criteria

- owner/admin can see workspace-wide activity
- brand managers can see activity for brands they manage
- activity entries include actor, action, target, and timestamp
- logs are filterable by brand and event type

## Phase 2F: Migration Away From Local Storage

### Objective

Make backend records the source of truth for agency brands and campaigns.

### Current Risk

`agency-brand-store.ts` provides useful local fallback behavior, but this cannot be the long-term model for multi-user agency work.

Problems with local storage at scale:

- brand state is device-local
- team members do not see the same data
- permissions cannot be enforced
- audit logs cannot be trusted
- search and pagination cannot scale

### Client Work

Replace local brand persistence with API-backed queries/mutations.

Keep local storage only as:

- temporary draft recovery
- offline form draft, if intentionally supported

### Acceptance Criteria

- agency brand list loads from backend
- newly added brands appear for all authorized team members
- local storage is not required for normal workspace behavior
- refresh does not lose agency-managed brands

## Suggested Frontend Implementation Sequence

### Sprint 1: Brand Details Foundation

- add brand detail route
- add brand overview tab
- add brand edit form
- connect to backend detail/update endpoints
- update sidebar brand click to open detail or select active brand intentionally

### Sprint 2: Scalable Brand Directory

- add `/workspace/[slug]/brands`
- add search/filter/sort UI
- add pinned/recent brand state
- add active/inactive brand status
- make sidebar compact and search-first

### Sprint 3: Team Settings

- add `/workspace/[slug]/settings/team`
- add member list
- add invite modal
- add role selection
- add assigned brands selector
- hide team settings from unauthorized users

### Sprint 4: Permission-Aware Workspace

- introduce shared permission helpers
- replace hardcoded campaign write role checks
- gate brand, campaign, creator review, and team actions
- block unauthorized direct route states with clear access screens

### Sprint 5: Brand Team Access

- add brand-level Team Access tab
- list assigned members
- assign/remove members from brand
- change brand-level role
- support bulk brand assignment from team settings

### Sprint 6: Activity Logs

- add workspace activity page
- add brand activity tab
- wire filters
- show activity summaries on brand overview

## Recommended Component Boundaries

Suggested feature modules:

- `features/workspace/components/workspace-shell.tsx`
- `features/workspace/components/brand-navigator.tsx`
- `features/workspace/components/brand-directory-page.tsx`
- `features/workspace/components/brand-detail-page.tsx`
- `features/workspace/components/brand-edit-form.tsx`
- `features/workspace/components/workspace-team-page.tsx`
- `features/workspace/components/member-invite-dialog.tsx`
- `features/workspace/components/brand-access-panel.tsx`
- `features/workspace/components/activity-log.tsx`
- `features/workspace/permissions.ts`
- `features/workspace/workspace-api.ts`
- `features/workspace/brand-api.ts`
- `features/workspace/team-api.ts`

Keep permission logic centralized. Avoid scattering raw permission string checks across every component.

## Recommended Permission Helper Shape

Use small helpers that make UI gating readable.

Conceptual examples:

- `canCreateBrand(access)`
- `canViewBrand(access, brandId)`
- `canUpdateBrand(access, brandId)`
- `canCreateCampaign(access, brandId)`
- `canPublishCampaign(access, brandId)`
- `canReviewApplications(access, brandId)`
- `canManageTeam(access)`

This makes later backend permission changes less painful.

## UX Principles

For agency workspaces:

- prioritize scanning over decoration
- keep brand context visible
- make role/access status obvious
- use search-first navigation at scale
- separate workspace-level settings from brand-level settings
- make destructive actions explicit
- never show actions that the user cannot perform

Avoid:

- one giant workspace page that owns everything
- loading 100+ brands into a long visual-only sidebar
- permission rules hidden only in backend errors
- making every user feel like an owner
- mixing public brand profile design with internal brand management UI

## Data Model Checklist

Backend should support or expose:

- workspace
- workspace member
- workspace invite
- role
- permission
- brand profile
- agency-brand relation
- brand membership or brand-scoped permission assignment
- campaign brand ownership
- activity/audit event

Client should receive:

- current workspace
- current member role
- effective workspace permissions
- effective brand permissions
- accessible brand list
- brand detail
- brand activity
- workspace members
- pending invites

## Definition Of Done For Phase 2

Phase 2 is complete when:

- agencies can manage brand details after onboarding
- agencies can handle 100+ brands with search and filters
- agencies can invite team members
- team members can be assigned to specific brands
- workspace and brand actions respect permissions
- unauthorized brand routes are blocked
- brand state persists across users and devices
- key actions appear in an activity log

At that point, the workspace has moved from a starter agency view into a true multi-brand operating layer.
