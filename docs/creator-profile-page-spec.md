# Tierloom Creator Profile Page Specification

## 1. Purpose

This document defines the refined creator profile page for Tierloom.

The goal is not to reproduce LinkedIn literally. The goal is to borrow LinkedIn's strengths in clarity, hierarchy, and credibility, then translate them into a creator-first surface that feels native to Tierloom.

On Tierloom, the profile is not a side feature. The profile is the product.

It must help three things happen quickly:

- a creator presents identity with confidence
- a brand or agency understands fit and trust without extra calls
- the page converts curiosity into action: save, message, invite, shortlist, or open media kit

---

## 2. Product Positioning

The page should feel like a blend of:

- a premium public identity page
- a living media kit
- a trust dashboard
- a social proof surface
- a collaboration readiness sheet

It should not feel like:

- a resume trapped inside a corporate template
- a plain influencer marketplace card
- a vanity metrics page
- a generic LinkedIn clone

Tierloom's creator profile should communicate:

- identity
- trust
- proof
- discoverability
- creative personality
- working style
- commercial clarity

---

## 3. What We Keep From LinkedIn, And What We Change

### 3.1 What We Keep

- strong visual hierarchy at the top of the page
- immediate access to identity basics: name, headline, location, actions
- visible edit affordances for the owner
- credibility cues near the hero area
- clear section stacking from high-level identity to deeper detail

### 3.2 What We Change For Tierloom

- banner becomes creator-brand storytelling, not generic corporate wallpaper
- follower count stops being the hero metric; verified trust and proof matter more
- affiliations become richer creator signals: platforms, brand work, audience fit, media kit, badges, reviews
- right rail becomes a useful context rail, not an ad column
- the page becomes more editorial and atmospheric, with open space, glass surfaces, and layered proof blocks
- public identity and buyer-readiness live in one continuous story

### 3.3 Core Design Thesis

LinkedIn answers: "Who is this professional?"

Tierloom must answer:

- who is this creator
- why should I trust them
- what kind of work do they do best
- what proof backs that up
- how easy are they to work with
- what should I do next

---

## 4. Visual Direction Aligned With Tierloom

The profile page must follow the existing Tierloom visual system already established in the client.

### 4.1 Theme Anchors

| Layer | Tierloom Direction |
| --- | --- |
| Base canvas | Warm ivory and soft off-white background, never a flat cold white |
| Surface style | Frosted glass cards with subtle blur, soft borders, and premium shadows |
| Primary highlight | Cyan to blue signal color for active, verified, and navigation emphasis |
| Secondary highlight | Teal or emerald for healthy trust signals, availability, and positive system states |
| Warm accent | Amber for premium moments, reviews, and momentum highlights |
| Base text | Deep slate, never pure black |
| Dark mode | Midnight navy surfaces with preserved cyan and amber glow accents |

### 4.2 Token-Level Translation

These directions should map back to the current theme tokens in `app/globals.css`:

- `--background`: warm ivory page base
- `--foreground`: deep slate primary text
- `--primary`: cobalt-cyan action and signal emphasis
- `--secondary`: soft seafoam support surfaces
- `--accent`: warm amber highlight
- `--border`: gentle neutral border with low contrast

### 4.3 Typography

| Text role | Font direction |
| --- | --- |
| Hero name and section titles | `font-heading` using Iowan Old Style / serif display |
| Body copy, metadata, chips, and labels | `font-sans` using Avenir Next / clean premium sans |
| Numeric stats and small technical labels | Sans with strong weight and tight tracking |

Typography should feel:

- editorial
- premium
- calm
- intelligent
- not overly corporate

### 4.4 Shape Language

| Element | Recommended radius |
| --- | --- |
| Hero cards | 2.2rem to 2.5rem |
| Standard section cards | 1.8rem to 2.2rem |
| Small utility cards | 1.4rem to 1.7rem |
| Pills and chips | full rounded |

### 4.5 Background System

The page background should keep the existing Tierloom approach:

- warm light vertical gradient
- faint cyan glow near the top
- a softer teal or amber glow in a secondary corner
- very subtle grid texture in the shell

The goal is to feel like a network surface with atmosphere, not a plain document.

### 4.6 Motion

Motion should be restrained and meaningful:

- soft fade and lift on first load
- hover rise on proof cards
- subtle glow on primary actions
- no noisy micro-interactions

---

## 5. Page Architecture

The page should not use a strict LinkedIn left-column and right-sidebar clone.

Instead, it should use an open asymmetric layout that still preserves hierarchy.

### 5.1 Desktop Layout

Recommended desktop shell:

- max width around 1440px to 1600px
- generous outer padding
- sticky top chrome
- primary content arranged in a 12-column grid

Recommended structure:

1. top dock / public profile chrome
2. hero identity canvas
3. signal belt
4. featured proof rack
5. portfolio and social proof band
6. reviews and endorsements band
7. career arc and credentials band
8. context rail modules
9. bottom conversion band

### 5.2 Grid Behavior

Recommended split:

- hero row: 8 columns main / 4 columns context
- middle bands: mixed 7/5 and 6/6 layouts depending content density
- context rail can collapse below main content on smaller widths

### 5.3 Tablet Layout

- top dock stays single-row or wraps to two rows
- hero becomes stacked
- actions remain visible without forcing a menu
- context rail drops below hero and above long-form sections

### 5.4 Mobile Layout

- one-column flow
- hero image shorter and cleaner
- avatar remains overlapped for identity continuity
- primary CTA row becomes horizontally scrollable if needed
- metrics become swipeable cards or a compact 2-column grid
- proof rack becomes stacked cards with stronger tap targets

---

## 6. Global Top Chrome

The public profile page should use the same visual family as Pulse and the current public creator page.

### 6.1 Top Dock Content

- Tierloom mark
- product label such as `creator identity`
- optional mode tabs: Identity, Proof, Reviews, Signals
- search or quick discovery entry if relevant
- owner actions when session-backed
- theme toggle

### 6.2 Dock Tone

- glass panel
- rounded full-width shell
- soft border
- blur
- premium but quiet

This should feel like a public brand bar, not a dense utility navbar.

---

## 7. Hero Identity Canvas

This is the most important area on the page.

It should combine the strongest parts of LinkedIn's profile top section with Tierloom's editorial creator positioning.

### 7.1 Hero Composition

The hero should include:

- cover image
- avatar
- identity block
- trust chips
- key metrics
- action cluster
- quick context facts

### 7.2 Cover Image

### Role

The cover image should express creator identity, category, and mood.

### Direction

Do not default to a generic tech abstraction unless the creator is actually tech-positioned.

Preferred cover treatments:

- editorial collage from creator work
- branded still from top content formats
- subtle motion poster aesthetic
- niche-specific visual system
- media-kit style banner with layered gradients and work textures

### Visual treatment

- wide rectangular ratio between 4:1 and 5:1
- slight dark or tinted overlay to support text legibility
- edge-to-edge within hero card
- round outer corners matching Tierloom surface language

### Owner affordance

- pencil or edit icon at top-right
- hover state shows `Edit cover`
- owner can upload, crop, reposition, or reset

### 7.3 Avatar

### Position

- bottom-left overlap on hero cover
- crosses the boundary between cover and identity content

### Treatment

- circular image
- thick soft ring or white border on light mode
- secondary glow ring in dark mode
- large enough to feel personal and creator-first

### Optional enhancements

- verified ring if primary account is fully verified
- micro badge for career tier if visually useful

### 7.4 Name Row

Must include:

- full creator display name
- verification icon when applicable
- career tier badge
- optional pronouns if user chooses

Name should be the largest text on the page.

### 7.5 Headline And Tagline

The identity stack should use two layers:

- `headline`: professional positioning line, similar to LinkedIn but creator-shaped
- `tagline`: shorter emotional or niche-defining line for cards and previews

Example structure:

- headline: `Tech educator and product storyteller helping SaaS brands turn complex ideas into trust-building content`
- tagline: `Education-first creator with YouTube and LinkedIn gravity`

### 7.6 Bio Summary

The bio should appear directly below the headline area, but stay concise above the fold.

Rules:

- 2 to 4 lines in desktop default
- expanded state for longer bio
- written as positioning, not diary text
- should answer audience, style, and commercial fit

### 7.7 Identity Meta Row

This row should show:

- location
- primary platform
- languages
- availability
- public profile slug or contact entry point

This replaces LinkedIn's simple location and contact row with richer creator context.

### 7.8 Trust Chip Row

Trust chips should sit close to the hero and communicate fast signals such as:

- Verified platform
- Media kit ready
- Open to work
- Audience verified
- Fast responder
- On-time delivery
- Repeat brand collaborations
- Exclusive partnerships available

These should feel scan-friendly and premium, not loud.

### 7.9 Primary Action Cluster

Public viewer actions:

- Follow
- Message
- Save creator
- Share profile
- Open media kit
- More

Brand or agency viewer actions:

- Invite to campaign
- Shortlist
- Save to list
- Message
- Open media kit

Owner actions:

- Edit profile
- Add section
- Preview as brand
- Share profile
- More

Primary CTA order should depend on viewer type.

### 7.10 Hero Metrics Strip

Unlike LinkedIn, Tierloom should not spotlight only followers and network size.

Visible metrics should be a mix of trust, proof, and performance.

Recommended top four:

- total reach or verified followers
- average engagement rate
- average rating
- completed campaigns

Secondary metrics that may appear in expandable or rotating cards:

- response rate
- average response time
- on-time delivery rate
- endorsements count
- profile score
- portfolio views

Each metric card should include:

- icon
- short uppercase label
- value
- one-sentence explanation

---

## 8. Context Rail Beside The Hero

The right-side companion area should be useful, not filler.

It should feel like an intelligent buyer context rail.

### 8.1 Module 1: Quick Fit Card

Should summarize:

- niches
- content formats
- working regions
- collaboration style

This helps a buyer understand fit in seconds.

### 8.2 Module 2: Availability And Commercial Context

Should include:

- rate range if public
- booking posture
- availability date
- exclusivity availability
- ideal engagement types

Tone:

- transparent
- premium
- not salesy

### 8.3 Module 3: Media Kit Entry

This should be a visually stronger card than a basic link.

Recommended content:

- media kit title
- short intro text
- view count or freshness if appropriate
- CTA: `Open media kit`

### 8.4 Module 4: Profile Context

Owner view:

- public URL
- profile language
- visibility state
- profile completion score

Visitor view:

- shared mutual topics
- audience region overlap
- similar creator suggestions
- platform relevance note

Do not reserve dead space for ads.

---

## 9. Section Order Below The Fold

The scrolling sequence should feel intentional.

Recommended order:

1. Featured proof rack
2. Social verification and audience intelligence
3. Portfolio gallery
4. Reviews and testimonials
5. Endorsements and skill graph
6. Career arc
7. Education and certifications
8. Related creators or conversion footer

This order lets the page move from promise to proof to deeper trust.

---

## 10. Featured Proof Rack

This is one of Tierloom's differentiators and should be more prominent than LinkedIn's generic activity modules.

### 10.1 Purpose

Proof blocks should help a buyer understand:

- what the creator made
- for whom
- in what format
- with what result
- why it matters

### 10.2 Card Structure

Each proof card should include:

- project title
- client or campaign name
- platform
- format tags
- short summary
- result headline
- proof tags
- optional thumbnail or media preview
- CTA such as `View case study`

### 10.3 Example Proof Themes

- launch storytelling
- UGC performance case
- educational series
- repeat brand collaboration
- audience trust campaign
- cross-platform narrative rollout

### 10.4 Recommended Presentation

- 2-column card grid on desktop
- strong top gradient wash by tone
- hover lift
- visible tags
- clear visual separation from portfolio assets

Portfolio shows output. Proof rack shows business relevance.

---

## 11. Social Verification Layer

This is a signature Tierloom section and should be clearly different from a simple social link list.

### 11.1 Purpose

Show that audience and platform claims are verified through connected accounts and sync provenance.

### 11.2 Card Contents Per Platform

- platform icon
- handle
- verification status
- OAuth connection state
- last sync time
- follower count
- engagement rate
- average views or impressions
- authenticity or fake-follower quality signal if available

### 11.3 Display Logic

- primary verified platform appears first
- unverified platforms appear lower and visually quieter
- sync freshness should be visible but not alarming

### 11.4 Tone

This section should feel data-trustworthy, not over-engineered.

---

## 12. Audience Intelligence Module

This section should help brands and agencies judge fit without exposing overly sensitive raw data.

### 12.1 Recommended Views

- top geographies
- top age groups
- audience interests
- platform source labels

### 12.2 Component Format

Use compact visual summaries:

- mini bars
- pills with percentages
- maps only if the data is strong enough

### 12.3 Rules

- show only aggregated audience data
- label the data source if available
- avoid overloading the page with analytics dashboard complexity

This should feel like a clean buyer insight layer, not an analyst console.

---

## 13. Portfolio Gallery

Portfolio is the visual evidence layer.

### 13.1 Purpose

Help visitors quickly see actual output quality and format range.

### 13.2 Card Contents

- thumbnail
- title
- media type
- platform
- brand name
- publication date
- likes, comments, views, or engagement if available
- featured badge if pinned

### 13.3 Grid Behavior

- masonry-style visual rhythm if asset types vary
- standard card grid if implementation needs simplicity
- featured items can span larger

### 13.4 Differentiation From Proof Rack

- portfolio = what was made
- proof rack = why it worked

Both are needed.

---

## 14. Reviews And Testimonials

This section should carry emotional trust.

### 14.1 Source

Backed by real `Review` records tied to deals where possible.

### 14.2 Card Contents

- star rating
- title if present
- short quote
- giver name
- giver role or company
- deal or collaboration context
- optional brand response

### 14.3 Rating Depth

When expanded, individual review dimensions can appear:

- communication
- quality
- timeliness
- professionalism
- results

This is stronger than a flat 5-star surface.

### 14.4 Tone

Reviews should sound human and high-trust.

Use warm accent tones sparingly here.

---

## 15. Endorsements And Skills

This section should feel closer to creator capability mapping than a plain list of buzzwords.

### 15.1 Core Content

- skill tags
- endorsement counts per skill
- selected peer or brand comments
- top capability lanes

### 15.2 Recommended Presentation

- skill cards or clusters
- number of endorsements visible
- optional sorting by relevance or trust weight

### 15.3 Example Skills

- Video editing
- Brand storytelling
- Creative strategy
- UGC scripting
- Educational content
- Campaign reporting

This section should answer: "What is this creator actually strong at?"

---

## 16. Career Arc

Tierloom should preserve LinkedIn's best professional-history idea, but adapt it for modern creator careers.

### 16.1 Purpose

Show that creators have a career arc, not just posts.

### 16.2 Content Types

- creator roles
- ambassador programs
- long-term brand relationships
- full-time or part-time work experience
- notable media roles
- verified deal-linked experiences

### 16.3 Card Structure

- title
- organization name
- logo
- date range
- location
- short description
- linked deal badge if verified through Tierloom

### 16.4 Tone

This should feel lighter and more visual than LinkedIn's text-heavy experience timeline.

---

## 17. Education And Certifications

This section is secondary, but still valuable for certain creator categories such as education, finance, health, and B2B expertise.

### 17.1 Education

Show:

- institution
- degree
- field
- years
- optional description

### 17.2 Certifications

Show:

- certificate name
- issuer
- issue date
- expiry date if relevant
- verification state
- credential link

### 17.3 Display Rule

Keep compact unless the creator's domain makes credentials central to trust.

---

## 18. Badge And Tier Layer

Tierloom's badge system and creator tier should be visually meaningful.

### 18.1 Why It Matters

This is not vanity decoration.

Badges and tiers are tied to platform trust and opportunity gating.

### 18.2 Recommended UI

- a tier badge near the name
- a badge shelf lower in the page
- tooltips or inline descriptions explaining what a badge means

### 18.3 Good Badge Categories

- career tier
- fast responder
- top performer
- repeat brand trusted
- audience verified
- premium seasonal award

### 18.4 Rule

Explain significance clearly so users understand why a badge matters operationally.

---

## 19. Media Kit Integration

The profile and media kit should feel connected, not duplicated.

### 19.1 Principle

The public creator profile is the broad trust surface.

The media kit is the focused buying surface.

### 19.2 What The Profile Should Show

- media kit teaser card
- intro text
- selected sections preview
- CTA to open full kit

### 19.3 What It Should Not Do

- dump the entire media kit inline
- force the profile to feel like a PDF export

---

## 20. Social Network Layer

Because Tierloom is also a social and professional network, the profile should acknowledge relational context.

### 20.1 Public-Facing Social Signals

- followers
- following or creator network count if product chooses to expose it
- saved by brands
- mutual follows or shared niches when signed in

### 20.2 Recommended Related Modules

For public visitors:

- similar creators
- creators often shortlisted together
- profiles in adjacent niches

For owners:

- recent profile views
- saved-by-brand trends
- new endorsements
- profile momentum summary

This is the right Tierloom replacement for LinkedIn's `Who your viewers also viewed`.

---

## 21. Owner-Only Editing Model

The creator should be able to maintain the page from a clear profile studio, but public owner affordances should still exist on-page.

### 21.1 Edit Entry Points

- cover edit button
- avatar edit button
- hero edit button
- section-level edit icons
- add section button
- visibility toggle for optional modules

### 21.2 Suggested Owner Controls

- edit profile
- rearrange sections
- pin proof blocks
- manage featured portfolio
- customize media kit visibility
- update social verification
- switch public visibility of badges and testimonials

### 21.3 Strategic Guidance Layer

Owner view should surface lightweight profile improvement prompts such as:

- headline needs sharpening
- no proof block added yet
- social sync stale
- missing rate context
- missing audience insight

This keeps the profile page tied to progression, not just display.

---

## 22. Empty And Partial States

The page must still feel intentional when data is incomplete.

### 22.1 New Creator State

If the creator is new:

- show strong hero identity
- show starter chips
- hide empty advanced sections
- replace missing proof with guided prompts for the owner

### 22.2 Missing Verification

If no social profiles are verified:

- do not fake authority
- show a muted trust card
- explain that verification strengthens discoverability

### 22.3 No Reviews Yet

Show:

- clean placeholder
- note that reviews appear after completed deals
- optionally surface endorsements or proof instead

### 22.4 No Media Kit Yet

Use:

- teaser card with owner CTA to create or publish one
- do not leave a blank slot

---

## 23. Viewer-Specific Variants

The page should adapt subtly based on who is viewing.

### 23.1 Anonymous Viewer

Show:

- identity
- proof
- public social verification
- media kit CTA
- share and follow actions

Hide:

- private profile analytics
- shortlist-specific tools

### 23.2 Brand Or Agency Viewer

Prioritize:

- invite to campaign
- shortlist
- save to list
- media kit
- audience fit
- response and delivery trust

### 23.3 Creator Owner

Prioritize:

- edit profile
- profile score
- section visibility
- proof curation
- analytics and momentum

---

## 24. Accessibility And UX Rules

The page should remain premium without sacrificing usability.

Required rules:

- sufficient contrast on glass surfaces
- text over cover image must always remain legible
- keyboard access for action cluster and section controls
- icon-only buttons need labels
- interactive chips should not rely only on color
- mobile actions must remain thumb-friendly

---

## 25. Recommended Content Hierarchy

The order of importance on the page should be:

1. name and trust status
2. headline and positioning
3. primary actions
4. trust metrics
5. proof rack
6. platform and audience verification
7. visual portfolio
8. working style and commercial context
9. reviews and endorsements
10. career and credentials

If space becomes tight, lower-order modules should collapse first.

---

## 26. Data Mapping To Existing Tierloom Models

| UI section | Primary backend source |
| --- | --- |
| Name, avatar, cover | `User.firstName`, `User.lastName`, `User.avatarUrl`, `User.coverImageUrl` |
| Headline, tagline, bio, slug | `CreatorProfile.headline`, `CreatorProfile.tagline`, `CreatorProfile.bio`, `CreatorProfile.profileSlug` |
| Location and languages | `CreatorProfile.city`, `state`, `country`, `languages` |
| Niche and formats | `CreatorProfile.niches`, `contentTypes`, `contentStyle`, `primaryPlatform` |
| Tier and readiness | `CreatorProfile.careerTier`, `profileScore`, `tierUpdatedAt`, `tierNextReviewAt` |
| Commercial context | `minRate`, `maxRate`, `currency`, `isOpenToWork`, `availableFrom`, `exclusivityAvailable` |
| Metrics | `totalFollowers`, `totalReach`, `avgEngagementRate`, `totalCampaigns`, `completedCampaigns`, `avgRating`, `reviewCount`, `endorsementCount`, `responseRate`, `avgResponseTimeHrs`, `onTimeDeliveryRate` |
| Social verification | `SocialProfile`, `SocialSyncLog`, `SocialAnalytics` |
| Audience insights | `AudienceDemographic` |
| Portfolio | `PortfolioItem` |
| Badge shelf | `CreatorBadge`, `BadgeDefinition` |
| Endorsements | `Endorsement` |
| Media kit module | `MediaKit`, `MediaKitView` |
| Career arc | `CareerExperience` |
| Education | `Education` |
| Certifications | `Certification` |
| Reviews | `Review` |

---

## 27. Structured UI Schema Example

```json
{
  "hero": {
    "cover_image": "creator branded banner",
    "avatar": "creator portrait",
    "name": "Rabin Karmakar",
    "verified": true,
    "tier": "TRUSTED",
    "headline": "Tech educator and product storyteller helping SaaS brands turn complex ideas into trust-building content",
    "tagline": "Education-first creator with YouTube and LinkedIn gravity",
    "location": "Bankura, West Bengal, India",
    "languages": ["English", "Hindi", "Bengali"],
    "primary_platform": "LINKEDIN",
    "availability": "Open for high-fit partnerships"
  },
  "trust_chips": [
    "Verified platform",
    "Media kit ready",
    "Fast responder",
    "Audience verified"
  ],
  "metrics": [
    { "label": "Verified followers", "value": "137K" },
    { "label": "Engagement rate", "value": "4.8%" },
    { "label": "Average rating", "value": "4.9" },
    { "label": "Completed campaigns", "value": "26" }
  ],
  "proof_rack": [
    {
      "title": "SaaS launch storytelling series",
      "client": "Digitap.ai",
      "platform": "LINKEDIN",
      "formats": ["Carousel", "Video"],
      "outcome": "Strong trust-to-demo conversion"
    }
  ],
  "social_verification": [
    {
      "platform": "LINKEDIN",
      "handle": "@rabin",
      "verified": true,
      "followers": 137000,
      "engagement_rate": 4.8
    }
  ],
  "portfolio": [
    {
      "title": "Creator-led fintech explainer",
      "media_type": "VIDEO",
      "featured": true
    }
  ],
  "reviews": [
    {
      "rating": 5,
      "quote": "Clear, responsive, and easy to trust from first glance."
    }
  ]
}
```

---

## 28. Final UX Summary

The refined Tierloom creator profile page should feel like:

- LinkedIn-level clarity
- a media-kit-level buying surface
- a creator-brand-level personality expression
- a trust-product-level signal system

The single biggest rule is this:

The page should help a visitor trust the creator before the first message, and help the creator feel more valuable before the first deal.
