# Attack Path Analysis Report

## APA-001: Stored Discover XSS Can Steal Client-Serialized Bearer Tokens

- Candidate ids: C-005, C-006, C-007, C-008 plus C-001/C-002/C-003 as impact amplifiers.
- Ledger rows: L-001, L-002.
- Final policy decision: report.
- Final severity: High / P1.

### Attack Path

1. An authenticated attacker creates or influences Discover content whose title, body, inline comment preview, or insight-derived title/description starts with an HTML tag.
2. The content is returned by `/discovery/feed`, `/discovery/posts/:id`, or `/discovery/insights`.
3. `features/discover/components/discover-page.tsx` treats leading `<` as permission to use `dangerouslySetInnerHTML`.
4. The payload executes in the Tierloom origin when another user views the feed/card/insight rail.
5. Because this app serializes access tokens and, in some flows, refresh tokens into client components or Redux state, the payload has a realistic same-origin path to steal bearer material or directly invoke victim-authorized API actions.

### Attack Path Facts

- Assumptions: backend does not sanitize the exact HTML fields before returning them, or an attacker can otherwise cause raw HTML to reach the frontend.
- In scope: yes. Discover content and rich-text rendering are explicitly in the threat model.
- Exposure: product feed surface for authenticated users; public single-post support also exists.
- Vector: remote, authenticated content author/commenter.
- Auth scope: attacker needs a Tierloom account capable of posting/commenting or influencing insight source content.
- Cross-boundary behavior: yes, user-controlled content crosses backend/API into another user's browser execution context.
- Impact surface: identity/session and backend API authorization, because client-side bearer material is exposed in the same origin.
- Mitigations present: React text rendering is used for strings not starting with `<`; full `CommentsSection` renders comment bodies as text; these do not cover the vulnerable Discover card paths.
- Counterevidence: Tiptap may constrain composer-origin body HTML, and backend sanitization may exist outside this repo. This lowers confidence but does not defeat the frontend sink because titles and API-returned strings are trusted without local sanitization.
- Confidence: medium-high.

### Severity Calibration

Impact is high because this is same-origin script execution with reachable bearer-token material. Likelihood is high-to-medium because the attacker path is a normal product content path, but backend sanitizer uncertainty remains. Matrix result: high.

## APA-002: Notifications XSS Can Execute In A Token-Bearing Notification Page

- Candidate ids: C-009, C-010 plus C-003 as impact amplifier.
- Ledger row: L-003.
- Final policy decision: report.
- Final severity: Medium / P2.

### Attack Path

1. An attacker triggers a notification event that incorporates attacker-influenced title/body text, or compromises a socket/API notification payload source.
2. The notification is delivered via `/notifications` or the notification Socket.IO stream.
3. The notification page prepends or lists the payload and renders title/body as HTML when the value starts with `<`.
4. The payload executes in the recipient's authenticated Tierloom page.
5. The page also holds `session.accessToken` for `getNotificationSocket()`, amplifying impact from XSS to bearer abuse if the token can be read from component state/serialized data.

### Attack Path Facts

- Assumptions: at least one notification type incorporates user-influenced text into title/body or teaser text.
- In scope: yes. Notifications and premium locked teaser rendering are in the threat model.
- Exposure: authenticated notification center and real-time socket updates.
- Vector: remote, authenticated or event-triggering user; exact notification templates are backend-owned and not in this repo.
- Auth scope: attacker likely needs an account and a way to trigger recipient notifications.
- Cross-boundary behavior: plausible, but backend template controls are unknown.
- Impact surface: identity/session and notification content integrity.
- Mitigations present: locked notifications are redacted for confidentiality, but redaction is not HTML sanitization.
- Counterevidence: notification bodies could be fully static/sanitized server templates. Repository evidence does not prove or disprove that.
- Confidence: medium.

### Severity Calibration

Impact would be high if user-influenced notification HTML is reachable, but likelihood is unknown-to-medium from this repo alone. Matrix result: medium.

## APA-003: Tokens Are Exposed To Client-Side JavaScript Across Authenticated Surfaces

- Candidate ids: C-001, C-002, C-003, C-004.
- Ledger rows: L-001, L-004, L-005, L-006.
- Final policy decision: report.
- Final severity: High / P1.

### Attack Path

1. A user visits authenticated Tierloom routes.
2. Server components read the httpOnly signed session with `GetSession()`.
3. The code passes `accessToken`, full `SessionPayload`, or `AuthSession` containing `refreshToken` into `"use client"` components.
4. Some components use these tokens for Socket.IO auth or direct fetch helpers; registration also stores both tokens in Redux client state.
5. Any same-origin script execution, malicious browser extension, compromised dependency, or XSS from APA-001/APA-002 can obtain or abuse tokens that were supposed to remain protected by the httpOnly cookie boundary.

### Attack Path Facts

- Assumptions: browser-side scripts can inspect serialized props/state once same-origin execution is achieved.
- In scope: yes. Session/token leakage through serialized props or browser storage is explicitly prioritized in the threat model.
- Exposure: every authenticated route using the global layout plus inbox, notifications, workspace, profile gateway, and registration.
- Vector: remote only when chained with XSS/supply-chain script; otherwise local browser/client script.
- Auth scope: victim must be authenticated.
- Cross-boundary behavior: verified. Server-only session token material crosses into client component props/state.
- Impact surface: identity/session, API authorization, messaging, workspace, notification, and profile operations.
- Mitigations present: cookie is httpOnly/sameSite/secure in production, but that control is bypassed by reserializing tokens.
- Counterevidence: tokens are not persisted to localStorage in inspected Redux setup; backend authorization still scopes token power. This limits persistence/scope but not exposure.
- Confidence: high.

### Severity Calibration

Refresh-token exposure in client state/props has high impact, and the repo contains same-origin XSS candidates that make remote exploitation plausible. Matrix result: high.

## APA-004: Post-Login Redirect Guard Accepts Backslash Variant

- Candidate id: D-006.
- Ledger row: L-008.
- Final policy decision: report.
- Final severity: Low / P3.

### Attack Path

1. An attacker sends a login URL with a crafted `redirectTo` value containing a literal backslash path variant.
2. `isSafeRedirect()` accepts it because it starts with `/`, is not `//`, and does not contain literal `..`.
3. After successful login, `redirect(nextHref)` uses the accepted value.
4. URL normalization can treat a literal backslash path as an off-origin URL.

### Attack Path Facts

- Assumptions: deployed Next/browser redirect behavior preserves or normalizes the literal backslash similarly to WHATWG URL parsing.
- In scope: yes. Login redirect safety is in the threat model.
- Exposure: public login page.
- Vector: remote link/phishing.
- Auth scope: unauthenticated-to-authenticated login flow.
- Cross-boundary behavior: partially validated by local URL parsing, not by running Next's redirect response.
- Impact surface: navigation/phishing, not direct token compromise.
- Mitigations present: guard blocks `//`, absolute URLs, literal `..`, and long values.
- Counterevidence: encoded slash/backslash variants stayed same-origin in the local URL probe; actual Next redirect behavior was not reproduced.
- Confidence: low-medium.

### Severity Calibration

Open redirects are usually low unless chained into credential/token compromise. Here it is a real guard weakness but impact is phishing/navigation. Matrix result: low.

## APA-005: Direct Browser API Base URL Bypasses Same-Origin Proxy Assumptions

- Candidate id: C-011.
- Ledger rows: L-006, L-009.
- Final policy decision: report as defense-in-depth.
- Final severity: Low / P3.

### Attack Path

1. Client components import helpers that fetch `${NEXT_PUBLIC_API_BASE_URL}${path}` directly.
2. These helpers send bearer headers from client-side token props.
3. This bypasses the repo's intended `/api/v1` same-origin rewrite pattern and exposes the upstream API origin in the browser bundle.

### Attack Path Facts

- Assumptions: production sets `NEXT_PUBLIC_API_BASE_URL` to a non-public upstream API origin or expects the proxy to be the only browser-visible path.
- In scope: yes, but secondary to token exposure.
- Exposure: browser bundle and direct client fetches.
- Vector: passive information exposure and architectural control bypass.
- Cross-boundary behavior: verified browser-to-backend direct fetch pattern.
- Impact surface: network/API architecture; not direct auth bypass by itself.
- Mitigations present: backend CORS/auth may still enforce access; RTK Query has a safer same-origin pattern.
- Counterevidence: deployment may intentionally expose the backend API URL and apply equivalent controls there.
- Confidence: medium.

### Severity Calibration

Impact is low-to-medium and highly deployment-dependent. As a standalone issue this is low; it materially supports token-exposure remediation. Matrix result: low.

## Final Suppression / Deferral Decisions

- Offer/admin role-gate candidates: deferred. The frontend has incomplete direct-route UI gating, but backend endpoint authorization is the real control and is not in this repository.
- Social/OAuth redirect URL: deferred. Requires backend contract for `result.url`.
- Payment/fee tampering: suppressed. Client does not send amount fields for payment initiation or consent.
- Upload presign misuse: suppressed. Client obtains presigned URLs from authenticated API; no client-side destination control was proven.
- Featured proof rack XSS: suppressed. Active path uses DOMPurify allowlist sanitization.
