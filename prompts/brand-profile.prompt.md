# Brand Public Profile Page — Full UI Build Prompt

> **Scope:** Complete build of the public-facing brand profile page at `features/profile/components/public-brand-profile-page.tsx`.
> Data layer is static mock — no backend at this stage.
> Goal: Give creators everything they need to evaluate a brand as a collab partner in one scroll.

---

## 1. Design Philosophy

This is a **trust surface for creators**, not a marketing brochure.

Brands on social media live or die by creator partnerships. A creator visiting this page is making a business decision: does this brand align with my audience, my aesthetic, and my commercial terms? Every section must answer that question faster and more clearly than a DM thread would.

The three creator questions this page must resolve instantly:
1. **Who is this brand?** — Identity, story, and cultural fit.
2. **Will they pay fairly and on time?** — Budget signal, payment method, track record.
3. **Do they want a creator like me?** — Niche fit, tier preferences, platform match, audience markets.

**Aesthetic direction:** Refined dark-and-glass premium, amber-accented. Amber signals brands throughout the Tierloom system — keep it consistent. Clean glassmorphism surfaces, atmospheric depth, no decoration without function.

---

## 2. Design System Anchors

Honor the existing tokens exactly. Do not deviate.

### Color Tokens

```
--color-background-primary     → main card/surface bg
--color-background-secondary   → inset panels, inner cards
--color-border-tertiary        → default 0.5px border (0.15α)
--color-border-secondary       → hover/emphasis border (0.3α)
--color-border-primary         → active/selected border (0.4α)
--color-text-primary           → headings, values
--color-text-secondary         → body, descriptions
--color-text-tertiary          → labels, eyebrows
--color-background-info / --color-text-info     → cyan/blue signals
--color-background-warning / --color-text-warning → amber signals
--color-background-danger / --color-text-danger   → rose/red signals
--color-background-success / --color-text-success → emerald signals
```

### Brand Accent (amber — not cyan)

```
Kicker pill:    border-amber-300/18 bg-amber-300/10 text-amber-700 dark:text-amber-50
Eyebrow text:   text-amber-700/80 dark:text-amber-100/80
Icon wrapper:   border-amber-300/18 bg-amber-300/10 text-amber-700 dark:text-amber-50
Gradient blob:  bg-amber-400/12
Identity deck gradient:
  bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.22),transparent_38%),
      radial-gradient(circle_at_85%_15%,rgba(34,211,238,0.14),transparent_26%)]
```

### Radius Scale

```
Chips / pills:       border-radius: 9999px
Inner elements:      --border-radius-md  → 8px
Cards / form items:  --border-radius-lg  → 12px
Lane containers:     --border-radius-xl  → 16px
Metric cards:        1.8rem
Sidebar panels:      2rem
Identity deck:       2.3rem
```

### Typography Scale

```
font-heading  (display, tight tracking)
font-sans     (body and UI)
font-mono     (metrics)

Eyebrow:       0.72rem / font-semibold / uppercase / tracking-[0.22em]
Platform tag:  0.75rem / font-medium / uppercase / tracking-[0.18em]
H1 (name):     5xl → 6xl → 7xl (mobile → sm → xl)
Sub-headline:  text-3xl font-heading font-semibold tracking-[-0.05em]
Body:          text-lg leading-8 (hero) / text-sm leading-7 (cards)
Metric value:  text-2xl font-heading font-semibold tracking-[-0.04em]
```

### Shadows

```
Metric cards:     shadow-[0_24px_70px_rgba(2,6,23,0.22)]
Sidebar panels:   shadow-[0_32px_100px_rgba(2,6,23,0.28)]
Section cards:    shadow-[0_26px_80px_rgba(2,6,23,0.22)]
Collab cards:     shadow-[0_22px_60px_rgba(2,6,23,0.18)]
```

---

## 3. Page Shell

### Background

```
app-shell          → position: relative; overflow: hidden
app-shell-overlay  → full-bleed atmospheric overlay (existing)
app-shell-grid     → subtle dot/grid pattern (existing)
```

Two ambient blobs — amber-toned for brands:

```jsx
<div className="absolute left-[-10rem] top-20 size-96 rounded-full bg-amber-400/12 blur-3xl" />
<div className="absolute bottom-[-8rem] right-[-4rem] size-[26rem] rounded-full bg-orange-400/10 blur-3xl" />
```

### Max Width & Padding

```
max-width: 1600px
padding: 1rem 1rem 3.5rem (pt-4 pb-14 px-4, sm:px-6, lg:px-8)
```

---

## 4. Header Nav

Same pattern as `PublicCreatorProfilePage`. Sticky top, `app-chrome` shell.

```
Layout: flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between
```

### Left side

- **Logo block**: Tierloom logo (same as creator page). Subtitle: `"public brand identity"` (not "public creator identity").
- **Nav pills track**: `["Identity", "Signals", "Collabs", "Reach"]` — amber active tint.

### Right side

```
- ModeToggle
- If session-backed (brand owns this profile):
    Button → "Edit brand studio" → /profile
- Button (ghost) → "Open Pulse" → /pulse
- Button (solid) → "Pitch this brand" → /register
    Style: rounded-full bg-white text-slate-950 hover:bg-amber-50
```

---

## 5. Hero Grid

```
Section: grid gap-6 py-8 xl:grid-cols-[1.1fr_0.9fr] xl:items-start
```

### 5a. Left Column — Brand Identity

#### Kicker pills row

```jsx
<div className="flex flex-wrap items-center gap-3">
  <span className="rounded-full border border-amber-300/18 bg-amber-300/10 px-4 py-2 text-sm text-amber-700 dark:text-amber-50">
    Brand public surface
  </span>
  <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-4 py-2 text-sm text-slate-600 dark:text-slate-300">
    @{profile.workspaceSlug}
  </span>
  <span className="rounded-full border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] px-4 py-2 text-sm text-slate-600 dark:text-slate-300">
    {profile.profileStateLabel}   {/* e.g. "Active partner" / "Profile live" */}
  </span>
  {/* Session-backed badge — only when brand owns this profile */}
  <span className="rounded-full border border-emerald-300/18 bg-emerald-300/10 px-4 py-2 text-sm text-emerald-50">
    Live session-backed identity
  </span>
</div>
```

#### Identity block

```
Eyebrow:        profile.industry (first item, formatted) — amber eyebrow style
H1:             profile.companyName
                font-heading max-w-5xl text-5xl sm:text-6xl xl:text-7xl
                font-semibold tracking-[-0.065em] text-slate-950 dark:text-white

Sub-headline:   profile.tagline
                font-heading text-3xl sm:text-4xl font-semibold leading-[1.06]
                tracking-[-0.05em] text-slate-100

Body:           profile.description
                max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300
```

#### Social platform link row

Show only platforms where the URL is set. Render as pill links that open in a new tab.

```
Platform order: Instagram → YouTube → TikTok → LinkedIn → Twitter/X → Facebook

Each pill:
  <a href={url} target="_blank" rel="noopener noreferrer">
    rounded-full border border-slate-200/70 dark:border-white/10
    bg-white/84 dark:bg-white/[0.05]
    px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200
    hover:border-amber-300/30 hover:bg-amber-300/8 transition
    flex items-center gap-2
  </a>

  Include platform icon (use Lucide or inline SVG) + platform label
  Instagram → Instagram
  YouTube   → YouTube
  Twitter   → X / Twitter
  LinkedIn  → LinkedIn
  Facebook  → Facebook
```

If no social URLs are set, render nothing (no empty states here).

#### Trust chips row

```
flex flex-wrap gap-2

Each chip:
  rounded-full border border-slate-200/70 dark:border-white/10
  bg-white/84 dark:bg-white/[0.05]
  px-3 py-2 text-sm text-slate-700 dark:text-slate-200

Example chips (derive from profile data):
  - Each item in profile.industry (formatted)
  - profile.country (if set)
  - "Est. {foundedYear}" (if set)
  - profile.companySize (formatted, e.g. "11–50 employees")
  - "Pays via {preferredPaymentMethod}" (if set)
```

#### Metric cards grid

```
grid gap-4 md:grid-cols-2 xl:grid-cols-4
```

Four cards — one per key signal:

| # | Icon | Label | Value source |
|---|------|-------|--------------|
| 1 | `Building2` | Founded | `profile.foundedYear \|\| "—"` |
| 2 | `Users2` | Team size | `profile.companySize` formatted |
| 3 | `MapPin` | Headquarters | `profile.headquarters \|\| profile.country \|\| "—"` |
| 4 | `Globe2` | Operating in | `"{n} markets"` (count of `profile.operatingIn`) |

Card anatomy:

```
rounded-[1.8rem] border border-slate-200/70 dark:border-white/10
bg-white/80 dark:bg-white/[0.04]
p-5 shadow-[0_24px_70px_rgba(2,6,23,0.22)] backdrop-blur-xl

Icon wrapper:
  inline-flex rounded-full border p-2
  border-amber-300/18 bg-amber-300/10 text-amber-700 dark:text-amber-50

Label:
  mt-4 text-[0.72rem] font-semibold uppercase tracking-[0.22em]
  text-slate-500 dark:text-slate-400

Value:
  font-heading mt-3 text-2xl font-semibold tracking-[-0.04em]
  text-slate-950 dark:text-white

Detail (optional context line):
  mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300
```

---

### 5b. Right Sidebar — Identity Deck

```
relative overflow-hidden rounded-[2.3rem]
border border-slate-200/70 dark:border-white/10
bg-white/80 dark:bg-white/[0.04]
p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl
```

Gradient accent (amber for brands):

```jsx
<div className="absolute inset-x-0 top-0 h-44 bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.22),transparent_38%),radial-gradient(circle_at_85%_15%,rgba(34,211,238,0.14),transparent_26%)]" />
```

#### Header row

```
flex items-start justify-between gap-4

Left:
  Eyebrow: "Brand deck"
  H2: "A public commercial identity that creators can act on."
      font-heading mt-3 text-3xl font-semibold tracking-[-0.04em]

Right:
  <div className="flex size-13 items-center justify-center rounded-[1.25rem]
                  border border-amber-300/18 bg-amber-300/10 text-amber-700 dark:text-amber-50">
    <Sparkles className="size-5" />
  </div>
```

#### Signal pills grid

```
grid gap-3 sm:grid-cols-2
```

Each `SignalPill` (same component pattern as creator profile):

```
Container:
  flex items-start gap-3 rounded-[1.4rem]
  border border-slate-200/70 dark:border-white/10
  bg-slate-950/35 p-4

Icon box:
  mt-0.5 flex size-10 items-center justify-center rounded-[0.9rem]
  border border-slate-200/70 dark:border-white/10
  bg-white/80 dark:bg-white/[0.04] text-slate-300

Content:
  Label: text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400
  Value: mt-1 text-sm leading-6 text-slate-700 dark:text-slate-200
```

Four signal pills:

| Icon | Label | Value |
|------|-------|-------|
| `MapPin` | Headquarters | `profile.headquarters \|\| profile.country \|\| "Not set"` |
| `Layers3` | Industry | `profile.industry[0]` formatted |
| `Globe2` | Website | Domain extracted from `profile.websiteUrl` (e.g. `nike.com`) |
| `Wallet` | Avg budget | `"{currency} {avgCampaignBudget}"` formatted, or `"Not disclosed"` |

#### Budget band strip

Show only if `avgCampaignBudget` is set:

```
mt-4 rounded-[1.4rem] border border-amber-300/18 bg-amber-300/08 px-4 py-3

Layout: flex items-center justify-between gap-4

Left:
  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-amber-700/80 dark:text-amber-100/80">
    Campaign budget band
  </p>
  <p className="font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">
    {currency} {formatted avgCampaignBudget} avg
  </p>

Right:
  <Wallet className="size-5 text-amber-700 dark:text-amber-100/80" />
```

---

## 6. Collab Intent Section

This section translates the brand's targeting preferences into signals a creator can quickly evaluate.

```
Section: mt-6 space-y-5

Eyebrow: "Collab intent"
H2:      "Who this brand wants to work with."
         font-heading text-4xl font-semibold tracking-[-0.05em]
Body:    "These signals shape how this brand sources and selects creators for campaigns."
         max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300
```

Four targeting cards in a responsive grid:

```
grid gap-4 md:grid-cols-2 xl:grid-cols-4 mt-4
```

Each card:

```
rounded-[2rem] border border-slate-200/70 dark:border-white/10
bg-white/80 dark:bg-white/[0.04]
p-5 shadow-[0_22px_60px_rgba(2,6,23,0.18)] backdrop-blur-xl

Eyebrow: text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700/80 dark:text-amber-100/80
H3: font-heading mt-3 text-xl font-semibold tracking-[-0.03em]

Chips (flex flex-wrap gap-2 mt-4):
  rounded-full border border-slate-200/70 dark:border-white/10
  bg-white/88 dark:bg-white/[0.06]
  px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200
```

Four cards:

| # | Eyebrow | H3 | Chips source |
|---|---------|-----|-------------|
| 1 | Content niches | "Topics they invest in" | `profile.targetNiches[]` formatted |
| 2 | Creator tier | "Who they work with" | `profile.preferredCreatorTiers[]` formatted |
| 3 | Platforms | "Where they run campaigns" | `profile.preferredPlatforms[]` formatted |
| 4 | Audience markets | "Regions they target" | `profile.targetAudienceCountries[]` |

If any list is empty, show a single chip: `"Not specified"` in neutral tone.

---

## 7. Social Presence Section

This section makes the brand's actual social footprint tangible — creators want to see the brand's own content output before deciding to partner.

```
Section: mt-6 space-y-5

Eyebrow: "Social presence"
H2:      "Channels where this brand publishes."
Body:    "A brand's own social output signals aesthetic, tone, and audience — read it before pitching."
```

Platform cards — render only for platforms where a URL is set:

```
grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-4
```

Each platform card:

```
relative overflow-hidden rounded-[2rem]
border border-slate-200/70 dark:border-white/10
bg-white/80 dark:bg-white/[0.04]
p-5 shadow-[0_22px_60px_rgba(2,6,23,0.18)] backdrop-blur-xl

Platform icon: size-10 (use Lucide or custom SVG)
Platform name: font-heading text-xl font-semibold tracking-[-0.03em] mt-3
Handle hint: text-sm text-slate-500 dark:text-slate-400 mt-1
             Extract domain/handle from the URL (e.g. "instagram.com/nike")

CTA link:
  <a href={url} target="_blank" rel="noopener noreferrer">
    mt-4 inline-flex items-center gap-2 rounded-full
    border border-amber-300/18 bg-amber-300/10
    px-4 py-2 text-sm font-medium text-amber-700 dark:text-amber-50
    hover:bg-amber-300/16 transition
    "View channel" + ArrowRight icon
  </a>
```

Platform-specific content labels (shown as a subtle chip under the platform name):

| Platform | Content label |
|----------|---------------|
| Instagram | "Reels · Stories · UGC" |
| YouTube | "Long-form · Reviews · Collabs" |
| TikTok | "Challenges · Trends · Short UGC" |
| LinkedIn | "B2B · Thought leadership" |
| Twitter/X | "Announcements · Engagement" |
| Facebook | "Community · Events · Ads" |

If no social URLs are set, show an empty state:

```
rounded-[2rem] border border-slate-200/70 dark:border-white/10
bg-white/80 dark:bg-white/[0.04] p-8 text-center

Eyebrow: "No links added"
Body:    "This brand hasn't connected their social channels yet."
```

---

## 8. Track Record Section

This section shows proof of past collaborations — the closest thing to a creator's due-diligence reference check.

> **Important:** Use static mock data. Do not wire to a backend.

```
Section: mt-6 space-y-5

Eyebrow: "Track record"
H2:      "Campaigns this brand has run with creators."
Body:    "Closed programs become trust signals. Patterns here tell you more than a brief ever will."
```

Three mock collab cards in a grid:

```
grid gap-4 md:grid-cols-2 xl:grid-cols-3 mt-4
```

Each collab card:

```
relative overflow-hidden rounded-[2rem]
border border-slate-200/70 dark:border-white/10
bg-white/80 dark:bg-white/[0.04]
p-5 shadow-[0_22px_60px_rgba(2,6,23,0.18)] backdrop-blur-xl

Header:
  flex items-start justify-between gap-3

  Left:
    Eyebrow: campaign year — text-xs font-semibold uppercase tracking-[0.2em] text-slate-500
    Title: font-heading text-xl font-semibold tracking-[-0.03em] mt-2

  Right:
    Outcome chip:
      rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em]
      Outcome types: "Repeat collab" → emerald, "Brand launch" → amber,
                     "UGC campaign" → cyan, "Performance lift" → violet

Body:
  mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300

Bottom chips (flex flex-wrap gap-2 mt-4):
  Platform, niche, format — neutral chip style
```

Mock data to use:

```typescript
const mockCollabs = [
  {
    year: "2024",
    title: "Festive launch with 12 micro-creators",
    outcome: "Repeat collab",
    body: "Ran a 3-week Instagram + YouTube campaign across fashion and lifestyle niches. All deliverables cleared ahead of deadline. 4 of 12 creators re-engaged for Q1.",
    chips: ["Instagram", "YouTube", "Fashion", "Lifestyle", "Micro-tier"],
  },
  {
    year: "2023",
    title: "Product awareness — D2C expansion",
    outcome: "Performance lift",
    body: "UGC-first campaign targeting Tier 2 cities in India. Brief was tight and payment processed within 7 days of content approval.",
    chips: ["Reels", "UGC", "D2C", "Regional", "Nano-tier"],
  },
  {
    year: "2023",
    title: "Brand storytelling series",
    outcome: "Brand launch",
    body: "Long-form YouTube series with 3 macro creators exploring the brand's founding story. High-trust format. Creators given full creative latitude.",
    chips: ["YouTube", "Long-form", "Brand story", "Macro-tier"],
  },
];
```

---

## 9. Creator Signals Panel

A distilled, scannable summary of what a creator needs before pitching. This sits below the track record section as a single full-width card — it's the "before you pitch" checklist.

```
relative overflow-hidden rounded-[2.3rem]
border border-slate-200/70 dark:border-white/10
bg-white/80 dark:bg-white/[0.04]
p-6 mt-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl

Gradient (top):
  absolute inset-x-0 top-0 h-36
  bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.18),transparent_38%),
      radial-gradient(circle_at_85%_15%,rgba(34,211,238,0.12),transparent_28%)]
```

Header:

```
Eyebrow: "Before you pitch"
H2: "Creator-relevant signals at a glance."
Body: "These fields are set by the brand — they reflect what the team looks for in creator partners."
```

Signal list (space-y-3 mt-4):

Use a `ReadinessRow`-style component for each:

```
Each row:
  flex items-center justify-between gap-4 rounded-[1.2rem]
  border border-slate-200/70 dark:border-white/10
  bg-slate-100/90 dark:bg-slate-950/30 px-4 py-3

Left: text-sm text-slate-700 dark:text-slate-200 (the label + value)
Right: indicator chip (filled = set, empty = not set)
```

Six rows:

| Label | Value | Set condition |
|-------|-------|---------------|
| Budget disclosed | `"{currency} {avgCampaignBudget} avg per campaign"` | `avgCampaignBudget` is set |
| Payment method | `profile.preferredPaymentMethod` formatted | `preferredPaymentMethod` is set |
| Website | `profile.websiteUrl` domain | `websiteUrl` is set |
| Headquarters | `profile.headquarters \|\| profile.country` | either is set |
| Collab history | `"{n} campaigns documented"` | track record count |
| Profile completeness | `"Full profile"` / `"Partial profile"` | based on key fields filled |

Indicator chip (right side):

```
Set:     inline-flex size-7 items-center justify-center rounded-full
         border border-emerald-300/18 bg-emerald-300/10 text-emerald-100
         → <CheckCircle2 className="size-4" />

Not set: inline-flex size-7 items-center justify-center rounded-full
         border border-slate-200/70 dark:border-white/12
         bg-white/80 dark:bg-white/[0.04] text-slate-500
         → <CheckCircle2 className="size-4" />
```

---

## 10. Footer CTA Section

```
Section: grid gap-6 mt-8 xl:grid-cols-[1.04fr_0.96fr]
```

### Left card — System context

```
rounded-[2.3rem] border border-slate-200/70 dark:border-white/10
bg-white/80 dark:bg-white/[0.04]
p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl

Eyebrow: "How it works"
H2:      "Brands and creators find each other through identity, not cold outreach."
Body:    "On Tierloom, a brand's public profile is their first touchpoint with creators. It replaces a
         pitch deck with a living commercial identity — updated by the team, readable by anyone."

Principle cards (grid md:grid-cols-3 gap-3 mt-5):
  Each: rounded-[1.6rem] border border-slate-200/70 dark:border-white/10
        bg-slate-100/90 dark:bg-slate-950/30 p-4
    Title:  font-heading text-xl font-semibold tracking-[-0.03em]
    Body:   text-sm leading-6 text-slate-600 dark:text-slate-300

  1. "Identity before briefs"
     "A brand's profile tells creators more than a brief does. It shows culture, budget posture, and collab history."
  2. "Trust through track record"
     "Closed campaigns become signals. Repeat collabs and outcome chips build credibility faster than claims."
  3. "Fit before pitch"
     "Creator-tier, niche, and platform preferences reduce noise — only aligned creators reach out."
```

### Right card — Action panel

```
relative overflow-hidden rounded-[2.3rem]
border border-slate-200/70 dark:border-white/10
bg-white/80 dark:bg-white/[0.04]
p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl

Gradient (top):
  bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.22),transparent_38%),
      radial-gradient(circle_at_85%_15%,rgba(34,211,238,0.14),transparent_26%)]

Header:
  Eyebrow: "Next step"
  H2:      "Ready to pitch this brand?"

Body:
  "Create your creator identity on Tierloom to pitch this brand directly.
   Your profile does the qualifying — they'll know you're the right fit before you send a word."

Buttons (flex flex-wrap gap-3 mt-6):

  Primary:
    <Button asChild className="rounded-full bg-white text-slate-950 hover:bg-amber-50">
      <Link href="/register">
        Create your identity <ArrowRight className="size-4 ml-2" />
      </Link>
    </Button>

  Secondary:
    <Button asChild variant="ghost"
      className="rounded-full border border-slate-200/70 dark:border-white/10
                 bg-white/80 dark:bg-white/[0.04] text-slate-950 dark:text-white
                 hover:bg-white/[0.08]">
      <Link href="/pulse">
        <Compass className="size-4 mr-2" /> Back to Pulse
      </Link>
    </Button>

  If session-backed (brand's own profile):
    <Button asChild variant="ghost"
      className="rounded-full border ...">
      <Link href="/profile">Edit brand studio</Link>
    </Button>
```

---

## 11. Data Shape (mock / static)

Generate a `generateFallbackPublicBrandProfile(slug: string)` function in `features/profile/data.ts` (or a new `brand-data.ts`) that returns this shape:

```typescript
type PublicBrandProfile = {
  workspaceSlug: string;
  companyName: string;
  tagline: string;
  description: string;
  logoUrl?: string;
  coverImageUrl?: string;
  websiteUrl?: string;
  industry: string[];           // formatted labels
  companySize?: string;         // e.g. "11–50 employees"
  foundedYear?: string;
  headquarters?: string;
  country?: string;
  operatingIn: string[];
  instagramUrl?: string;
  youtubeUrl?: string;
  twitterUrl?: string;
  linkedinUrl?: string;
  facebookUrl?: string;
  avgCampaignBudget?: string;
  currency: string;
  preferredPaymentMethod?: string;
  targetNiches: string[];
  targetAudienceCountries: string[];
  preferredPlatforms: string[];
  preferredCreatorTiers: string[];
  profileStateLabel: string;    // e.g. "Active partner"
  trustChips: string[];         // derived from fields above
  metrics: Array<{
    icon: LucideIcon;
    label: string;
    value: string;
    detail?: string;
    tone: "amber" | "cyan" | "emerald" | "violet";
  }>;
};
```

---

## 12. Routing

The public brand profile lives at `/b/[slug]` (mirroring creator profile at `/c/[username]` or `/@[username]`).

Check existing route conventions in `app/` before creating the file.

Page component entry:

```tsx
// app/b/[slug]/page.tsx
import { PublicBrandProfilePage } from "@/features/profile/components/public-brand-profile-page";

export default function BrandProfilePage({ params }: { params: { slug: string } }) {
  return <PublicBrandProfilePage slug={params.slug} />;
}
```

---

## 13. Responsive Breakpoints

```
Mobile (< 640px):
  - Header stacks vertically
  - Hero: single column
  - Metric grid: 1 column (stacked)
  - Collab intent: 1 column
  - Social presence: 1 column
  - Track record: 1 column

Tablet (640px–1280px):
  - Metric grid: 2 columns (md:grid-cols-2)
  - Collab intent: 2 columns
  - Social presence: 2 columns (sm:grid-cols-2)
  - Track record: 2 columns
  - Footer: single column

Desktop (1280px+):
  - Hero: xl:grid-cols-[1.1fr_0.9fr]
  - Metric grid: xl:grid-cols-4
  - Collab intent: xl:grid-cols-4
  - Social presence: lg:grid-cols-3
  - Track record: xl:grid-cols-3
  - Footer: xl:grid-cols-[1.04fr_0.96fr]
```

---

## 14. Interaction & Motion

- Social platform links: smooth hover border-to-amber transition (`transition`)
- Platform cards: no hover transform — content, not interactive elements
- Signal pills: static
- CTA buttons: standard hover/focus states from existing button component
- Dark mode: all surfaces have `dark:` variants throughout

---

## 15. Accessibility

- All icon-only buttons must have `aria-label` props
- Social link `<a>` elements must include `rel="noopener noreferrer"` and visible labels
- Platform cards include descriptive link text ("View channel" — not "click here")
- Color is never the sole signal — outcome chips carry text meaning independent of color
- Focus rings on all interactive elements

---

## 16. CSS Classes Used

Same set as the rest of the app. All classes below are already defined:

```
app-shell, app-shell-overlay, app-shell-grid
app-chrome
app-deep-card
app-nav-track, app-nav-item, app-nav-item-active
app-icon-button
app-identity-chip
```

Amber-specific nav active state (add if not present):

```css
.app-nav-item-active-amber {
  color: #b45309;              /* amber-700 light */
  background: rgba(251,191,36,0.10);
  border: 1px solid rgba(251,191,36,0.25);
}
```

---

## 17. What Not to Change

- `brandOnboardingSchema` — zero changes.
- Auth flow — session check and redirect pattern from existing pages.
- `getAuthSession`, `clearAuthSession` storage helpers.
- `buildBrandDefaults`, `toBrandPayload` utility functions.
- Design tokens and existing CSS custom properties.
- `ModeToggle` component — use as-is.

---

## 18. Summary of Key Sections

| Section | Purpose | Creator question answered |
|---------|---------|--------------------------|
| Hero identity | Who this brand is | "Is this brand culturally aligned with me?" |
| Social links row | Their channel presence | "Can I see their existing content before pitching?" |
| Identity deck sidebar | Quick commercial signals | "What's their budget and HQ?" |
| Collab intent grid | Targeting preferences | "Do they want a creator like me?" |
| Social presence cards | Channel deep-links | "What's their Instagram/YouTube like?" |
| Track record | Past campaign history | "Are they reliable and fair to work with?" |
| Creator signals panel | At-a-glance readiness | "Is this profile ready enough to pitch?" |
| Footer CTA | Next action | "What do I do now?" |

The page is read-only for visitors. The brand edits their profile through the Brand Profile Studio (`/profile`). Public and studio are two separate surfaces — never merge them.
