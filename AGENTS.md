<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Graphify knowledge graph

This project has a graphify knowledge graph at `graphify-out/`.

Rules:
- Before answering architecture or codebase questions, read `graphify-out/GRAPH_REPORT.md` for god nodes and community structure
- If `graphify-out/wiki/index.md` exists, navigate it instead of reading raw files
- After modifying code files in this session, run `graphify update .` to keep the graph current (AST-only, no API cost)

Graph stats (last run 2026-05-05): 951 nodes · 1552 edges · 117 communities · 182 files

Key bridge nodes (high betweenness — changes ripple broadly):
- `formatEnumLabel()` — used across many feature UIs for enum display
- `fetchCurrentUser()` — cross-cutting auth utility; called in server components and API layers
- `Boolean()` — heavily referenced across Redux state files

---

## App structure

```
app/
  (auth)/           # Unauthenticated routes: login, register, onboarding
  (authenticated)/  # All protected routes (layout checks session)
    admin/
    campaigns/
    discover/
    inbox/
    notifications/
    offers/
    profile-new/
    pulse/
    wallet/
    workspace/
features/           # Domain feature modules (components, hooks, api, types)
redux/
  store/            # Redux store
  features/         # RTK Query API slices
lib/                # Shared utilities
components/         # Shared UI primitives
```

Route groups use Next.js App Router. All `(authenticated)` pages are server components by default; client interactivity is pushed into `"use client"` feature components.

---

## Auth

### Session flow
- Server components call `GetSession()` from `@/lib/session` to get `SessionPayload` with `user`, `accessToken`, `refreshToken`, and onboarding state.
- `GetSession().user` is the cookie-safe `AuthUser` shape. It has basic identity fields and embedded profile summaries, but it may not include full `CurrentUser` fields like `ownedWorkspaces`.
- For full user data, call `fetchCurrentUser(accessToken)` server-side before passing data into client components.
- Client components should not import `@/features/auth/client-session`; that helper is retired. Pass `SessionPayload`, `CurrentUser`, or minimal props such as `myId` from a server route/layout into the client component.
- Older client components that still expect `AuthSession` should adapt `SessionPayload` with `authSessionFromPayload()` / `currentUserFromPayload()` from `@/features/auth/session-adapter`.
- For sign-out buttons in client components, call the `DeleteSessionCookie()` server action from `@/lib/session`, then route to `/login`.

### Workspace routing fix
`workspace/page.tsx` is an async server component — it calls `GetSession()`, role-checks, then calls `fetchCurrentUser()` to resolve the correct slug via `getWorkspaceHref()`. It always redirects; `WorkspaceEntryPage` is a static loading shell with no session imports.

### Refresh token transport
The refresh token must be sent in the **request body**, not the Authorization header:
```ts
// Correct — matches server's ExtractJwt.fromBodyField('refreshToken')
body: { refreshToken }
```
The server's `RefreshStrategy` reads `req.body.refreshToken`. Sending it as a Bearer header causes a 401 loop.

---

## Notifications (`features/notifications/`)

Tiered notification system — Free vs Premium:

**Components:**
- `notifications-page.tsx` — main feed with filter sidebar (All, Unread, per-type, and a "LOCKED" tab when locked items exist)
- `notification-bell.tsx` — bell icon with unread badge; shows an amber dot when there are locked (premium) notifications but no unread ones

**Rendering dispatch:**
- `NotificationRowDispatch` — routes to `NotificationRow` (normal) or `LockedNotificationRow` (locked)
- `LockedNotificationRow` — amber left border, lock badge on icon, "PREMIUM" pill, server-provided teaser text, "Unlock with Premium" CTA → `/subscription/plans`

**Free notification types:** `MILESTONE`, `ENGAGEMENT`, `TIER_UPGRADED`, `REVIEW_RECEIVED`, `ENDORSEMENT_RECEIVED`, `BADGE_EARNED`, `MENTION`, `CONTENT_APPROVED`

**Premium notification types** (shown locked to FREE users): `PROFILE_VIEW`, `MEDIA_KIT_VIEWED`, `INTENT_SIGNAL`, `SEARCH_INSIGHT`

**Key rule:** `locked: true` items arrive with a server-provided teaser body only — the real content never reaches the client.

---

## Offers / Contracts / Payments (`features/offers/`, `app/(authenticated)/offers/`)

Full contract lifecycle UI. Components:
- `offer-card.tsx` — list card with status badge
- `offer-detail-page.tsx` — main detail view
- `negotiation-thread.tsx` — counter-offer thread (max 5 rounds; stalemate state locks all buttons)
- `consent-modal.tsx` — shows `brandTotalCost` and `netPayout` before payment
- `payment-modal.tsx` — initiates Razorpay checkout
- `deliver-page.tsx` + `deliverable-uploader.tsx` — Creator submits deliverable
- `review-page.tsx` + `review-panel.tsx` — Brand approve/reject (14-day window, then auto-release)
- `status-timeline.tsx` — visual contract state machine
- `dispute-detail-page.tsx` + `dispute-view.tsx` — dispute resolution UI

Fee display rule: always show both `brandTotalCost` (deal + 5%) and `netPayout` (deal − 10%) — never surprise users with fees at checkout.

---

## Wallet (`features/offers/components/wallet-page.tsx`, `app/(authenticated)/wallet/`)

Wallet and payout tracking UI. Surfaces Creator earnings, platform fee breakdown, and transaction history.
