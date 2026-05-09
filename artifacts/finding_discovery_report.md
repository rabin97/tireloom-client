# Finding Discovery Report

Repository-wide discovery was performed against the saved runtime inventory and threat model. Subagents reviewed token/session boundaries, XSS/rich-text rendering, offers/payment/authz flows, and upload/URL handling.

## Promoted Candidates

### C-001: Access Token Serialized Into Global Authenticated Navigation

- Instance key: `token-exposure:app/(authenticated)/layout.tsx:46`
- Affected locations: `app/(authenticated)/layout.tsx:46` passes `session.accessToken`; `components/app-nav.tsx:51` declares the client prop; `components/app-nav.tsx:62` receives it.
- Source: signed httpOnly session cookie read by `GetSession()`.
- Broken control: server-only bearer token is copied into a `"use client"` component for every authenticated route.
- Impact: any same-origin XSS or malicious client script can read or abuse the access token.
- Closest control: the cookie itself is httpOnly and RTK Query already has a server/session-backed header path, but prop serialization bypasses that control.
- Taxonomy: CWE-200, CWE-201.

### C-002: Inbox Serializes Refresh Token And Fans Out Bearer Auth Client-Side

- Instance key: `token-exposure:app/(authenticated)/inbox/page.tsx:38`
- Affected locations: `app/(authenticated)/inbox/page.tsx:38-46`; `features/inbox/components/inbox-page.tsx:1076`, `1130`, `1139`, `1234`, `1247`, `1258`; `features/inbox/ws.ts:45`; `features/inbox/api.ts:153`.
- Source: signed session payload containing access and refresh tokens.
- Broken control: the route copies both tokens into `AuthSession` and passes them to a client component; the refresh token appears unnecessary in the inspected client.
- Impact: refresh-token theft can extend account compromise; access token enables messaging and offer actions under victim permissions.
- Closest control: httpOnly cookie storage is bypassed by serialization into the client tree.
- Taxonomy: CWE-200, CWE-201, CWE-922.

### C-003: Workspace/Profile/Notifications Client Gateways Serialize Session Access Tokens

- Instance key: `token-exposure:app/(authenticated)/workspace/[slug]/page.tsx:111`
- Affected locations: `app/(authenticated)/workspace/[slug]/page.tsx:111`; `features/workspace/components/workspace-page.tsx:2023`; `app/(authenticated)/notifications/page.tsx:23`; `features/notifications/components/notifications-page.tsx:548`; `app/(authenticated)/profile-new/[username]/page.tsx:107`; `features/profile-new/components/profile-new-gateway.tsx:12`, `24`, `27`, `31`, `35`, `38`.
- Source: `GetSession()` session payload.
- Broken control: protected server routes pass bearer material or full `SessionPayload` to client components.
- Impact: token exposure on workspace, notifications, and profile edit/view flows.
- Closest control: backend bearer authorization remains, but the client gets bearer material the httpOnly cookie was meant to hide.
- Taxonomy: CWE-200, CWE-201.

### C-004: Registration Stores Access And Refresh Tokens In Redux Client State

- Instance key: `client-token-storage:features/auth/components/register-form.tsx:141`
- Affected locations: `features/auth/components/register-form.tsx:141`; `redux/features/auth/authSlice.ts:17-19`; safer cookie creation follows at `features/auth/components/register-form.tsx:143`.
- Source: post-registration sign-in response.
- Broken control: both tokens are dispatched into Redux before creating the httpOnly session.
- Impact: client-side token theft from memory/state tooling; refresh token exposure increases persistence of compromise.
- Closest control: store is not persisted in inspected setup, but in-memory browser state is still readable by XSS.
- Taxonomy: CWE-922, CWE-200.

### C-005: Stored XSS In Discover Post Body Rendering

- Instance key: `xss:features/discover/components/discover-page.tsx:2834`
- Affected locations: markdown conversion at `features/discover/components/discover-page.tsx:876`; post creation at `redux/features/discover/postsApi.ts:232`; raw body preservation in `features/discover/feed.ts`; sink at `features/discover/components/discover-page.tsx:2834`.
- Source: authenticated Discover post author or raw server post body.
- Broken control: leading `<` heuristic selects `dangerouslySetInnerHTML` without sanitization.
- Impact: stored XSS against feed/single-post viewers.
- Closest control: Tiptap schema may shape composer-origin HTML, but server/API payloads are trusted at render without DOMPurify.
- Taxonomy: CWE-79.

### C-006: Stored XSS In Discover Post Title Rendering

- Instance key: `xss:features/discover/components/discover-page.tsx:2820`
- Affected locations: title input around `features/discover/components/discover-page.tsx:4082`; post creation at `redux/features/discover/postsApi.ts:232`; sink at `features/discover/components/discover-page.tsx:2820`.
- Source: authenticated post author or raw server post title.
- Broken control: title strings that start with `<` are rendered as HTML.
- Impact: stored XSS in Discover cards.
- Taxonomy: CWE-79.

### C-007: Stored XSS In Discover Inline Comment Preview

- Instance key: `xss:features/discover/components/discover-page.tsx:2177`
- Affected locations: comment extraction in `features/discover/feed.ts`; sink at `features/discover/components/discover-page.tsx:2177`.
- Source: commenter or server-provided comments preview.
- Broken control: inline preview path renders HTML while full `CommentsSection` renders body as text.
- Impact: stored XSS when a victim views a feed card containing the preview.
- Taxonomy: CWE-79.

### C-008: Stored/Reflected XSS In Discover Trending Insights

- Instance key: `xss:features/discover/components/discover-page.tsx:3218`
- Affected locations: `redux/features/discover/postsApi.ts:214`; sinks at `features/discover/components/discover-page.tsx:3218` and `3231`.
- Source: `/discovery/insights` title/description values, likely derived from user posts.
- Broken control: insight title/description use the same leading `<` raw HTML branch.
- Impact: XSS in the trending rail.
- Taxonomy: CWE-79.

### C-009: Stored/Reflected XSS In Unlocked Notifications

- Instance key: `xss:features/notifications/components/notifications-page.tsx:361`
- Affected locations: `redux/features/notifications/notificationsApi.ts:26`; socket append at `features/notifications/components/notifications-page.tsx:549`; sinks at `features/notifications/components/notifications-page.tsx:361` and `368`.
- Source: notification title/body from API or WebSocket, potentially containing user-influenced event text.
- Broken control: leading `<` heuristic selects raw HTML without sanitizer.
- Impact: XSS on the notification page; the same page also exposes a client bearer token.
- Taxonomy: CWE-79, CWE-200 when chained.

### C-010: Stored/Reflected XSS In Locked Notification Teaser Rows

- Instance key: `xss:features/notifications/components/notifications-page.tsx:466`
- Affected locations: sinks at `features/notifications/components/notifications-page.tsx:466` and `473`.
- Source: locked teaser title/body.
- Broken control: locked rows use the same raw HTML branch; redaction is not sanitization.
- Impact: XSS against free users viewing locked premium teaser rows if teaser strings include attacker-controlled text.
- Taxonomy: CWE-79.

### C-011: Client Helpers Bypass Same-Origin API Proxy With `NEXT_PUBLIC_API_BASE_URL`

- Instance key: `api-base-exposure:features/auth/constants.ts:1`
- Affected locations: `features/auth/constants.ts:1`; direct fetch helpers in `features/auth/api.ts`, `features/profile-new/api/*`, `features/profile-unified/api.ts`, and `features/inbox/api.ts`.
- Source: browser-bundled public API base URL and client-side bearer helper calls.
- Broken control: codebase states `/api/v1` proxy should hide the upstream URL, but direct helpers bypass it.
- Impact: upstream API origin exposure and direct token-bearing browser calls, weakening same-origin proxy assumptions.
- Taxonomy: CWE-200 / CWE-668.

## Deferred Candidates For Validation

- D-001 through D-005: offer/admin frontend role gates are incomplete on direct routes or status-only controls. Backend endpoints may correctly enforce role/object state, so these are not reportable without validation evidence.
- D-006: login `redirectTo` guard may have normalization bypasses; requires redirect behavior testing.
- D-007: social/OAuth `window.location.assign(result.url)` requires backend contract evidence before promotion.

## Suppressed During Discovery

- Payment amount/consent fee tampering: payment and consent mutations send only `offer.id`; amounts/signatures come from backend/Razorpay.
- Featured proof rack XSS: the active render path sanitizes with DOMPurify.
- Full comments view XSS: `CommentsSection` renders comment bodies as text; only inline preview remains a candidate.
- Presigned upload misuse: no evidence the attacker controls presigned response fields; backend owns URL issuance.
- External deliverable links: URL schema validation plus `rel="noopener noreferrer"` mitigates opener issues; no script execution sink proven.
