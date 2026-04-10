# Tierloom Client Architecture and Product Context

## Why This Document Exists

This document gives the frontend team, designers, and product collaborators a shared understanding of what Tierloom is meant to become.

The backend Prisma schema is already rich and opinionated. That means the client should not be designed like a generic influencer marketplace or a simple dashboard app. The schema describes a much more ambitious product:

> Tierloom is an identity-first creator platform where trust, reputation, and career progression sit at the center, and marketplace workflows are built on top of that foundation.

This makes Tierloom closer to LinkedIn for creators than to a plain campaign board.

## Source of Truth

When there is any uncertainty about product direction, use these backend files as the primary source of truth:

- `../server/prisma/schema.prisma`
- `../server/architecture.md`
- `../server/src/app/app.module.ts`
- `../server/src/main.ts`

One important note:

- some older backend comments and modules still use legacy naming like `Collabr` or `influencer`
- the current product identity in this workspace is `Tierloom`
- the canonical creator entity in the schema is `CreatorProfile`

## Product Summary

Tierloom combines four products into one connected platform:

1. a professional identity network for creators
2. a trust and verification system for creator reputation
3. a campaign marketplace for brands and agencies
4. an execution layer for deals, deliverables, contracts, payments, and reporting

The core product belief is:

- the profile is the product
- campaigns are important, but they are not the only source of value
- strong creator identity should exist even before the first paid collaboration

## What Tierloom Is Not

Tierloom should not be treated as:

- just an influencer listing board
- just a CRM for brands
- just a marketplace for campaign applications
- just a messaging product

Those flows exist, but they are wrapped inside a broader identity and trust network.

## Product Thesis

The platform should help three things happen at the same time:

1. creators build a durable professional identity
2. brands discover trustworthy talent with richer signals than follower count
3. agencies operate talent and client relationships in a structured workspace model

If we design the client correctly, every major screen should reinforce one of these ideas:

- identity
- trust
- discoverability
- collaboration
- progression

## Main Actors

### Creator

Creators use Tierloom to:

- build a public professional profile
- verify social accounts and audience quality
- publish portfolio and media kit
- earn endorsements, reviews, badges, and career tier progression
- receive invites and apply to campaigns
- execute deals and get paid

### Brand

Brands use Tierloom to:

- create a verified company presence
- run campaigns and target specific creator segments
- shortlist creators using trust, fit, and analytics
- manage deals, deliverables, approvals, and reporting
- operate through team workspaces instead of single-user access

### Agency

Agencies use Tierloom to:

- represent creators
- manage brand relationships
- coordinate campaigns and delivery workflows
- use workspace permissions and shared operations
- participate as a structured business entity, not an afterthought

### Admin, Moderator, Viewer

Supporting roles exist for:

- platform operations
- moderation and trust and safety
- read-only or limited-access users

## Core Product Loop

The backend schema implies this loop is the center of the product:

```mermaid
flowchart LR
  A["Identity and Trust"] --> B["Discovery and Search"]
  B --> C["Campaigns and Invites"]
  C --> D["Deals and Delivery"]
  D --> E["Reviews and Analytics"]
  E --> A
```

In practical terms:

1. users create an account and role context
2. creators build identity and trust signals
3. brands and agencies discover talent
4. campaigns turn into applications, invites, and deals
5. completed work produces reviews, analytics, and stronger profiles
6. stronger profiles improve future discovery and opportunity access

## What the Prisma Schema Already Models

The schema is not lightweight. It already models most of the platform in production-grade terms.

### 1. Identity and Access

Main models:

- `User`
- `Account`
- `Role`
- `RolePermission`
- `UserRole_Assignment`
- `Workspace`
- `WorkspaceMember`
- `WorkspaceInvite`

What this means for the client:

- auth is role-aware from day one
- user identity and business workspace identity are different things
- brands and agencies should feel team-ready, not solo-only
- permissions will likely become dynamic, not hardcoded

### 2. Creator Identity Layer

Main models:

- `CreatorProfile`
- `CareerExperience`
- `Education`
- `Certification`
- `PortfolioItem`
- `MediaKit`
- `MediaKitView`

What this means for the client:

- creator profiles should feel like professional resumes, not short bios
- portfolio, career timeline, skills, rate card, languages, niches, and availability are all first-class
- media kit is not a static export feature, it is a live product surface

### 3. Social Verification and Audience Intelligence

Main models:

- `SocialProfile`
- `SocialSyncLog`
- `SocialAnalytics`
- `AudienceDemographic`

What this means for the client:

- verified connected accounts matter
- trust should be visualized with provenance, freshness, and sync state
- discovery can use demographics, platform mix, and engagement quality

### 4. Trust, Reputation, and Career Progression

Main models:

- `BadgeDefinition`
- `CreatorBadge`
- `Endorsement`
- `Review`
- `CreatorTier`

What this means for the client:

- reputation is multi-layered, not just star ratings
- career growth should be visible and motivating
- creators should be able to see what improves their standing
- brands should understand why one creator is more trusted than another

### 5. Brand and Agency Operations

Main models:

- `BrandProfile`
- `AgencyProfile`
- `AgencyCreatorRelation`
- `AgencyBrandRelation`

What this means for the client:

- brand and agency onboarding should feel structurally different from creator onboarding
- agencies need dual-sided visibility into both talent and client work
- relationship context is part of the product, not hidden admin data

### 6. Marketplace Layer

Main models:

- `Campaign`
- `CampaignTag`
- `CampaignInvite`
- `CampaignApplication`

What this means for the client:

- campaigns should be filterable by tier, platform, geography, content type, and audience fit
- invites and applications are both important flows
- trust gating should be reflected in the UI so creators understand why some opportunities are unlocked or locked

### 7. Deal Execution Layer

Main models:

- `Deal`
- `Deliverable`
- `RevisionRequest`
- `Contract`
- `Payment`
- `CampaignReport`
- `PostMetric`

What this means for the client:

- once a campaign becomes real work, the product shifts from discovery to operational execution
- deal rooms should feel structured and deadline-aware
- performance reporting is part of the creator identity feedback loop

### 8. Network and Communication Layer

Main models:

- `Conversation`
- `ConversationParticipant`
- `Message`
- `Follow`
- `Block`
- `ProfileView`
- `Notification`

What this means for the client:

- Tierloom is a network, not only a marketplace
- profile views, follows, direct messaging, and saved entities all support long-term relationships

### 9. Billing and Plan Enforcement

Main models:

- `Subscription`
- `Invoice`

What this means for the client:

- creators can have user-level subscriptions
- brands and agencies can have workspace-level plans
- feature gating should be reflected in UI affordances, not only hidden in backend checks

### 10. Moderation, Audit, and Platform Governance

Main models:

- `Report`
- `AuditLog`
- `PlatformConfig`
- `FeaturedSpot`
- `SearchHistory`
- `Tag`

What this means for the client:

- trust and safety is part of the product architecture
- featured placement and discovery boosts can become strategic platform surfaces
- search behavior itself is a product signal

## Recommended Mental Model for the Frontend

When we build screens, we should think in this order:

1. who is acting
2. what trust and identity they carry
3. what opportunity or relationship they are entering
4. how that turns into a deal
5. how outcomes strengthen the profile again

That means the frontend should be designed around the following major product surfaces.

## Major Client Surfaces We Should Expect

### Public Creator Identity

Key surfaces:

- public creator profile
- profile completeness and profile score
- skills, niches, languages, and rates
- proof of work via portfolio and career history
- badges, endorsements, and reviews

### Media Kit

Key surfaces:

- live shareable media kit
- custom branding and section toggles
- view analytics
- guest capture or brand viewing context

### Discovery and Search

Key surfaces:

- creator search
- advanced filters
- saved profiles and lists
- featured creator or featured campaign slots
- search history and ranking-aware recommendations

### Campaign Marketplace

Key surfaces:

- campaign feed
- campaign detail pages
- invite inbox
- creator application flow
- brand shortlisting and review flow

### Deal Room and Execution

Key surfaces:

- active deal dashboard
- deliverables and revisions
- contract status
- payment tracking
- campaign reporting and post metrics

### Messaging and Relationship Layer

Key surfaces:

- inbox
- conversation threads
- notifications
- profile views
- follows and saved entities

### Team and Workspace Layer

Key surfaces:

- workspace switcher
- member roles
- invites
- shared visibility for campaigns, deals, and analytics

## UX Principles for the Client

Because the platform is identity-first, the client should follow these principles:

### 1. Trust Before Transaction

The UI should always make it easy to understand:

- who this person or organization is
- why they are credible
- what proof exists
- what history backs up the current opportunity

### 2. Professional, Not Vanity-Driven

The product should feel more like:

- a career platform
- a collaboration network
- a professional operating system

and less like:

- a social follower leaderboard
- a flashy creator directory with weak trust signals

### 3. Role-Aware, Workspace-Aware

Creators, brands, and agencies should not share the same mental model. The UX should intentionally diverge where their goals diverge.

### 4. Progression Should Feel Earned

Career tier, badges, reviews, and analytics should create a sense of growth over time.

### 5. Ops Should Feel Structured

Campaigns, deals, payments, and approvals should feel operationally trustworthy, especially for brands and agencies.

## Suggested Frontend Information Architecture

This is not a final route map, but it is the product structure the schema suggests.

### Marketing and Entry

- home
- product overview
- creator overview
- brand overview
- agency overview
- pricing
- sign up and login

### Creator Area

- onboarding
- profile editor
- public profile preview
- media kit editor
- campaign feed
- applications
- deals
- reviews and badges
- inbox
- analytics and growth

### Brand Area

- onboarding
- brand profile
- workspace
- campaign management
- creator discovery
- shortlist and saved creators
- deals and payments
- reports
- inbox

### Agency Area

- onboarding
- agency profile
- workspace
- managed creators
- managed brands
- relationship contracts
- campaigns and deal ops
- inbox

### Shared System Areas

- notifications
- account settings
- billing
- moderation and reporting entry points

## Creative Product Ideas to Add on Top of the Current Architecture

These ideas are intentionally shaped to fit the existing schema direction. Some can be built almost immediately with current models. Others may need light schema extension later.

### 1. Creator Career Timeline

Turn `CareerExperience`, `Education`, `Certification`, `Review`, and `Badge` data into a visual professional timeline.

Why it matters:

- makes creator careers feel real and cumulative
- reinforces the LinkedIn-for-creators positioning
- gives brands more context than a static bio

### 2. Trust Ledger

Create a dedicated trust screen that explains:

- verified accounts
- sync freshness
- completed campaigns
- average rating
- on-time delivery
- response behavior
- earned badges
- current tier and next tier requirements

Why it matters:

- trust becomes explainable
- creators understand how to improve
- brands can make better decisions faster

### 3. Opportunity Fit Score

For each campaign, show creators why they are a strong fit or weak fit based on:

- platform match
- niche match
- country match
- tier match
- follower and engagement thresholds
- language match

Why it matters:

- makes discovery feel intelligent
- reduces random applications
- teaches users how the marketplace works

### 4. Media Kit Intelligence Layer

Use `MediaKitView` data to show creators:

- who viewed their kit
- how long they stayed
- what link or channel drove the visit
- which sections were most persuasive

Why it matters:

- turns media kits into measurable conversion surfaces
- gives creators feedback on how to position themselves

### 5. Brand Reputation Surface

Create a public or semi-public brand trust layer using:

- review quality
- payment behavior
- campaign completion history
- responsiveness
- creator feedback

Why it matters:

- trust should run both ways
- creators should evaluate brands just as brands evaluate creators

### 6. Proof-of-Work Blocks

Build profile modules that combine:

- portfolio item
- campaign outcome
- quote or review
- post metrics

into one reusable proof card.

Why it matters:

- creators can show results, not just aesthetics
- brands get evidence in context

### 7. Agency Talent Pods

Let agencies group creators into operating pods by theme or market:

- fashion pod
- UGC pod
- B2B education pod
- regional talent pod

Why it matters:

- makes agencies feel like active operators
- creates stronger discovery and workflow structure

### 8. Creator Readiness Dashboard

Show creators what unlocks better opportunities:

- complete profile score
- add verified social
- get first endorsement
- publish media kit
- improve response rate
- finish first deal

Why it matters:

- creates a strong activation loop
- makes trust progression actionable

### 9. Relationship Memory

For brand and agency users, create a contextual CRM layer built from:

- saved profiles
- notes
- lists
- past conversations
- profile views
- applications and invite history

Why it matters:

- supports repeat collaboration
- makes the platform valuable even outside a single campaign cycle

### 10. Reputation-Aware Search

Search results should eventually balance:

- fit
- trust
- recency
- delivery quality
- responsiveness
- audience verification

instead of follower count alone.

Why it matters:

- this is a major product differentiator
- it aligns directly with the schema philosophy

## What the Team Should Assume Right Now

The safest working assumption is:

- the Prisma schema represents the long-term product architecture
- the currently exposed Nest API may still lag behind the schema in some places
- frontend planning should be ambitious, but implementation should be staged

In short:

- use the schema to understand what the platform wants to become
- use the live API to understand what is already wired today

## Suggested Delivery Phases

### Phase 1: Identity Foundation

Ship:

- auth
- role-aware onboarding
- creator, brand, and agency profile foundations
- workspace basics

### Phase 2: Public Trust Layer

Ship:

- public creator profiles
- media kits
- badges
- reviews
- endorsements
- profile views

### Phase 3: Discovery and Marketplace

Ship:

- creator search
- saved creators
- campaign listing
- invites and applications

### Phase 4: Execution Layer

Ship:

- deals
- deliverables
- revisions
- contracts
- payments
- campaign reports

### Phase 5: Network and Intelligence

Ship:

- messaging
- notifications
- follows
- ranking
- search history
- trust-led recommendation systems

### Phase 6: Commercial Expansion

Ship:

- subscriptions
- exports
- advanced analytics
- premium media kit customization
- team plan enforcement

## Final Positioning Statement

If we execute this well, Tierloom becomes:

> a professional identity and collaboration platform for the creator economy, where trust, reputation, and operational execution are all connected in one system

That is the lens the client should use for product decisions, IA, UI patterns, onboarding, and growth features.
