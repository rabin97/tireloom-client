# Tierloom Product Execution Plan

## Why This Document Exists

This document translates the broader product architecture into an executable frontend plan.

The main questions it answers are:

- what should the real product home be
- whether the root page should stay marketing or become the app
- how the feed should feel and behave
- how we should structure routes and layout shells
- which modules we should build first

This document should be used together with:

- [architecture.md](./architecture.md)

`architecture.md` explains what Tierloom is.

This file explains how we should build it.

## Core Product Decision

### Keep `/` as Marketing

The public root route should remain the marketing page for now.

Why:

- Tierloom still needs a strong public entry point
- the platform needs positioning, SEO, and a shareable story
- brands, creators, agencies, investors, and collaborators need a clean public landing surface
- the app already has a meaningful product story beyond a social feed

### Make `/pulse` the Authenticated Product Home

The primary logged-in home should be:

- `/pulse`

This should become the real product starting point after:

- login
- registration
- onboarding completion

### Future Option

Later, if auth moves to a server-readable cookie session, `/` can become smart:

- guest users see marketing
- authenticated users go straight into `/pulse`

But right now, with client-side auth storage, keeping `/` public is the cleaner architecture.

## Naming Recommendation

The home stream should not be called only `Feed`.

Recommended name:

- `Pulse`

Why `Pulse` fits better:

- Tierloom is not a casual social network
- the product stream includes trust signals, opportunity signals, profile momentum, and collaboration updates
- `Pulse` feels more like the live heartbeat of a professional creator network

## Product Home Philosophy

The Tierloom home should feel like:

- an open professional network plaza
- a living identity graph
- a modern creator operating surface

It should not feel like:

- a dashboard trapped inside rigid sidebars
- a clone of LinkedIn or Twitter
- a traditional enterprise admin panel

## Design Direction for Pulse

### Spatial Feeling

The page should feel open, breathable, and editorial.

Use:

- a top dock instead of permanent sidebars
- wide horizontal space
- modular content bands
- contextual drawers and overlays
- soft transitions between content states

Avoid:

- permanent left navigation rail
- permanent right recommendation rail
- a narrow boxed center timeline

### Recommended Layout Pattern

The layout should be based on:

- top dock
- filter rail
- open stream
- optional floating context surfaces

Conceptually:

1. top dock handles navigation and actions
2. horizontal rail switches stream modes
3. central stream shows rich mixed cards
4. contextual panels slide in only when needed

### Top Dock

The top dock should include:

- Tierloom mark
- global search
- create action
- inbox
- notifications
- profile and workspace switch

This keeps navigation visible without closing down the page.

### Filter Rail

The rail below the dock can include:

- `For You`
- `Pulse`
- `Opportunities`
- `Proof`
- `Following`

These should feel like modes of attention, not separate products.

## What Pulse Should Actually Show

Important product truth:

- the backend schema does not yet define a generic social `Post` model

That means the smartest first implementation is not to fake a full social posting system.

Instead, the first Pulse should be generated from the identity-first data the schema already models.

## Pulse V1: Activity Stream from Existing Schema

The first Pulse should be built from activity and trust cards using existing backend entities.

Suggested card types:

- creator profile updated
- portfolio item added
- media kit published or updated
- badge awarded
- creator tier changed
- endorsement received
- review received
- campaign invite received
- application shortlisted
- deal completed
- payment released
- campaign results published
- profile views milestone reached
- workspace invite received

This is much stronger than a generic empty post feed because it is grounded in the actual product architecture.

## Pulse V2: Native Publishing Layer

Once the identity and ops foundation is stable, add a true publishing system.

Suggested future backend models:

- `Post`
- `PostReaction`
- `PostComment`
- `PostAttachment`
- `PostMention`
- `PostVisibility`

Suggested post types:

- insight
- proof of work
- availability update
- campaign win
- portfolio drop
- educational thread

This should be built after the trust and profile layer is already working.

## Role-Based Pulse Behavior

Pulse should be one surface, but not one identical experience.

### Creator Pulse

Prioritize:

- trust growth
- profile strength
- media kit performance
- reviews and endorsements
- invites and opportunity fit
- creator network activity

### Brand Pulse

Prioritize:

- recommended creators
- creator shortlist updates
- campaign performance
- application review changes
- invite acceptance and decline activity
- operational reminders

### Agency Pulse

Prioritize:

- managed creator movement
- brand relationship activity
- team and workspace updates
- deal milestones
- roster availability
- campaign operations

## Frontend Route Architecture

Recommended route groups:

```text
app/
  (marketing)/
    page.tsx
    creators/page.tsx
    brands/page.tsx
    agencies/page.tsx
    pricing/page.tsx

  (auth)/
    login/page.tsx
    register/page.tsx
    onboarding/[role]/page.tsx

  (app)/
    pulse/page.tsx
    discover/page.tsx
    campaigns/page.tsx
    inbox/page.tsx
    notifications/page.tsx
    saved/page.tsx
    deals/[id]/page.tsx
    workspace/[slug]/page.tsx
    workspace/[slug]/campaigns/page.tsx
    workspace/[slug]/team/page.tsx

  (public)/
    u/[username]/page.tsx
    kit/[slug]/page.tsx
```

## Shell Architecture

We should not use one universal layout shell for everything.

Recommended shells:

### 1. Marketing Shell

Used for:

- home
- pricing
- vertical story pages

Behavior:

- brand-forward
- conversion-oriented
- public navigation

### 2. Auth Shell

Used for:

- login
- registration
- onboarding

Behavior:

- atmospheric but focused
- trust-building
- role-aware

### 3. App Shell

Used for:

- Pulse
- discover
- campaigns
- inbox
- workspace surfaces

Behavior:

- open layout
- top dock instead of sidebars
- drawers instead of fixed columns
- adaptive by role

### 4. Public Identity Shell

Used for:

- creator profiles
- media kits

Behavior:

- high-trust presentation
- shareable
- visually polished
- readable without needing app chrome

## Major Product Modules

These are the modules we should build one by one.

### Module 1: App Foundations

Ship:

- route groups
- app shell
- top dock
- global search placeholder
- workspace switch pattern
- post-login redirect to `/pulse`

Goal:

- create the real product frame without sidebars

### Module 2: Pulse V1

Ship:

- `/pulse`
- mixed activity feed
- filter rail
- role-aware card ranking
- empty states and onboarding nudges

Goal:

- create a believable identity-first home surface immediately

### Module 3: Creator Public Identity

Ship:

- `/u/[username]`
- profile header
- trust section
- portfolio
- career timeline
- reviews and badges

Goal:

- make the creator profile feel like the actual product center

### Module 4: Media Kit

Ship:

- `/kit/[slug]`
- live media kit layout
- view analytics display
- customization controls

Goal:

- turn media kit into a first-class trust and conversion surface

### Module 5: Discover

Ship:

- `/discover`
- creator search
- filters based on schema fields
- saved profiles and lists
- recommendation bands

Goal:

- make discovery smarter than follower count sorting

### Module 6: Campaigns

Ship:

- creator opportunity feed
- campaign detail page
- brand campaign management view
- invite and application states

Goal:

- connect identity to opportunity in a trust-aware way

### Module 7: Deal Room

Ship:

- `/deals/[id]`
- deliverables
- revisions
- contract status
- payment state
- report summary

Goal:

- make execution feel structured and reliable

### Module 8: Inbox and Notifications

Ship:

- messaging shell
- conversation list
- conversation thread
- notifications center

Goal:

- make relationships and collaboration persistent

### Module 9: Workspace Surfaces

Ship:

- workspace overview
- team and invites
- agency and brand operational views
- role-aware access boundaries

Goal:

- support true multi-seat B2B usage

### Module 10: Native Publishing

Ship:

- composer
- post stream
- reactions and comments
- identity-aware content types

Goal:

- evolve Pulse from activity stream to full network publishing layer

## Recommended Build Order

The cleanest sequence is:

1. app shell and route grouping
2. Pulse V1
3. creator public profile
4. media kit
5. discover
6. campaigns
7. deal room
8. inbox and notifications
9. workspace operations
10. native posts and social publishing

## Composer Recommendation for Future Post System

When we build native posting, do not use a generic composer.

Instead of:

- `What’s on your mind?`

Use structured actions like:

- `Share insight`
- `Share proof of work`
- `Announce availability`
- `Share portfolio update`
- `Celebrate campaign result`

This keeps the product aligned with its professional identity.

## Suggested Core UI Building Blocks

The client will benefit from reusable primitives for this product direction.

Suggested primitives:

- `TopDock`
- `ModeRail`
- `PulseCard`
- `TrustBadgeStack`
- `MetricStrip`
- `ContextDrawer`
- `IdentityHeader`
- `OpportunityCard`
- `DealStageBar`
- `WorkspaceSwitcher`

These should be visually consistent but flexible enough for different roles.

## Creative Product Ideas to Keep in View

These ideas fit the existing schema and should influence the design language from the beginning.

### Creator Career Timeline

Turn experience, education, certifications, badges, and reviews into a visible professional arc.

### Trust Ledger

Give creators and brands an explainable breakdown of why a profile is trusted.

### Opportunity Fit Score

Show why a creator is a good fit for a campaign based on actual targeting fields.

### Media Kit Intelligence

Help creators understand who viewed the kit and what sections performed best.

### Brand Reputation Layer

Let creators assess brand quality and reliability over time.

### Relationship Memory

Build long-term collaboration context from saved profiles, notes, conversations, and past outcomes.

## Final Recommendation

The strongest architecture for Tierloom right now is:

- keep `/` as marketing
- make `/pulse` the app home
- design the app shell without permanent sidebars
- build Pulse first as an identity and trust stream
- add native posts only after the profile, trust, and workflow foundation is strong

This gives the platform a more original shape and keeps the product aligned with the backend schema instead of forcing it into a generic social-app pattern.
