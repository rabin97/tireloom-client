import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Building2,
  Camera,
  CheckCircle2,
  CreditCard,
  FileText,
  Globe2,
  Handshake,
  MessageSquare,
  Mic,
  PenSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Video,
} from "lucide-react";

const navigation = [
  { label: "Platform", href: "#platform" },
  { label: "Creators", href: "#creators" },
  { label: "Workflow", href: "#workflow" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "FAQ", href: "#faq" },
];

const trustStats = [
  { value: "Trust layer", label: "verified profiles, tiers, badges, and proof" },
  { value: "Campaign ops", label: "briefs, approvals, messages, and teams" },
  { value: "Payout ready", label: "deals, deliverables, payments, and reporting" },
];

const heroVisualImage =
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&auto=format&fit=crop&q=80";

const creatorCategories = [
  {
    title: "Photographers",
    subtitle: "Portfolio-led profiles with licensing notes, approvals, and client-ready media kits.",
    icon: Camera,
    chips: ["Usage rights", "Proof galleries", "Client approvals"],
    imageUrl:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900&auto=format&fit=crop&q=80",
    className: "lg:col-span-3",
    accentClass:
      "from-amber-200/50 via-white/90 to-rose-100/40 text-slate-900",
  },
  {
    title: "Influencers",
    subtitle: "Verified audience metrics, platform sync, and campaign invitations in one pipeline.",
    icon: Sparkles,
    chips: ["Verified reach", "Tier gating", "Brand invites"],
    imageUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=900&auto=format&fit=crop&q=80",
    className: "lg:col-span-3",
    compact: true,
    accentClass:
      "from-sky-200/45 via-white/90 to-cyan-100/40 text-slate-900",
  },
  {
    title: "Content Writers",
    subtitle: "Briefs, revision requests, and approval flows for blogs, newsletters, and scripts.",
    icon: PenSquare,
    chips: ["Brief tracking", "Revisions", "Editorial workflow"],
    imageUrl:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=900&auto=format&fit=crop&q=80",
    className: "lg:col-span-3",
    compact: true,
    accentClass:
      "from-orange-200/45 via-white/90 to-yellow-100/40 text-slate-900",
  },
  {
    title: "Podcasters",
    subtitle: "Host reads, sponsorship slots, performance reporting, and audience geography.",
    icon: Mic,
    chips: ["Episode slots", "Audience geo", "Performance reports"],
    imageUrl:
      "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=900&auto=format&fit=crop&q=80",
    className: "lg:col-span-3",
    compact: true,
    accentClass:
      "from-emerald-200/45 via-white/90 to-teal-100/40 text-slate-900",
  },
  {
    title: "Video Creators",
    subtitle: "Deliverables, deadlines, and post-metrics for reels, long-form, and UGC.",
    icon: Video,
    chips: ["Reels", "UGC", "Publishing windows"],
    imageUrl:
      "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=900&auto=format&fit=crop&q=80",
    className: "lg:col-span-3",
    compact: true,
    accentClass:
      "from-fuchsia-200/35 via-white/90 to-pink-100/35 text-slate-900",
  },
  {
    title: "Agency Pods",
    subtitle: "Manage creators and brands together with team roles, messaging, and shared visibility.",
    icon: Building2,
    chips: ["Workspaces", "Custom roles", "Multi-seat ops"],
    imageUrl:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=900&auto=format&fit=crop&q=80",
    className: "lg:col-span-3",
    accentClass:
      "from-blue-200/40 via-white/90 to-indigo-100/35 text-slate-900",
  },
];

const platformFeatures = [
  {
    title: "Identity-rich creator profiles",
    body: "Go beyond follower count with tiers, endorsements, experience, certifications, media kits, and audience insights.",
    icon: BadgeCheck,
  },
  {
    title: "Workspaces for brands and agencies",
    body: "Give companies real team structure with owners, managers, analysts, invites, and plan-based access controls.",
    icon: Users,
  },
  {
    title: "Campaign marketplace with trust gates",
    body: "Match campaigns by niche, geography, platforms, and creator tier so opportunities feel curated instead of chaotic.",
    icon: Search,
  },
  {
    title: "Deal execution built in",
    body: "Handle deliverables, revisions, contracts, approvals, and payment states without leaving the platform.",
    icon: Handshake,
  },
  {
    title: "Realtime messaging and notifications",
    body: "Keep conversations, updates, invites, and workflow alerts connected to campaigns and deals.",
    icon: MessageSquare,
  },
  {
    title: "Analytics and reporting loop",
    body: "Turn performance and reviews back into trust signals that strengthen discovery, ranking, and future deals.",
    icon: BarChart3,
  },
];

const workflowSteps = [
  {
    title: "Onboard the right creator identity",
    body: "Capture profiles, platforms, badges, audience demographics, and portfolio depth from the start.",
    icon: Globe2,
  },
  {
    title: "Run campaigns with real fit signals",
    body: "Invite or accept creators based on tier, reach, content type, geography, and verified trust indicators.",
    icon: ShieldCheck,
  },
  {
    title: "Manage execution without spreadsheets",
    body: "Coordinate briefs, deliverables, approvals, revisions, signatures, and messages in a single flow.",
    icon: FileText,
  },
  {
    title: "Close the loop with proof",
    body: "Track payments, campaign reports, post metrics, and reviews so trust compounds after every collaboration.",
    icon: CreditCard,
  },
];

const testimonials = [
  {
    quote:
      "We needed creator profiles, campaign workflow, payments, and analytics in one product story. Tierloom finally makes that feel like one system instead of seven tools taped together.",
    name: "Anika Rao",
    role: "Growth Lead, creator marketplace pilot",
  },
  {
    quote:
      "The workspace model is the unlock. Agencies can manage talent, brands can bring their teams, and permissions still stay clean.",
    name: "Marcus Lee",
    role: "Operator, brand partnership team",
  },
  {
    quote:
      "What stood out most was the trust layer. Verified socials, tiers, reviews, and media kits make discovery feel premium from day one.",
    name: "Tara Nambiar",
    role: "Community strategist, creator network",
  },
];

const reviewCards = [
  {
    title: "Launch clarity",
    rating: "4.9/5",
    body: "Teams get a clear path from creator onboarding to revenue operations.",
  },
  {
    title: "Ops visibility",
    rating: "4.8/5",
    body: "Campaign owners, agencies, and finance can all work from the same source of truth.",
  },
  {
    title: "Creator trust",
    rating: "4.9/5",
    body: "Profiles feel more credible because trust signals are modeled into the product itself.",
  },
];

const faqs = [
  {
    question: "Who is Tierloom built for?",
    answer:
      "Tierloom fits creator networks, brands, agencies, and operators who want more than a directory. It is designed for teams that need identity, trust, campaigns, collaboration, payments, and reporting to work together.",
  },
  {
    question: "Can the platform support both creators and B2B workspaces?",
    answer:
      "Yes. The backend already models individual creator identities separately from brand and agency workspaces, so multi-seat operations and personal creator profiles can coexist cleanly.",
  },
  {
    question: "Does the product handle the full campaign lifecycle?",
    answer:
      "That is a core part of the architecture. Campaigns lead into applications or invites, then deals, deliverables, revisions, contracts, payments, reporting, and reviews.",
  },
  {
    question: "What makes the creator discovery layer different?",
    answer:
      "Discovery is based on richer signals such as profile quality, social verification, audience demographics, tier progression, endorsements, reviews, and campaign-fit targeting.",
  },
  {
    question: "Can we tailor this for our own market or niche?",
    answer:
      "Yes. The domain model is broad enough to support vertical marketplaces, agency platforms, branded creator programs, and niche creator communities with different positioning and workflows.",
  },
];

type CardItem = {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  chips: string[];
  imageUrl: string;
  className: string;
  accentClass: string;
  compact?: boolean;
};

function CreatorCard({ item }: { item: CardItem }) {
  const Icon = item.icon;
  const chips = item.compact ? item.chips.slice(0, 2) : item.chips;

  return (
    <article
      className={`group relative min-h-[16rem] overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br ${item.accentClass} dark:border-white/[0.08] dark:bg-[#0f1a2e] dark:bg-none p-5 shadow-sm backdrop-blur-xl transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 ${item.className}`}
    >
      <div
        className="absolute inset-0 bg-cover bg-center opacity-5 grayscale transition duration-300 group-hover:scale-105 group-hover:opacity-10 pointer-events-none"
        style={{ backgroundImage: `url(${item.imageUrl})` }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.45),transparent_35%)] opacity-70 dark:opacity-10" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-white/78 dark:from-slate-950/50 to-transparent" />
      <div className="relative flex min-h-[14rem] flex-col gap-4">
        <div className="space-y-3">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-white/[0.06] p-3 text-slate-900 dark:text-white ring-1 ring-slate-200/50 dark:ring-white/10">
            <Icon className="size-5" />
          </div>
          <div className="space-y-2">
            <h3 className="font-heading text-2xl font-semibold leading-tight tracking-[-0.02em] text-slate-950 sm:text-[1.65rem]">
              {item.title}
            </h3>
            <p
              className={`text-slate-700 ${
                item.compact
                  ? "line-clamp-3 max-w-[18rem] text-sm leading-6"
                  : "line-clamp-4 max-w-sm text-[0.95rem] leading-6"
              }`}
            >
              {item.subtitle}
            </p>
          </div>
        </div>
        <div className="mt-auto flex flex-wrap gap-2">
          {chips.map((chip) => (
            <span
              key={chip}
              className="rounded-full bg-white/85 px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-950/8 backdrop-blur-sm"
            >
              {chip}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  return (
    <main className="relative overflow-x-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[44rem] bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.2),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.18),transparent_22%),linear-gradient(180deg,rgba(15,23,42,0.95),rgba(15,23,42,0.86)_45%,transparent)]" />

      <header className="sticky top-0 z-50 w-full px-4 py-3 sm:px-6 lg:px-8">
        <div className="mx-auto flex h-16 w-full max-w-[90rem] items-center justify-between rounded-full border border-slate-200/80 bg-white/88 px-3 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/80 sm:px-4">
          <a
            href="#"
            className="flex min-w-0 items-center gap-3 rounded-full px-2 py-1.5 text-slate-950 transition-colors hover:bg-slate-950/5 dark:text-white dark:hover:bg-white/8"
          >
            <Logo className="size-10" />
            <div className="hidden min-w-0 sm:block">
              <p className="font-heading text-lg font-semibold leading-none tracking-tight">
                Tierloom
              </p>
              <p className="mt-1 text-[0.68rem] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                creator commerce
              </p>
            </div>
          </a>

          <nav className="hidden items-center rounded-full border border-slate-200/70 bg-slate-50/80 p-1 text-sm text-slate-600 shadow-inner shadow-white/60 dark:border-white/10 dark:bg-white/6 dark:text-slate-300 lg:flex">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-2 transition-colors hover:bg-white hover:text-slate-950 hover:shadow-sm dark:hover:bg-white/10 dark:hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 sm:flex">
            <ModeToggle />
            <Button
              asChild
              variant="ghost"
              className="rounded-full px-5 text-slate-700 hover:bg-slate-950/5 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <Link href="/login">Login</Link>
            </Button>
            <Button
              asChild
              className="animate-pulse-glow rounded-full bg-slate-950 px-5 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            >
              <Link href="/register">Create account</Link>
            </Button>
          </div>

          <div className="flex items-center gap-2 sm:hidden">
            <Button
              asChild
              variant="ghost"
              className="h-9 rounded-full px-3 text-sm text-slate-700 hover:bg-slate-950/5 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <Link href="/login">Login</Link>
            </Button>
            <Button
              asChild
              className="h-9 rounded-full bg-slate-950 px-3 text-sm text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
            >
              <Link href="/register">Sign up</Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="relative">
        <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-12 px-6 pb-20 pt-8 lg:px-8 lg:pb-28 lg:pt-12">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/90 dark:border-white/[0.08] dark:bg-[#0f1a2e] px-6 py-8 shadow-sm backdrop-blur-2xl lg:px-12 lg:py-12">
            <div className="grid-surface absolute inset-0 opacity-15" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_26%),radial-gradient(circle_at_86%_18%,rgba(251,191,36,0.1),transparent_18%),linear-gradient(180deg,rgba(255,255,255,0.05),transparent_38%)]" />
            <div className="relative grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
              <div className="space-y-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-700 dark:text-cyan-100">
                  <Sparkles className="size-4" />
                  Trusted campaign ops for creator teams
                </div>

                <div className="space-y-5">
                  <h1 className="font-heading max-w-3xl text-5xl font-semibold tracking-[-0.035em] text-slate-950 dark:text-white sm:text-6xl lg:text-[5.45rem] lg:leading-[0.92]">
                    Run creator campaigns from profile to payout.
                  </h1>
                  <p className="max-w-2xl text-lg leading-8 text-slate-700 dark:text-slate-200 sm:text-xl">
                    Tierloom gives brands, agencies, and creators one trusted place
                    to discover talent, manage briefs, approve deliverables, settle
                    payments, and turn results into proof.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    asChild
                    size="lg"
                    className="h-12 rounded-full bg-slate-950 px-6 text-base font-semibold text-white shadow-[0_16px_42px_rgba(15,23,42,0.18)] hover:bg-slate-800 dark:bg-cyan-300 dark:text-slate-950 dark:hover:bg-cyan-200"
                  >
                    <Link href="/register">
                      Start building trust
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="h-12 rounded-full border-slate-200 bg-white/88 px-6 text-base text-slate-950 hover:bg-white hover:text-slate-950 dark:border-white/20 dark:bg-white/8 dark:text-white dark:hover:bg-white/14 dark:hover:text-white"
                  >
                    <a href="#platform">See the workflow</a>
                  </Button>
                </div>

                <div className="grid gap-4 pt-2 sm:grid-cols-3">
                  {trustStats.map((stat) => (
                    <div
                      key={stat.value}
                      className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-white/[0.04] p-5 text-slate-950 dark:text-white shadow-sm backdrop-blur-md"
                    >
                      <p className="font-heading text-lg font-semibold">{stat.value}</p>
                      <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative">
                <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/80 dark:border-white/[0.08] dark:bg-[#0f1a2e] p-6 text-slate-950 dark:text-white shadow-sm backdrop-blur-xl">
                  <div className="grid-surface absolute inset-0 opacity-25" />
                  <div
                    className="absolute inset-x-5 top-5 h-56 rounded-[1.7rem] bg-cover bg-center opacity-20 grayscale"
                    style={{ backgroundImage: `url(${heroVisualImage})` }}
                  />
                  <div className="absolute inset-x-5 top-5 h-56 rounded-[1.7rem] bg-gradient-to-br from-white/80 via-white/62 to-cyan-100/40 dark:from-slate-950/74 dark:via-slate-950/54 dark:to-cyan-950/40" />

                  <div className="relative grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200/80 bg-white/90 dark:border-white/[0.08] dark:bg-white/[0.04] p-6 text-slate-900 dark:text-white shadow-sm backdrop-blur-xl md:col-span-2">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm font-medium text-slate-500">
                            Campaign command center
                          </p>
                          <h2 className="font-heading mt-2 max-w-xl text-2xl font-semibold leading-tight">
                            Discovery, briefs, approvals, payouts, and proof in one operating layer.
                          </h2>
                        </div>
                        <BadgeCheck className="mt-1 size-6 text-cyan-600" />
                      </div>
                      <div className="mt-6 grid gap-3 sm:grid-cols-3">
                        <div className="rounded-2xl bg-slate-950 px-4 py-3 text-white shadow-[0_14px_36px_rgba(15,23,42,0.2)]">
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                            Trust
                          </p>
                          <p className="mt-2 text-sm font-medium">
                            verified socials, badges, tiers
                          </p>
                        </div>
                        <div className="rounded-2xl bg-white/90 px-4 py-3 ring-1 ring-slate-200">
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                            Ops
                          </p>
                          <p className="mt-2 text-sm font-medium text-slate-800">
                            workspaces, roles, approvals
                          </p>
                        </div>
                        <div className="rounded-2xl bg-cyan-50 px-4 py-3 ring-1 ring-cyan-100">
                          <p className="text-xs uppercase tracking-[0.2em] text-cyan-700">
                            Revenue
                          </p>
                          <p className="mt-2 text-sm font-medium text-slate-800">
                            deals, payments, reporting
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="animate-float rounded-2xl border border-slate-200/80 bg-white/90 p-5 backdrop-blur-xl dark:border-white/[0.08] dark:bg-white/[0.04] shadow-sm">
                      <p className="text-xs uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-200">
                        Creator card
                      </p>
                      <div className="mt-4 flex items-start gap-3">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-300 to-blue-500 text-sm font-semibold text-slate-950">
                          AR
                        </div>
                        <div>
                          <p className="font-heading text-lg font-semibold">
                            Aisha Rao
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-300">
                            Tech educator • Trusted tier
                          </p>
                        </div>
                      </div>
                      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-2xl bg-white/90 dark:bg-white/8 p-3">
                          <p className="text-slate-500 dark:text-slate-400">Reach</p>
                          <p className="mt-1 font-semibold text-slate-950 dark:text-white">2.4M</p>
                        </div>
                        <div className="rounded-2xl bg-white/90 dark:bg-white/8 p-3">
                          <p className="text-slate-500 dark:text-slate-400">Rating</p>
                          <p className="mt-1 font-semibold text-slate-950 dark:text-white">4.9 / 5</p>
                        </div>
                      </div>
                    </div>

                    <div className="animate-float-delayed rounded-2xl border border-slate-200/80 bg-slate-50/90 p-5 backdrop-blur-xl dark:border-white/[0.08] dark:bg-white/[0.02] shadow-sm">
                      <p className="text-xs uppercase tracking-[0.2em] text-amber-500 dark:text-amber-200">
                        Brand workspace
                      </p>
                      <div className="mt-4 flex items-center justify-between">
                        <p className="font-heading text-lg font-semibold">
                          Spring launch campaign
                        </p>
                        <span className="rounded-full bg-emerald-300/15 px-3 py-1 text-xs text-emerald-200">
                          12 shortlisted
                        </span>
                      </div>
                      <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                        {[
                          "Invite creators by tier and niche",
                          "Track approvals and revisions",
                          "Review payments and reports",
                        ].map((item) => (
                          <li key={item} className="flex items-center gap-2">
                            <CheckCircle2 className="size-4 text-cyan-300" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/80 dark:border-white/[0.08] dark:bg-[#0f1a2e] px-8 py-6 shadow-sm backdrop-blur-xl">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
                  Built for creator ecosystems
                </p>
                <p className="mt-2 max-w-3xl text-base leading-7 text-slate-600">
                  Tierloom is designed for brands, agencies, creator networks, and
                  marketplace operators who need trust, collaboration, and revenue
                  operations to coexist in one platform.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-sm font-medium text-slate-700">
                {["Creators", "Brands", "Agencies", "Operator teams", "Community platforms"].map(
                  (item) => (
                    <span
                      key={item}
                      className="rounded-full bg-white px-4 py-2 ring-1 ring-slate-200"
                    >
                      {item}
                    </span>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="creators" className="relative pb-20 lg:pb-28">
        <div className="mx-auto w-full max-w-[90rem] px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/80 dark:border-white/[0.08] dark:bg-[#0f1a2e] px-6 py-8 text-slate-900 dark:text-white shadow-sm backdrop-blur-xl lg:px-12 lg:py-12">
            <div className="grid-surface absolute inset-0 opacity-50" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(125,211,252,0.2),transparent_28%),radial-gradient(circle_at_85%_15%,rgba(253,224,71,0.18),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(147,197,253,0.18),transparent_26%)]" />
            <div className="relative grid gap-10 lg:grid-cols-[0.84fr_1.16fr]">
              <div className="flex flex-col justify-between gap-8">
                <div className="space-y-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-white/80 px-4 py-2 text-sm text-cyan-700 shadow-sm">
                    <Sparkles className="size-4" />
                    Creator categories that feel curated
                  </span>
                  <div className="space-y-4">
                    <h2 className="font-heading max-w-2xl text-4xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-5xl">
                      From photographers to podcasters, every creator type gets a home.
                    </h2>
                    <p className="max-w-xl text-base leading-7 text-slate-600">
                      The backend already supports identity, trust, deliverables,
                      reviews, media kits, campaigns, and social analytics. This
                      section translates that power into a visual story buyers can
                      understand immediately.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[1.5rem] border border-white/80 bg-white/75 p-5 shadow-[0_12px_36px_rgba(15,23,42,0.05)] backdrop-blur-sm">
                    <p className="text-sm text-slate-500">Category coverage</p>
                    <p className="font-heading mt-2 text-4xl font-semibold text-slate-950">
                      12+
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Visual creators, editorial talent, educators, streamers, UGC
                      specialists, and agencies.
                    </p>
                  </div>
                  <div className="rounded-[1.5rem] border border-white/80 bg-white/75 p-5 shadow-[0_12px_36px_rgba(15,23,42,0.05)] backdrop-blur-sm">
                    <p className="text-sm text-slate-500">Trust built in</p>
                    <p className="font-heading mt-2 text-4xl font-semibold text-slate-950">
                      1 layer
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Verification, reviews, tiers, and performance reporting woven
                      into discovery.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6 lg:auto-rows-[minmax(16rem,auto)]">
                {creatorCategories.map((item) => (
                  <CreatorCard key={item.title} item={item} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="platform" className="pb-20 lg:pb-28">
        <div className="mx-auto w-full max-w-[90rem] px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
              Platform pillars
            </p>
            <h2 className="font-heading mt-4 text-4xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-5xl">
              A creator platform that sells the whole lifecycle, not just discovery.
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
              Every major concept in the NestJS backend becomes a clear marketing
              promise here: trust, workspaces, campaigns, collaboration, payments,
              and measurable outcomes.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {platformFeatures.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="rounded-2xl border border-slate-200/80 bg-white/80 dark:border-white/[0.08] dark:bg-[#0f1a2e] p-6 shadow-sm backdrop-blur-xl transition-all hover:shadow-md"
                >
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-950 text-cyan-300">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="font-heading mt-6 text-2xl font-semibold tracking-tight text-slate-950">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {feature.body}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="workflow" className="pb-20 lg:pb-28">
        <div className="mx-auto grid w-full max-w-[90rem] gap-10 px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div className="space-y-5">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
              Workflow
            </p>
            <h2 className="font-heading text-4xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-5xl">
              One operating system from profile creation to paid results.
            </h2>
            <p className="max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              This flow mirrors the backend mental model: identity, profile, campaign,
              deal, reporting, then trust compounding back into discovery.
            </p>

            <div className="rounded-2xl border border-slate-200/80 bg-white/80 dark:border-white/[0.08] dark:bg-[#0f1a2e] p-6 shadow-sm backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-700">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <p className="font-heading text-xl font-semibold text-slate-950">
                    Trust compounds over time
                  </p>
                  <p className="text-sm text-slate-600">
                    Reviews, badges, analytics, and completion history increase
                    discoverability after each successful campaign.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {workflowSteps.map((step, index) => {
              const Icon = step.icon;

              return (
                <article
                  key={step.title}
                  className="rounded-2xl border border-slate-200/80 bg-white/80 dark:border-white/[0.08] dark:bg-[#0f1a2e] p-6 shadow-sm backdrop-blur-xl transition-all hover:shadow-md"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                    <div className="flex items-center gap-4">
                      <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
                        <Icon className="size-5" />
                      </div>
                      <div className="rounded-full bg-slate-950 px-3 py-1 text-sm font-semibold text-white">
                        0{index + 1}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-heading text-2xl font-semibold text-slate-950">
                        {step.title}
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        {step.body}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="testimonials" className="pb-20 lg:pb-28">
        <div className="mx-auto w-full max-w-[90rem] px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
            <div className="rounded-3xl border border-slate-200/80 bg-white/80 dark:border-white/[0.08] dark:bg-[#0f1a2e] p-8 text-slate-950 dark:text-white shadow-sm backdrop-blur-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-700 dark:text-cyan-100">
                Testimonials
              </p>
              <h2 className="font-heading mt-4 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
                Marketing proof that matches the product’s depth.
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">
                Position the platform around credibility, collaboration, and
                commercial outcomes instead of generic creator-marketplace claims.
              </p>

              <div className="mt-8 grid gap-5 lg:grid-cols-3">
                {testimonials.map((testimonial) => (
                  <article
                    key={testimonial.name}
                    className="rounded-2xl border border-slate-200/80 bg-white/90 dark:border-white/[0.08] dark:bg-white/[0.04] p-6 shadow-sm backdrop-blur-xl"
                  >
                    <div className="flex items-center gap-1 text-amber-300">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star key={index} className="size-4 fill-current" />
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-7 text-slate-700 dark:text-slate-200">
                      “{testimonial.quote}”
                    </p>
                    <div className="mt-6 border-t border-slate-200/70 dark:border-white/10 pt-4">
                      <p className="font-heading text-lg font-semibold">
                        {testimonial.name}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{testimonial.role}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              {reviewCards.map((review) => (
                <article
                  key={review.title}
                  className="rounded-2xl border border-slate-200/80 bg-white/80 dark:border-white/[0.08] dark:bg-[#0f1a2e] p-6 shadow-sm backdrop-blur-xl"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        {review.title}
                      </p>
                      <p className="font-heading mt-2 text-4xl font-semibold text-slate-950">
                        {review.rating}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star key={index} className="size-4 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-7 text-slate-600">
                    {review.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="pb-20 lg:pb-28">
        <div className="mx-auto grid w-full max-w-[90rem] gap-10 px-6 lg:grid-cols-[0.86fr_1.14fr] lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
              FAQ
            </p>
            <h2 className="font-heading mt-4 text-4xl font-semibold tracking-[-0.03em] text-slate-950 sm:text-5xl">
              The questions buyers ask before they say yes.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              These answers are written to match the actual backend architecture,
              so the landing page is grounded in what the product is really built to
              support.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-slate-200/80 bg-white/80 dark:border-white/[0.08] dark:bg-[#0f1a2e] p-6 shadow-sm backdrop-blur-xl transition-all"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-xl font-semibold text-slate-950 dark:text-white">
                  {faq.question}
                  <span className="rounded-full bg-slate-950 px-3 py-1 text-xs font-medium text-white transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="cta" className="pb-16">
        <div className="mx-auto w-full max-w-[90rem] px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/90 dark:border-white/[0.08] dark:bg-[#0f1a2e] px-6 py-10 text-slate-950 dark:text-white shadow-sm backdrop-blur-xl sm:px-8 sm:py-12 lg:px-12">
            <div className="absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1),transparent_55%)]" />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-700 dark:text-cyan-100">
                  Ready to launch
                </p>
                <h2 className="font-heading mt-4 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
                  Turn Tierloom into the marketing page your platform deserves.
                </h2>
                <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg">
                  Position your product around trust, creator identity, collaborative
                  workspaces, campaign execution, and measurable outcomes from the
                  first scroll.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="h-12 rounded-full bg-white px-6 text-base font-semibold text-slate-950 hover:bg-slate-100"
                >
                  <a href="mailto:hello@tierloom.io">
                    Book a walkthrough
                    <ArrowRight className="size-4" />
                  </a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-12 rounded-full border-white/20 bg-white/82 dark:bg-white/5 px-6 text-base text-slate-950 dark:text-white hover:bg-white/10 hover:text-slate-950 dark:hover:text-white"
                >
                  <a href="#platform">See the platform pillars</a>
                </Button>
              </div>
            </div>
          </div>

          <footer className="flex flex-col gap-6 px-1 pb-4 pt-10 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <Logo className="size-8" />
              <div>
                <p className="font-heading text-lg font-semibold text-slate-900 dark:text-white">
                  Tierloom
                </p>
                <p className="mt-1">
                  Creator commerce infrastructure for modern networks, brands, and agencies.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              {navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="transition-colors hover:text-slate-900 dark:hover:text-white"
                >
                  {item.label}
                </a>
              ))}
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <Link href="/privacy-policy" className="transition-colors hover:text-slate-900 dark:hover:text-white">
                Privacy Policy
              </Link>
              <Link href="/terms-and-conditions" className="transition-colors hover:text-slate-900 dark:hover:text-white">
                Terms &amp; Conditions
              </Link>
              <Link href="/contact" className="transition-colors hover:text-slate-900 dark:hover:text-white">
                Contact Us
              </Link>
            </div>
          </footer>
        </div>
      </section>
    </main>
  );
}
