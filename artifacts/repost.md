# Codex Security Scan Report

Repository: `/Users/rabinkarmakar/Desktop/projects/Tierloom/client`  
Commit: `c0f0783`  
Scan scope: repository-wide client scan with subagents  
Artifacts: `artifacts/`

## Finding: Stored Discover XSS Can Steal Client-Serialized Bearer Tokens

- Priority: P1
- Severity: high
- Confidence: medium-high
- CWE: CWE-79 Improper Neutralization of Input During Web Page Generation
- Affected lines:
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/features/discover/components/discover-page.tsx:2177`
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/features/discover/components/discover-page.tsx:2820`
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/features/discover/components/discover-page.tsx:2834`
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/features/discover/components/discover-page.tsx:3218`
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/features/discover/components/discover-page.tsx:3231`

### Summary

Discover post titles, post bodies, inline comment previews, and trending insight text are rendered through `dangerouslySetInnerHTML` whenever a string starts with `<`. That branch is a rendering decision, not a sanitizer. A stored payload can execute in another user's authenticated Tierloom page and is amplified by the separate token-serialization findings below.

### Validation

Validation used static source-to-sink tracing and saved sample payloads in `artifacts/validation_artifacts/xss-payloads.md`. The local control is only `trimStart().startsWith("<")`. The strongest counterevidence is possible backend sanitization outside this repo; no client-side sanitizer is present.

### Attack Path

1. Attacker creates or influences Discover content that starts with an HTML tag.
2. The feed, post, or insights API returns that string.
3. `discover-page.tsx` injects it as HTML.
4. The payload executes in the victim's authenticated browser and can read same-origin client state or abuse victim-authorized APIs.

### Severity Analysis

Impact is high because same-origin script execution can reach client-serialized bearer material. Likelihood is medium-high because Discover is a normal product content surface, with backend sanitizer uncertainty.

### Remediation

Render these fields as text by default. If formatted content is required, sanitize with a strict allowlist before `dangerouslySetInnerHTML`, and apply the same policy to API/socket payloads and optimistic client content.

## Finding: Auth Tokens Are Serialized Into Client Components And Redux State

- Priority: P1
- Severity: high
- Confidence: high
- CWE: CWE-200 Exposure of Sensitive Information, CWE-922 Insecure Storage of Sensitive Information
- Affected lines:
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/app/(authenticated)/layout.tsx:46`
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/app/(authenticated)/inbox/page.tsx:38`
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/app/(authenticated)/notifications/page.tsx:23`
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/app/(authenticated)/workspace/[slug]/page.tsx:111`
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/app/(authenticated)/profile-new/[username]/page.tsx:107`
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/features/auth/components/register-form.tsx:141`

### Summary

The app stores backend tokens in an httpOnly signed session cookie, but multiple server routes immediately pass `accessToken`, full `SessionPayload`, or `AuthSession` with `refreshToken` into `"use client"` components. The registration flow also dispatches both tokens into Redux client state.

### Validation

Static tracing confirmed token flow from `GetSession()` to client props/state. Cookie flags in `lib/session.ts` do not protect tokens after they are reserialized into the client tree. The Redux store was not found persisted to localStorage, but in-memory state is still readable by same-origin script execution.

### Attack Path

1. Victim visits an authenticated route.
2. Server components read the signed session and pass token-bearing data into client components.
3. A same-origin script, including the XSS above, reads serialized props/state or directly uses token-bearing helpers.
4. The attacker abuses access tokens for victim-authorized API actions; exposed refresh tokens extend compromise.

### Severity Analysis

Impact is high because refresh/access tokens protect identity, messaging, workspace, profile, and offer operations. Likelihood is medium-high because the app also contains stored XSS candidates.

### Remediation

Keep refresh tokens server-only. Remove raw tokens from client props and Redux. Use same-origin API routes/server actions for data access, and mint short-lived, purpose-scoped channel tokens for WebSockets if browser socket auth is required.

## Finding: Notifications Render API And Socket HTML Without Sanitization

- Priority: P2
- Severity: medium
- Confidence: medium
- CWE: CWE-79 Improper Neutralization of Input During Web Page Generation
- Affected lines:
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/features/notifications/components/notifications-page.tsx:361`
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/features/notifications/components/notifications-page.tsx:368`
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/features/notifications/components/notifications-page.tsx:466`
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/features/notifications/components/notifications-page.tsx:473`

### Summary

Unlocked and locked notification rows render title/body as raw HTML when the string starts with `<`. API responses and Socket.IO notification payloads are inserted without local sanitization.

### Validation

The sink is present in both normal and locked notification rows. The strongest counterevidence is that backend notification templates may be static or sanitized, especially for locked teasers; this is not proven in the client repo.

### Attack Path

1. Attacker triggers or influences a notification title/body field.
2. Notification arrives by API or socket.
3. The notification page injects the string as HTML.
4. Payload executes in a token-bearing authenticated page.

### Severity Analysis

Impact can be high when user-influenced notification text is reachable, but likelihood is uncertain from the frontend repo alone, so final severity is medium.

### Remediation

Render notification text as text by default. If HTML is needed, sanitize server-side and client-side with the same allowlist and test locked/unlocked rows.

## Finding: Login Redirect Guard Accepts Backslash Off-Origin Variant

- Priority: P3
- Severity: low
- Confidence: low-medium
- CWE: CWE-601 URL Redirection to Untrusted Site
- Affected lines:
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/features/auth/actions.ts:25`
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/features/auth/actions.ts:121`

### Summary

`redirectTo` is intended to be same-origin, but `isSafeRedirect()` only checks string prefixes and does not reject literal backslashes. A local URL-normalization probe showed `"/\\evil.test"` passes the guard and canonicalizes off-origin with WHATWG URL parsing.

### Validation

Probe output is saved in `artifacts/validation_artifacts/redirect-normalization.md`. Actual Next.js `redirect()` response behavior was not exercised against a running app, so confidence remains limited.

### Remediation

Reject backslashes and control characters, parse against the application origin, and require the parsed URL origin to match the app origin before redirecting.

## Finding: Direct Client Helpers Bypass The Same-Origin API Proxy Pattern

- Priority: P3
- Severity: low
- Confidence: medium
- CWE: CWE-200 Exposure of Sensitive Information
- Affected lines:
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/features/auth/constants.ts:1`
  - `/Users/rabinkarmakar/Desktop/projects/Tierloom/client/features/profile-new/api/creator-profile.api.ts:343`

### Summary

Several client-reachable helpers fetch `${NEXT_PUBLIC_API_BASE_URL}${path}` directly with bearer headers, even though the RTK Query layer explicitly says `/api/v1` should be used to avoid leaking the upstream URL.

### Validation

Static tracing found direct bearer fetches in auth, profile-new, profile-unified, and inbox helpers. Impact depends on deployment, CORS, and whether the proxy adds controls not present upstream.

### Remediation

Move browser calls to same-origin `/api/v1` or server actions/routes. Avoid relying on `NEXT_PUBLIC_API_BASE_URL` for token-bearing client helpers.

## Coverage Closure

- Offer/admin role-gate candidates were deferred: frontend routes have incomplete role/status gating, but backend authorization is the real security boundary and is outside this repo.
- Social/OAuth `window.location.assign(result.url)` was deferred pending backend allowlist evidence.
- Payment/consent amount tampering was suppressed because APIs send only `offer.id`; payment amounts/signatures come from backend/Razorpay.
- Presigned upload misuse was suppressed because the client obtains upload destinations from authenticated backend presign endpoints.
- Featured proof rack XSS was suppressed because the active render path uses DOMPurify allowlist sanitization.

## Artifacts

- Threat model: `artifacts/threat_model.md`
- Runtime inventory: `artifacts/runtime_inventory.md`
- Discovery report: `artifacts/finding_discovery_report.md`
- Validation report: `artifacts/validation_report.md`
- Attack-path report: `artifacts/attack_path_analysis_report.md`
- Coverage ledger: `artifacts/repository_coverage_ledger.md`
