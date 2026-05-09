# Tierloom Client Repository Threat Model

## Scope

This threat model covers the checked-out Next.js client repository at `/Users/rabinkarmakar/Desktop/projects/Tierloom/client`. The application is a Next.js 16 App Router frontend for Tierloom, with unauthenticated auth/onboarding routes, authenticated product routes, server components/actions, RTK Query API slices, and a `/api/v1` rewrite to the backend API.

## Primary Assets And Privileges

- User identity and session state: the signed `session` cookie stores the cookie-safe user shape plus backend `accessToken`, `refreshToken`, and onboarding state.
- Backend API authorization: server components, server actions, and RTK Query helpers attach bearer access tokens to upstream API calls.
- Account and role state: creator, brand, agency, and admin roles drive route access, workspace selection, onboarding, profile editing, disputes, campaign workflows, inbox/offers, wallet, and payout surfaces.
- Commercial state: offers, contracts, negotiations, deliverables, disputes, wallet balances, payout records, fee disclosures, and Razorpay checkout initiation are high-impact business assets.
- Premium notification content: locked notifications must expose only server-provided teaser content to free users.
- Public reputation/content surfaces: discover posts/comments, creator/brand/agency profiles, media kits, reviews, endorsements, work samples, portfolio proof, and profile media are user-facing and may render user-generated text, URLs, images, and HTML-like content.
- Upload and media URLs: presigned upload flows and rendered remote media influence stored content, public display, and browser fetches.

## Trust Boundaries

- Browser to Next.js frontend: attacker-controlled route parameters, query strings, forms, rich text editor input, file inputs, local/session storage, and browser-initiated API calls enter here.
- Next.js frontend to backend API: `features/auth/api.ts`, RTK Query slices, server components, and server actions call the backend through `API_BASE_URL`, `API_URL`, or `/api/v1` rewrites.
- Signed session cookie boundary: browser can send but should not read or forge the httpOnly `session` cookie; server code must verify signatures and expiration before trusting payload claims.
- Next.js proxy/rewrite boundary: `proxy.ts` performs page-level optimistic auth redirects, while `next.config.ts` rewrites `/api/v1/:path*` to the backend API. Backend authorization is still required for API security.
- Public versus authenticated route boundary: `(auth)` routes are public, `(authenticated)` routes rely on `proxy.ts`, authenticated layout checks, and page-level session/current-user checks.
- Role/workspace boundary: workspace, campaign, offer, wallet, profile-edit, and admin views must not authorize access based only on client-visible role, slug, username, or cached local state.
- Rich text/rendering boundary: discover posts/comments, notifications, profile proof, and any backend-supplied title/body/summary fields may cross from untrusted stored content into React rendering or `dangerouslySetInnerHTML`.
- External navigation boundary: user-supplied website/social/deliverable/proof URLs may become `href`, `src`, background images, media posters, or player sources.
- Upload boundary: file type, size, generated object key, public URL, and ownership must be controlled before upload URLs are trusted or persisted.

## Attacker-Controlled Inputs

- Login/register/onboarding form fields and `redirectTo` query parameters.
- Route params including slugs, usernames, campaign ids, offer ids, dispute ids, and post ids.
- Query params such as workspace filters, recipient usernames, brand ids, session flags, and share targets.
- Rich text body/title/comment/profile fields, pasted markdown/HTML, notification text from the backend, and profile proof summaries.
- Public profile URLs, website/social links, deliverable URLs, proof-of-delivery URLs, media URLs, avatar/cover/logo URLs, and campaign product image URLs.
- Uploaded image/video files and presigned upload metadata.
- Local/session storage data for draft campaigns, theme, and client id.
- Backend API responses, including data that may be stale, malformed, overprivileged, locked, or inconsistent with current session role.

## Security Invariants

- Session tokens must never be exposed to readable browser JavaScript or embedded in public bundles, URLs, logs, client storage, or rendered markup.
- Every backend mutation and sensitive read must be authorized server-side; frontend route guards and disabled buttons are only UX controls.
- Refresh tokens must be sent in the request body, matching the backend refresh strategy, and refresh failures must clear the local session.
- `redirectTo` and any router/link destinations derived from query strings or API data must remain same-origin relative routes unless intentionally external and opened safely.
- User-generated rich text or backend-provided HTML must be sanitized before any `dangerouslySetInnerHTML` use, regardless of whether it starts with `<`.
- Locked premium notifications must not receive or render the real premium content for free users.
- Workspace/campaign/offer/wallet/admin pages must confirm the active user, role, ownership, and expected workspace rather than trusting slugs or cached current-user summaries.
- Upload clients must enforce file type and size only as a first-pass UX check; backend-presigned URLs and persisted public URLs must enforce ownership, content type, and object location.
- External media and links must avoid script/data URL execution and tabnabbing; image/video allowlists should match application intent.
- Fee and payout calculations displayed in the frontend must match backend contract/payment state and cannot be treated as authoritative for settlement.

## Repository-Wide Failure Modes To Prioritize

- Stored or reflected XSS through discover posts, comments, notifications, profile summaries, proof content, or markdown-to-HTML conversion.
- Session/token leakage through client imports of server-only helpers, logging, public env values, serialized props, or browser storage.
- Broken access control caused by relying on proxy redirects, route slugs, role labels, current-user summaries, local draft data, or client-side gating instead of backend ownership checks.
- CSRF-like or cross-origin abuse of cookie-backed API calls if credentials, rewrites, or mutation endpoints accept ambient cookies without a valid anti-CSRF control.
- Open redirect or unsafe navigation from login redirects, action URLs, profile/social links, deliverable links, and share URLs.
- Upload misuse such as oversized files, content-type confusion, arbitrary public URL persistence, or attaching media to another user or workspace.
- Premium content disclosure if locked notification content, profile insights, wallet data, or analytics are fetched before entitlement checks.
- Payment/offer state confusion where client-side totals, statuses, or stale contract lifecycle data could mislead users or trigger an unintended action.
