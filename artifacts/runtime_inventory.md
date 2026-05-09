# Runtime Inventory

Scan target: repository-wide scan of `/Users/rabinkarmakar/Desktop/projects/Tierloom/client` at commit `c0f0783`.

## Framework And Entry Points

- Next.js 16.2.2 App Router frontend. Route groups split unauthenticated routes under `app/(auth)` and protected product routes under `app/(authenticated)`.
- `proxy.ts` performs optimistic page-level auth/onboarding redirects and excludes `/api` paths from the matcher.
- `next.config.ts` rewrites `/api/v1/:path*` to `API_URL` or `DEV_API_URL`, while several first-party client helpers also use `NEXT_PUBLIC_API_BASE_URL` directly.
- Server components call `GetSession()` from `lib/session.ts` and may call backend APIs with `session.accessToken`.
- Client components use RTK Query API slices, direct fetch helper modules, and Socket.IO clients.

## Auth, Session, And Token Boundaries

- `lib/session.ts` signs an ES256 JWT session cookie containing `user`, `accessToken`, `refreshToken`, and onboarding state. Cookie flags: `httpOnly`, `sameSite: strict`, `secure` only in production.
- `lib/session-verify.ts` verifies session JWTs against `SESSION_PUBLIC_KEY`.
- `redux/store/api.ts` prepares Authorization headers from `GetSession()` and refreshes tokens through `/auth/refresh` with `refreshToken` in the JSON body.
- Client-visible token flows exist in app layout/nav, notifications, inbox, workspace, profile gateways, register form, and direct profile/inbox API helpers.

## Deployed Product Surfaces

- Auth/register/login/onboarding: `features/auth`, `app/(auth)`.
- Protected shell/navigation: `app/(authenticated)/layout.tsx`, `components/app-nav.tsx`.
- Discover/social feed: `features/discover`, `redux/features/discover`, `app/(authenticated)/discover`, `app/posts/[slug]`.
- Notifications: `features/notifications`, `redux/features/notifications`, `app/(authenticated)/notifications`.
- Inbox/messaging/WebSocket: `features/inbox`, `app/(authenticated)/inbox`.
- Offers/contracts/payments/wallet/disputes: `features/offers`, `redux/features/offers`, `app/(authenticated)/offers`, `app/(authenticated)/wallet`, `app/(authenticated)/admin/disputes`.
- Workspace/campaigns/agency-brand flows: `features/workspace`, `redux/features/workspace`, `redux/features/campaigns`, `app/(authenticated)/workspace`, `app/(authenticated)/campaigns`.
- Profiles/media kits/public profile rendering: `features/profile-new`, `features/profile-unified`, `features/profile`, `app/(authenticated)/profile-new`, `app/kit`.
- Social connections/OAuth redirects: `features/social`, `redux/features/social`.

## Dangerous Sinks And Controls

- HTML rendering: `dangerouslySetInnerHTML` in discover comments/posts/trending cards, notifications, chart style injection, and sanitized profile proof rack.
- Markdown/rich text: `marked()` output inserted into Tiptap in discover composer; Tiptap HTML persisted through create/edit APIs.
- Browser token sinks: server component props to `"use client"` components, Redux auth slice, Socket.IO `auth: { token }`, and direct `fetch()` helpers.
- Upload sinks: presigned S3-style PUTs for discover media, campaign product images, and profile/gallery images. Client validates file type/size before requesting or using presigned URLs.
- External URL sinks: profile/social links, deliverable/proof links, media URLs, share URLs, and OAuth provider redirects.
- Payment sink: Razorpay checkout SDK loaded from `https://checkout.razorpay.com/v1/checkout.js`; frontend initiates and verifies orders via offer API.

## In-Scope File Inventory

- 227 TypeScript/TSX files under `app`, `features`, `lib`, `redux`, and `components` are tracked in `exhaustive-file-checklist.md`.
- Excluded from first-pass checklist: `node_modules`, graphify output, static assets, CSS-only files, lockfiles, generated cache, and `.DS_Store` files.
