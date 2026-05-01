# Campaigns Page — Full UI Build Prompt

> **Scope:** Complete visual and interaction redesign of `CampaignsPage` and `CampaignCardView`.
> Data layer (`data.ts`) is untouched. All static mock data stays as-is.
> Goal: Make every paid user feel the product is built specifically for their role.

---

## 1. Design Philosophy

This is a **command surface**, not a dashboard. The difference matters:

- A dashboard reports. A command surface tells you what to do next.
- Every card must answer four questions in under 3 seconds: **what is this, how healthy is it, what is it worth, and what do I do next.**
- Paid users expect the interface to reduce cognitive load, not add to it.
- The board should feel **wide, calm, and operational** — not cramped or noisy.

**Aesthetic direction:** Refined dark-and-glass premium. Clean glassmorphism surfaces over deep atmospheric backgrounds. Subtle color accents per role (cyan for creators, amber for brands, violet for agencies). Everything feels intentional — no decoration without function.

---

## 2. Design System Anchors

The existing design system tokens must be honored exactly. Do not deviate.

### Color Tokens (from existing system)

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

### Tone Palette (existing, keep as-is)

Each `CampaignCard` has a `tone` field. Use the existing `toneClasses` map for panel borders, chip colors, and metric value colors. Do not change the tone definitions.

### Radius Scale

```
--border-radius-md  → 8px  (chips, inner elements)
--border-radius-lg  → 12px (cards, form elements)
--border-radius-xl  → 16px (lane containers)
```

Cards use `border-radius: 1.8rem` (existing). Lanes use `border-radius: 2rem` (existing). Keep these values.

### Typography Scale

```
font-heading (display font, tracking tight)
font-sans    (body and UI)
font-mono    (metrics, values where appropriate)
```

Eyebrow labels: `0.72rem / font-semibold / uppercase / tracking-[0.22em]`
Card partner: `0.75rem / font-medium / uppercase / tracking-[0.18em]`
Card title: `1.55rem / font-semibold / tracking-[-0.035em] / font-heading`
Body text: `0.875rem / leading-7`
Metric value: `0.9rem / font-semibold / uppercase / tracking-[0.12em]`

### Shadows

```
Cards:       shadow-[0_24px_70px_rgba(2,6,23,0.18)]
Lanes:       shadow-[0_26px_80px_rgba(2,6,23,0.22)]
Stat blocks: shadow-[0_22px_60px_rgba(2,6,23,0.22)]
Action panel: shadow-[0_32px_100px_rgba(2,6,23,0.28)]
```

---

## 3. Page Shell

### Background

```
app-shell          → position: relative; overflow: hidden
app-shell-overlay  → full-bleed atmospheric overlay (existing)
app-shell-grid     → subtle dot/grid pattern (existing)
```

Add two ambient blobs in the shell (existing pattern):
- Top-left: `size-96 bg-cyan-400/12 blur-3xl` — anchors the creator/active energy
- Bottom-right: `size-[26rem] bg-violet-400/12 blur-3xl` — depth and warmth

### Max Width & Padding

```
max-width: 1280px
padding: 0 2rem 3.5rem
```

---

## 4. Navigation Dock (`CampaignDock`)

### Layout

Sticky top, `top: 1rem`, `z-index: 30`.

Outer container: `rounded-[2rem] app-chrome px-4 py-3 sm:px-5`
`app-chrome` = `border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-white/[0.06] backdrop-blur-2xl shadow-[0_8px_32px_rgba(2,6,23,0.14)]`

Inner layout: `flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between`

### Left side

- **Logo block**: 44×44 rounded icon with gradient `from-cyan-300 via-blue-500 to-teal-300`, `text-sm font-bold`. Next to it: app name in `font-heading text-xl font-semibold tracking-tight` + subtitle in `text-xs tracking-[0.08em] text-slate-500`.
- **Nav track**: `app-nav-track` — pill container, hidden below `lg`. Active item gets `app-nav-item-active` (cyan tint, stronger border).

### Right side

- **Search bar**: Full rounded pill, `h-11`, icon + input. Placeholder: `"Search campaigns, creators, briefs, results…"`
- **Identity chip**: Right-aligned, shows `@username` and `roleLabel`. Style: `app-identity-chip rounded-full px-4 py-2.5`.
- **Icon buttons**: ModeToggle (dark/light), Inbox (MessageSquareMore), Notifications (Bell) — all `rounded-full app-icon-button`.
- **Sign out**: `Button size="sm" rounded-full bg-white text-slate-950 hover:bg-cyan-50` with LogOut icon.

---

## 5. Hero Section

Two-column grid on xl: `grid gap-6 py-8 xl:grid-cols-[1.05fr_0.95fr] xl:items-start`

### Left column

```
1. Eyebrow kicker pill
   → rounded-full border border-cyan-300/18 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-50
   → shadow-[0_14px_28px_rgba(34,211,238,0.08)]
   → Content: experience.kicker

2. Title
   → font-heading max-w-4xl text-5xl sm:text-6xl xl:text-7xl
   → font-semibold tracking-[-0.06em]
   → Content: experience.title

3. Description
   → max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300
   → Content: experience.description

4. Stat grid
   → grid gap-4 lg:grid-cols-3
```

### Stat Cards

Each stat card renders `experience.stats[n]`:

```
Container:
  rounded-[1.8rem] border border-slate-200/70 dark:border-white/10
  bg-white/80 dark:bg-white/[0.04]
  p-5 shadow-[0_22px_60px_rgba(2,6,23,0.22)] backdrop-blur-xl

Icon wrapper:
  inline-flex rounded-full border border-cyan-300/18 bg-cyan-300/10 p-2
  text-cyan-700 dark:text-cyan-50
  → Render: <Icon className="size-4" />

Label:
  mt-4 text-[0.72rem] font-semibold uppercase tracking-[0.22em]
  text-cyan-700/80 dark:text-cyan-100/80

Value:
  font-heading mt-3 text-2xl font-semibold tracking-[-0.04em]
  text-slate-950 dark:text-white

Detail:
  mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300
```

### Right column — Action Panel

```
Container:
  relative overflow-hidden rounded-[2.3rem]
  border border-slate-200/70 dark:border-white/10
  bg-white/80 dark:bg-white/[0.04]
  p-6 shadow-[0_32px_100px_rgba(2,6,23,0.28)] backdrop-blur-2xl

Role accent gradient (absolute, top, h-44):
  absolute inset-x-0 top-0 h-44 bg-gradient-to-br opacity-85
  → value: experience.roleAccent
  → creator: "from-cyan-300/28 via-sky-300/16 to-emerald-300/16"
  → brand:   "from-amber-300/26 via-orange-300/14 to-cyan-300/16"
  → agency:  "from-violet-300/24 via-fuchsia-300/16 to-cyan-300/16"

Header row:
  flex items-start justify-between gap-4
  → Left: eyebrow "Action panel" + h2 experience.actionPanelTitle (text-3xl font-heading tracking-[-0.04em])
  → Right: Sparkles icon in cyan rounded-[1.25rem] bordered box (size-13)

Body:
  text-sm leading-7 text-slate-600 dark:text-slate-300
  → Content: experience.actionPanelBody

Action items (grid gap-3):
  Each action = rounded-[1.6rem] border border-slate-200/70 dark:border-white/10
                bg-slate-100/90 dark:bg-slate-950/32 px-4 py-4
  Inside: flex items-start gap-3
    Icon: size-10 rounded-[1rem] border border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:text-cyan-50
    Text: font-heading text-2xl font-semibold tracking-[-0.04em] + description text-sm leading-6
```

---

## 6. Campaign Mode Switcher

```
Section: py-4

Left block:
  Eyebrow: "Campaign mode" (tracking-[0.22em] text-[0.72rem])
  Active mode label: font-heading text-4xl font-semibold tracking-[-0.05em]
  Mode description: max-w-2xl text-sm leading-7

Right block (mode buttons):
  flex flex-wrap gap-2

Each button:
  rounded-full border px-4 py-2.5 text-sm transition
  
  Active state:
    border-cyan-300/30 bg-cyan-300/12 text-cyan-700 dark:text-cyan-50
    shadow-[0_14px_28px_rgba(34,211,238,0.08)]
  
  Inactive state:
    border-slate-200/70 dark:border-white/10
    bg-white/80 dark:bg-white/[0.04]
    text-slate-600 dark:text-slate-300
    hover:bg-white/[0.08] hover:text-slate-950 dark:hover:text-white
```

Mode labels come from `campaignModes` array in `data.ts`. Use `startTransition` on click for smooth updates.

---

## 7. Campaign Board (Lane Grid)

```
Section: grid gap-5 xl:grid-cols-4
```

### Lane Container

```
rounded-[2rem] border border-slate-200/70 dark:border-white/10
bg-white/80 dark:bg-white/[0.04]
p-4 shadow-[0_26px_80px_rgba(2,6,23,0.22)] backdrop-blur-2xl
```

### Lane Header

```
space-y-2 px-2 pb-4 pt-2

Eyebrow: text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80
         → Content: lane.label

Count:   font-heading text-3xl font-semibold tracking-[-0.04em]
         → Content: "{lane.cards.length} cards live"

Desc:    text-sm leading-6 text-slate-600 dark:text-slate-300
         → Content: lane.description
```

### Empty State (no lanes match)

When `lanes.length === 0`:

```
xl:col-span-4 wrapper

Inner card:
  rounded-[2rem] border border-slate-200/70 dark:border-white/10
  bg-white/80 dark:bg-white/[0.04]
  p-8 text-center shadow-[0_30px_90px_rgba(2,6,23,0.2)] backdrop-blur-2xl

Eyebrow: "No match"
Heading: "Broaden the search or switch the campaign mode."
Body:    "This board is filtering by campaign mode and your search query at the same time,
         so a lighter query usually brings the board back."
```

---

## 8. Campaign Card (`CampaignCardView`)

This is the highest-priority component. Every detail below is deliberate.

### Anatomy (top to bottom)

```
1. Card shell
2. Partner + Title row (with metric badge)
3. Summary text
4. ── ROLE-SPECIFIC PRIMARY SIGNAL ──
5. Metric block
6. Chips row
```

### Shell

```
relative overflow-hidden rounded-[1.8rem] border p-5
shadow-[0_24px_70px_rgba(2,6,23,0.18)]
before:absolute before:inset-0 before:opacity-90
→ Apply: toneClasses[card.tone].panel

Plus noise layer:
  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.02),transparent_40%)]" />

Inner content wrapper:
  relative space-y-4
```

### Row 1: Partner + Title + Metric Badge

```
flex items-start justify-between gap-3

Left side:
  <div className="space-y-2">
    Partner:
      text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400

    Title:
      font-heading text-[1.55rem] font-semibold leading-[1.08] tracking-[-0.035em]
      text-slate-950 dark:text-white
      (REDUCED from 1.9rem — was too large for the card width)
  </div>

Right side (metric badge):
  rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]
  → Apply: toneClasses[card.tone].chip
  → Content: card.metricLabel
```

### Row 2: Summary

```
text-sm leading-7 text-slate-600 dark:text-slate-300
→ Content: card.summary
```

### Row 3: Role-Specific Primary Signal

This section adapts based on which `modes` a card belongs to and the nature of its data. Guidelines:

**For cards with `modes` including `ACTIVE` and a time-sensitive `metricValue`:**
Show a status strip:
```
rounded-[0.9rem] px-3 py-2 text-xs font-semibold
→ If card.tone === "rose" or card urgency implies blocked:
    bg-rose-50/80 dark:bg-rose-950/30
    border border-rose-200/60 dark:border-rose-300/20
    text-rose-700 dark:text-rose-200
    Prefix with: "⚡" or a dot indicator
→ If card.tone === "emerald" (healthy delivery):
    Use emerald tints, prefix with "✓"
→ If card.tone === "violet" (in review):
    Use violet tints, prefix with timing signal
→ Content: card.metricValue (the delivery/status line)
```

**For cards in `MATCHES` mode with a fit percentage in `metricValue`:**
Show a compact fit bar:
```
flex items-center gap-3
  Label: text-xs text-slate-500 dark:text-slate-400 "Fit"
  Bar: h-1.5 rounded-full bg-slate-200/60 dark:bg-white/10 flex-1
       Inner fill: rounded-full bg-cyan-400 dark:bg-cyan-300
       Width: parse percentage from card.metricValue (e.g. "92% match" → 92%)
  Value: text-xs font-semibold text-cyan-700 dark:text-cyan-200
         → card.metricValue
```

**For cards in `PIPELINE` with a budget range in `metricValue`:**
Show the deal value prominently inline (no extra wrapper needed — it surfaces in the metric block below with emphasis).

**For cards in `REPORTS` mode:**
Show a performance note pill:
```
inline-flex items-center gap-1.5 rounded-full
border border-emerald-200/60 dark:border-emerald-300/20
bg-emerald-50/80 dark:bg-emerald-950/30
px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-200
→ Content: card.metricValue
```

### Row 4: Metric Block

```
rounded-[1.3rem] border border-slate-200/70 dark:border-white/10
bg-white/80 dark:bg-white/[0.04] px-4 py-3

Label:
  text-xs font-semibold uppercase tracking-[0.18em]
  text-slate-500 dark:text-slate-400

Value:
  mt-2 text-sm font-semibold uppercase tracking-[0.12em]
  → Apply: toneClasses[card.tone].metric
```

### Row 5: Chips

```
flex flex-wrap gap-2

Each chip:
  rounded-full border border-slate-200/70 dark:border-white/10
  bg-white/88 dark:bg-white/[0.06]
  px-3 py-1.5 text-xs font-medium
  text-slate-700 dark:text-slate-200

Special chip overrides:
  If chip text implies a status (contains "review", "invite", "live", "blocked", "completed"):
    → Use info/warning/danger/success tints from design system instead of neutral

  If chip text is a platform name (Instagram, YouTube, TikTok, LinkedIn):
    → Add a subtle platform indicator with slightly stronger border tint
```

---

## 9. Footer Sections

### System Principles Block

```
Section: pt-8
Grid: xl:grid-cols-[1.04fr_0.96fr] gap-6

Left card (System principles):
  rounded-[2.3rem] border ... bg-white/80 dark:bg-white/[0.04] p-6 ... backdrop-blur-2xl

  Header:
    Eyebrow: "System principles"
    H2: "Campaigns should stay connected to identity, proof, and deal flow."
    Body: paragraph about Tierloom's campaign surface

  Principle cards (grid md:grid-cols-3 gap-3):
    Each: rounded-[1.6rem] border ... bg-slate-100/90 dark:bg-slate-950/30 p-4
      Title: font-heading text-2xl font-semibold tracking-[-0.04em]
      Body:  text-sm leading-6 text-slate-600 dark:text-slate-300

    Content:
      1. "Identity-aware matching" — "Use creator, brand, or agency context to rank what matters first."
      2. "Live execution visibility" — "Keep approval and delivery pressure visible alongside new pipeline."
      3. "Proof after completion" — "Closed programs should strengthen future trust and routing."

Right card (Campaign insights):
  Same shell styles as left card

  Header:
    Eyebrow: "Campaign insights"
    H2: "Read the system, not only the tasks."

  Insight items (space-y-3):
    Each insight from experience.insights:
      rounded-[1.6rem] border ... bg-slate-100/90 dark:bg-slate-950/30 p-4
        Label:  text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400
        Value:  font-heading mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white
        Detail: mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300

  Footer buttons (flex flex-wrap gap-3):
    "Back to Pulse" → getProductHomeHref() — white bg, slate-950 text, Compass icon
    "Open profile studio" → /profile — ghost variant with border, FileText icon
```

---

## 10. State Pages (`CampaignsStatePage`)

Used for loading, redirecting, unauthenticated, and error states.

### Layout

```
main.app-shell (same shell as main page)
  app-shell-overlay + app-shell-grid

  Inner:
    relative mx-auto flex min-h-screen w-full max-w-6xl
    items-center px-6 py-12 lg:px-8

  Grid:
    grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center
```

### Left Column

```
space-y-6

1. Eyebrow pill (same style as hero kicker)
   → eyebrow prop

2. Title + Description:
   font-heading max-w-2xl text-5xl sm:text-6xl font-semibold tracking-[-0.055em]
   + description: max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300

3. Actions: flex flex-wrap gap-3
   → actions prop (ReactNode)
```

### Right Column — Feature Preview Grid

```
grid gap-4 rounded-[2.3rem] border border-slate-200/70 dark:border-white/10
bg-white/80 dark:bg-white/[0.04] p-5
shadow-[0_40px_120px_rgba(2,6,23,0.35)] backdrop-blur-2xl
sm:grid-cols-2

Four fixed preview cards (these never change — they describe the product):
  Each: rounded-[1.7rem] app-deep-card p-5
    Eyebrow: text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700/80 dark:text-cyan-100/80
    Title:   font-heading mt-3 text-2xl font-semibold tracking-[-0.04em]

  Content:
    "Pipeline" → "See campaign motion without trapping the team in a spreadsheet grid."
    "Matches"  → "Keep fit signals and shortlist quality visible where decisions happen."
    "Active"   → "Bring delivery, revisions, and approvals back into one operating surface."
    "Reports"  → "Treat closed work as future proof, not archived admin residue."
```

---

## 11. CSS Class Reference

These utility classes are referenced throughout and must be defined in globals.css / design system:

```css
.app-shell {
  position: relative;
  min-height: 100vh;
  background: /* dark atmospheric base or light equivalent */;
}

.app-shell-overlay {
  position: absolute;
  inset: 0;
  /* Subtle gradient overlay for depth */
}

.app-shell-grid {
  position: absolute;
  inset: 0;
  /* Dot grid or subtle line grid pattern */
  pointer-events: none;
}

.app-chrome {
  border: 1px solid rgba(148, 163, 184, 0.7);   /* light */
  /* dark: border-white/10 */
  background: rgba(255,255,255,0.8);              /* light */
  /* dark: bg-white/[0.06] */
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
}

.app-nav-track {
  background: rgba(248,250,252,0.8);
  /* dark: bg-white/[0.06] */
  border: 1px solid rgba(226,232,240,0.7);
  /* dark: border-white/10 */
}

.app-nav-item {
  padding: 0.4rem 1rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text-secondary);
  transition: all 150ms;
}

.app-nav-item:hover {
  color: var(--color-text-primary);
  background: rgba(255,255,255,0.6);
}

.app-nav-item-active {
  color: #0e7490;              /* cyan-700 in light */
  background: rgba(34,211,238,0.1);
  border: 1px solid rgba(34,211,238,0.25);
}

.app-deep-card {
  background: rgba(255,255,255,0.6);
  /* dark: bg-white/[0.04] */
  border: 1px solid rgba(226,232,240,0.7);
  /* dark: border-white/8 */
}

.app-identity-chip {
  background: rgba(248,250,252,0.8);
  /* dark: bg-white/[0.06] */
  border: 1px solid rgba(226,232,240,0.7);
  /* dark: border-white/10 */
  text-align: right;
}

.app-search {
  background: rgba(248,250,252,0.8);
  /* dark: bg-white/[0.06] */
  border: 1px solid rgba(226,232,240,0.7);
  /* dark: border-white/10 */
  backdrop-filter: blur(8px);
}

.app-search:focus-within {
  border-color: rgba(34,211,238,0.4);
  box-shadow: 0 0 0 3px rgba(34,211,238,0.08);
}

.app-search-icon {
  color: var(--color-text-tertiary);
  flex-shrink: 0;
}

.app-search-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  font-size: 0.875rem;
  color: var(--color-text-primary);
  min-width: 0;
}

.app-search-input::placeholder {
  color: var(--color-text-tertiary);
}

.app-icon-button {
  background: rgba(248,250,252,0.7);
  /* dark: bg-white/[0.04] */
  border: 1px solid rgba(226,232,240,0.7);
  /* dark: border-white/10 */
  transition: all 150ms;
}

.app-icon-button:hover {
  background: rgba(255,255,255,0.9);
  /* dark: bg-white/[0.1] */
}
```

---

## 12. Responsive Breakpoints

```
Mobile (< 640px):
  - Dock stacks vertically
  - Hero is single column
  - Stat grid is 1 column
  - Board is 1 column (all lanes stacked)
  - Mode switcher wraps

Tablet (640px–1280px):
  - Dock: search and actions on separate row
  - Hero: single column
  - Stat grid: 3 columns (lg:grid-cols-3)
  - Board: 1-2 columns
  - State page: 2-column preview grid (sm:grid-cols-2)

Desktop (1280px+):
  - Dock: single row (xl:flex-row)
  - Hero: two columns (xl:grid-cols-[1.05fr_0.95fr])
  - Board: 4 columns (xl:grid-cols-4)
  - Footer: two columns (xl:grid-cols-[1.04fr_0.96fr])
  - Mode switcher: label left, buttons right (xl:flex-row xl:items-end xl:justify-between)
```

---

## 13. Interaction & Motion

### Mode Switching

Wrap `setActiveMode` in `startTransition`. The board re-renders with card filtering. No explicit animation needed — React's transition handles perceived smoothness.

### Search Filtering

Use `useDeferredValue(query.trim().toLowerCase())` — already in the component. The deferred value means typing feels instant while filtering is non-blocking.

### Card Rendering

Cards within a lane use `space-y-4`. No stagger animation needed — the board should feel immediate, not theatrical.

### Focus & Hover

- Search bar: focus ring `box-shadow: 0 0 0 3px rgba(34,211,238,0.08)` + border to cyan
- Mode buttons: smooth `transition` on background/color
- Icon buttons: smooth hover background lift
- Cards: no hover transform — they are content, not interactive elements

### Dark Mode

All surfaces use dark-mode variants. The `ModeToggle` component handles this. Every class above includes both `light` and `dark:` variants.

---

## 14. Data Wiring

Campaign feed data comes from the API through `useSearchCampaignsQuery`, then maps server records with `fromCampaignRecordToCreatorCampaign`. `data.ts` only carries shared campaign types and UI mode metadata.

### Experience fields used

| Field | Where used |
|---|---|
| `experience.kicker` | Hero eyebrow pill |
| `experience.title` | Hero h1 |
| `experience.description` | Hero paragraph |
| `experience.roleLabel` | Dock identity chip subtitle |
| `experience.roleAccent` | Action panel gradient class |
| `experience.stats[]` | Stat grid (icon, label, value, detail) |
| `experience.actionPanelTitle` | Action panel h2 |
| `experience.actionPanelBody` | Action panel body text |
| `experience.actions[]` | Action panel item list (icon, label, description) |
| `experience.lanes[]` | Board section headers + card groups |
| `experience.lanes[].cards[]` | CampaignCardView instances |
| `experience.insights[]` | Footer insights block |

### Card fields used

| Field | Where used |
|---|---|
| `card.partner` | Card partner eyebrow |
| `card.title` | Card title |
| `card.summary` | Card summary text |
| `card.tone` | Panel class, chip class, metric color |
| `card.metricLabel` | Badge at top-right + metric block label |
| `card.metricValue` | Role-specific signal + metric block value |
| `card.chips[]` | Chips row |
| `card.modes[]` | Used in lane filtering (not rendered directly) |

### Filtering logic (keep as-is)

```typescript
const lanes = experience.lanes
  .map((lane) => ({
    ...lane,
    cards: lane.cards.filter((card) => {
      if (!card.modes.includes(activeMode)) return false;
      if (!deferredQuery) return true;
      const haystack = [card.title, card.partner, card.summary, ...card.chips]
        .join(" ").toLowerCase();
      return haystack.includes(deferredQuery);
    }),
  }))
  .filter((lane) => lane.cards.length > 0);
```

---

## 15. Accessibility

- All icon-only buttons must have `aria-label` props
- Search input is wrapped in `<label>` (existing pattern — keep it)
- Mode buttons use `type="button"` (existing — keep it)
- Color is never the sole signal — chip text always carries meaning independently of color
- Focus rings on all interactive elements (search bar, buttons, mode switcher)
- Dark mode is fully supported via Tailwind dark variants

---

## 16. What Not to Change

- Keep campaign content API-backed. Do not reintroduce static campaign catalogs or mock campaign records.
- Auth flow — `useEffect` bootstrap pattern, session check, redirect logic
- `creatorCampaignModes` array and `CampaignMode` type
- `toneClasses` map — the tone system is well-defined and should be preserved
- Route logic (`getProductHomeHref`, `getWorkspaceHref`, `getOnboardingHref`)
- `clearAuthSession`, `getAuthSession` storage helpers

---

## 17. Summary of Key Changes vs. Current Code

| Area | Current | Target |
|---|---|---|
| Card title size | `text-[1.9rem]` | `text-[1.55rem]` — less dominant, cleaner read |
| Card metric label | Shown twice (badge + block) | Badge stays; block shows full value with tone color |
| Card chips | All neutral identical style | Three semantic types: status (tinted), platform, context |
| Card primary signal | None — only the metric block | Role-specific signal row between summary and metric |
| Lane header count | `"{n} cards live"` | Keep — it's clean |
| Mode button layout | Flex wrap right | Same, but tighten spacing on mobile |
| Action panel actions | `text-2xl` label | Slightly smaller: `text-xl` — stops feeling oversized at mobile widths |

The goal is surgical refinement, not a rebuild. Every surface in the existing code is close to right — the improvements are in hierarchy, scannability, and the role-specific primary signal in each card.
