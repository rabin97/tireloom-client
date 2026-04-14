Here's a professionally rewritten version of your Discover Page prompt:

---Here's the full rewritten prompt you can copy and use directly:

---

# Discover Page — Feature Specification

## Overview

The Discover page is the main feed of the platform — similar in function to LinkedIn's feed, but purpose-built for creators. Users can view posts from people they follow and from trending creators outside their network. The page includes a search bar, engagement features, and contextual sidebars.

---

## 1. Page layout

Split the page into three columns:

| Column | Content | Behaviour |
|---|---|---|
| Left sidebar | Profile card | Sticky on scroll |
| Centre feed | Post cards | Scrollable |
| Right sidebar | Trending posts + trending creators carousel | Scrollable |

---

## 2. Left sidebar — profile card

Display the current user's profile summary. The card must be **sticky** and remain in view as the user scrolls. Remove the existing post count and saved count. Replace "Connections" with **Circle**.

Include:
- Circular avatar
- Full name with tier badge inline
- Role label (e.g. *YouTube-first creator*, *Substack-first creator*)
- Username with `@` prefix
- Bio — 2 lines, truncated after that
- Circle count (network size)

---

## 3. Right sidebar

**Trending posts** — for each post show: post title, like count, comment count, share count.

**Trending creators carousel** — horizontally scrollable. For each creator show: avatar, full name, tier badge, role label, `@username`, Circle count, 2-line bio (truncated).

Use the shadcn `Carousel` component:
```
pnpm dlx shadcn@latest add carousel
```

---

## 4. Post card

### Header

- Top-left: circular avatar
- Full name with tier badge
- Creator role label
- 2-line bio excerpt (truncated)
- `@username`, location (if set), relative time (e.g. *2 hours ago*)
- Top-right: **Collab** button (replaces "Connect" / "Follow")

### Body — text content

Show the first 3 lines. If content is longer, show a `...more` button. On click, expand to full content and hide `...more` permanently. Do not show a "view less" button.

### Body — post category

Support creator-specific occasion labels:
- Brand collab, Announcement, UGC video, Collab recap, Milestone

### Body — media

| Type | Rendering | Library |
|---|---|---|
| Images | Inline, full-width | Native |
| Videos | Inline player | `react-player` — `pnpm i react-player` |
| PDF | Multi-page carousel with page counter | `react-pdf` + shadcn Carousel — `pnpm i react-pdf` |

**PDF upload:** prompt user for a title on upload; default to filename if none provided. Show current page / total pages in the top-right of the viewer.

---

## 5. Engagement bar

Above the actions, show total comment count: `View 28 comments`

Replace standard actions with these creator-specific labels:

| Action | Purpose |
|---|---|
| Back | React / like |
| Comment | Open thread |
| Echo | Repost / amplify |
| Share | External share |
| Proof | Endorse / verify |

**Comments:** show first 2 lines, `...more` to expand, no "view less" button.

---

## 6. Post composer

Provide a simple rich text editor. Recommended: **Tiptap** (lightweight, headless, easy to theme). Avoid heavy editors like Quill or Draft.js.

docs : https://tiptap.dev/docs/editor/getting-started/install/nextjs
npm install @tiptap/react @tiptap/pm @tiptap/starter-kit
Support: plain text + basic formatting, image/video/PDF attachments, occasion/category selector.

---

## 7. Elements to remove

Remove entirely: filters bar, Signals, Video + UGC tab, Open calls, Research, Momentum, Saved board, All roles filter, Creators/Brands/Agencies tabs, post count, saved count.

---

## 8. Dependencies

```
pnpm i react-pdf
pnpm i react-player
pnpm dlx shadcn@latest add carousel
```

---

## 9. Constraints

- Use mock/static data — no backend logic at this stage
- Follow Next.js App Router conventions
- Use shadcn/ui for all UI primitives
- Left profile card must be sticky on scroll
- Expand-only behaviour throughout — no "view less" buttons anywhere

