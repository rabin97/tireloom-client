# Validation Report

## Validation Rubric

For each candidate, validation used up to five criteria:

- [ ] Attacker-controlled or attacker-influenced input is reachable from the product surface.
- [ ] The candidate crosses a real trust boundary.
- [ ] The dangerous sink/control is present at the cited file and line.
- [ ] The nearest local control does not defeat the exact source-to-sink path.
- [ ] The impact is meaningful without assuming backend bugs that are not visible in this repository.

Runtime app reproduction was not attempted because authenticated flows require backend API, environment keys, and product data. For this repository-wide client scan, validation used static trace plus bounded local probes where they materially helped.

## Findings That Survived Validation

### V-001: Bearer Tokens And Refresh Tokens Are Serialized Into Client Components

- Candidate ids: C-001, C-002, C-003, C-004
- Ledger rows: L-001, L-004, L-005, L-006
- Confidence: 0.86
- Method: static source-to-sink trace.
- Rubric:
  - [x] Attacker input/script can run in the browser if any same-origin XSS or supply-chain/client script compromise exists.
  - [x] The signed httpOnly session boundary is crossed by `GetSession()` on the server and client prop/state serialization.
  - [x] Sinks are present in global nav, inbox, notifications, workspace/profile gateways, Redux auth state, direct bearer fetch helpers, and Socket.IO auth.
  - [x] `httpOnly`, `sameSite`, and `secure` cookie flags do not protect tokens once copied into client props/state.
  - [x] Impact is meaningful: access tokens authorize API calls; refresh tokens can prolong compromise.
- Evidence:
  - `lib/session.ts` stores tokens in an httpOnly session cookie, but `app/(authenticated)/layout.tsx:46` passes `session.accessToken` to `AppNav`, a client component.
  - `app/(authenticated)/inbox/page.tsx:38-46` constructs an `AuthSession` with `accessToken` and `refreshToken` and passes it to `InboxPage`.
  - `app/(authenticated)/notifications/page.tsx:23` sends the access token to `NotificationsPage`, which uses it for `getNotificationSocket(session.accessToken)`.
  - `app/(authenticated)/workspace/[slug]/page.tsx:111` passes `initialAccessToken` into the workspace client view.
  - `app/(authenticated)/profile-new/[username]/page.tsx:107` passes the full `SessionPayload` into a client gateway, and the gateway forwards it to role-specific client components.
  - `features/auth/components/register-form.tsx:141` dispatches both tokens into Redux client state before creating the httpOnly session.
- Remaining uncertainty: token lifetime and backend revocation behavior are not visible in this repo.
- Minimal next step: remove raw tokens from client props/state, use same-origin API routes/server actions for socket token minting or short-lived channel tokens, and keep refresh tokens server-only.

### V-002: Discover Renders Attacker-Controlled HTML Without Sanitization

- Candidate ids: C-005, C-006, C-007, C-008
- Ledger row: L-002
- Confidence: 0.72
- Method: static trace plus payload construction in `validation_artifacts/xss-payloads.md`.
- Rubric:
  - [x] Discover post authors and commenters can supply title/body/comment text through product APIs.
  - [x] Data crosses from backend/API payloads into React rendering.
  - [x] `dangerouslySetInnerHTML` sinks are present for post titles, post bodies, inline comment previews, and insights.
  - [x] The only local control is `trimStart().startsWith("<")`, which is not sanitization.
  - [x] Same-origin script execution is meaningful, especially because tokens are also exposed client-side.
- Evidence:
  - `features/discover/components/discover-page.tsx:876` uses `marked()` to produce HTML for pasted markdown.
  - `redux/features/discover/postsApi.ts` submits post body/title to `/discovery/posts`.
  - `features/discover/components/discover-page.tsx:2820` and `2834` inject post title/body as HTML when they begin with `<`.
  - `features/discover/components/discover-page.tsx:2177` injects inline comment preview bodies, while the separate `CommentsSection` renders comments as text.
  - `features/discover/components/discover-page.tsx:3218` and `3231` inject insights title/description.
- Remaining uncertainty: backend-side sanitization may reduce exploitability for stored API-returned values, but no client-side sanitizer is present and this frontend explicitly trusts leading-HTML strings.
- Minimal next step: remove the HTML branch or sanitize all HTML with an allowlist sanitizer before rendering.

### V-003: Notifications Render API And Socket HTML Without Sanitization

- Candidate ids: C-009, C-010
- Ledger row: L-003
- Confidence: 0.69
- Method: static trace plus payload construction in `validation_artifacts/xss-payloads.md`.
- Rubric:
  - [x] Notification titles/bodies are API and socket payload fields.
  - [x] Payloads cross from backend/socket into client rendering.
  - [x] Unlocked and locked notification rows both contain `dangerouslySetInnerHTML` sinks.
  - [x] No local sanitizer is applied.
  - [x] Impact is meaningful because the notification page also receives a client bearer token.
- Evidence:
  - `redux/features/notifications/notificationsApi.ts` unwraps notifications without sanitizing.
  - `features/notifications/components/notifications-page.tsx:548-549` prepends socket notification payloads.
  - `features/notifications/components/notifications-page.tsx:361`, `368`, `466`, and `473` render title/body through `dangerouslySetInnerHTML` based only on leading `<`.
- Remaining uncertainty: backend notification templates may be static or sanitized, especially for locked teasers; client code does not prove that.
- Minimal next step: render notification fields as text by default; if formatting is required, sanitize with a strict allowlist on the server and client.

### V-004: Login Redirect Guard Accepts Literal Backslash Off-Origin Variant

- Candidate id: D-006
- Ledger row: L-008
- Confidence: 0.56
- Method: bounded local URL-normalization probe saved in `validation_artifacts/redirect-normalization.md`.
- Rubric:
  - [x] `redirectTo` is attacker-controlled through login search params.
  - [x] It crosses into a post-login redirect sink.
  - [x] The guard accepts strings that start with `/`, are not `//`, and do not contain literal `..`.
  - [x] A literal `/<backslash>evil.test` variant passes the guard and WHATWG URL resolution canonicalizes it off-origin.
  - [ ] Actual Next.js `redirect()` response behavior was not executed against a running app.
- Evidence:
  - `app/(auth)/login/page.tsx:7-10` accepts `redirectTo` and passes it to `LoginForm` at line 98.
  - `features/auth/actions.ts:25-31` implements a string-prefix guard.
  - `features/auth/actions.ts:121` calls `redirect(nextHref)`.
  - Local probe: `"/\\evil.test"` satisfied the guard and resolved to `https://evil.test/` under `new URL(value, origin)`.
- Remaining uncertainty: Next.js may encode or otherwise normalize redirect locations differently in the deployed runtime. The local canonicalization result is enough to keep the row alive but not enough for high confidence.
- Minimal next step: URL-parse against the app origin and require `url.origin === appOrigin`, or reject backslashes/control characters before redirecting.

### V-005: Browser-Bundled Direct API Base URL Bypasses The Intended Proxy Pattern

- Candidate id: C-011
- Ledger rows: L-006, L-009
- Confidence: 0.64
- Method: static trace.
- Rubric:
  - [x] Direct helpers are reachable from client components that already receive tokens.
  - [x] `NEXT_PUBLIC_API_BASE_URL` is browser-bundled by design.
  - [x] Direct helper sinks send bearer headers to `${API_BASE_URL}${path}`.
  - [x] Repo-local comments state the `/api/v1` proxy should be used to avoid leaking the upstream URL.
  - [ ] This is mostly architecture hardening unless the proxy layer has security controls not present upstream.
- Evidence:
  - `features/auth/constants.ts:1-2` exports `API_BASE_URL` from `NEXT_PUBLIC_API_BASE_URL`.
  - `features/profile-new/api/creator-profile.api.ts:343-349` fetches `${API_BASE_URL}${path}` with Authorization headers; sibling brand/agency/profile-unified/inbox helpers use the same pattern.
  - `redux/store/api.ts:126-128` explicitly warns not to use `NEXT_PUBLIC_API_BASE_URL` because it leaks the upstream URL.
- Remaining uncertainty: deployment may intentionally allow direct backend browser calls; impact depends on CORS, backend controls, and whether the proxy adds security-relevant headers.
- Minimal next step: migrate client helpers to same-origin `/api/v1` or server actions/routes.

## Suppressed Or Deferred Candidates

- D-001 through D-005: offer/admin frontend role/status gates remain defense-in-depth issues, but they do not prove an authorization bypass without backend endpoint evidence. Disposition: `deferred`.
- D-007: social/OAuth `window.location.assign(result.url)` depends on backend response contract. Disposition: `deferred`.
- Payment and consent amount tampering remains suppressed: payment/consent APIs do not send client-controlled amount fields.
- Presigned upload misuse remains suppressed: no evidence client controls the presigned upload destination.
- Featured proof rack XSS remains suppressed for active client render path because DOMPurify is applied.

## Validation Closure Table

| Ledger row | Instance key | Root-control file:line | Entry/source | Sink/control | Disposition | Counterevidence or proof gap | Survives |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L-001 | `token-exposure:app/(authenticated)/layout.tsx:46` | `app/(authenticated)/layout.tsx:46` | `GetSession()` signed cookie payload | Client prop serialization | reportable | No local need for raw token in `AppNav`; cookie flags bypassed by prop serialization | yes |
| L-001/L-004 | `token-exposure:app/(authenticated)/inbox/page.tsx:38` | `app/(authenticated)/inbox/page.tsx:38-46` | `GetSession()` access/refresh tokens | Client `InboxPage`, socket, direct fetch helpers | reportable | Refresh token unused by client; access token used in browser | yes |
| L-005/L-006 | `token-exposure:app/(authenticated)/workspace/[slug]/page.tsx:111` | `app/(authenticated)/workspace/[slug]/page.tsx:111` | `GetSession()` access token / full session | Workspace/profile client gateways | reportable | Backend auth limits abuse but not token exposure | yes |
| L-001 | `client-token-storage:features/auth/components/register-form.tsx:141` | `features/auth/components/register-form.tsx:141` | sign-in response tokens | Redux client state | reportable | Store not persisted, but XSS-readable in memory | yes |
| L-002 | `xss:features/discover/components/discover-page.tsx:2834` | `features/discover/components/discover-page.tsx:2834` | post body / API payload | `dangerouslySetInnerHTML` | reportable | Backend sanitizer not visible; local control is insufficient | yes |
| L-002 | `xss:features/discover/components/discover-page.tsx:2820` | `features/discover/components/discover-page.tsx:2820` | post title / API payload | `dangerouslySetInnerHTML` | reportable | No title sanitizer visible | yes |
| L-002 | `xss:features/discover/components/discover-page.tsx:2177` | `features/discover/components/discover-page.tsx:2177` | inline comment preview | `dangerouslySetInnerHTML` | reportable | Full comments view is safe sibling only; preview is unsafe | yes |
| L-002 | `xss:features/discover/components/discover-page.tsx:3218` | `features/discover/components/discover-page.tsx:3218` | insights title/description | `dangerouslySetInnerHTML` | reportable | Insight source influence not fully proven; renderer remains unsafe | yes |
| L-003 | `xss:features/notifications/components/notifications-page.tsx:361` | `features/notifications/components/notifications-page.tsx:361` | notification API/socket title/body | `dangerouslySetInnerHTML` | reportable | Backend templates may sanitize; no client proof | yes |
| L-003 | `xss:features/notifications/components/notifications-page.tsx:466` | `features/notifications/components/notifications-page.tsx:466` | locked teaser title/body | `dangerouslySetInnerHTML` | reportable | Static teaser generation could suppress; not proven | yes |
| L-008 | `open-redirect:features/auth/actions.ts:25` | `features/auth/actions.ts:25-31` | `redirectTo` query param | `redirect(nextHref)` | reportable | Actual Next runtime not reproduced; URL parser shows bypass class | yes |
| L-009 | `api-base-exposure:features/auth/constants.ts:1` | `features/auth/constants.ts:1` | browser env / client helper calls | direct token-bearing upstream fetches | reportable | Impact depends on deployment; architectural control bypass is real | yes |
| L-007 | `authz:offer-admin-frontend-gates` | route/client role gates | direct offer/admin IDs | backend mutation endpoints | deferred | Backend authorization not in repo; frontend UI gap alone is not a proven auth bypass | uncertain |
| L-012 | `open-redirect:social-oauth-result-url` | social connect components | backend OAuth URL | `window.location.assign` | deferred | Backend response allowlist contract not visible | uncertain |
