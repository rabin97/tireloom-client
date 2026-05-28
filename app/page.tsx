import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LandingNav } from "@/components/landing-nav";
import { PublicFooter } from "@/components/public-footer";
import { PublicCTA } from "@/components/public-cta";
import { TestimonialsCarousel } from "@/components/testimonials-carousel";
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
  HelpCircle,
  Mic,
  PenSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Video,
  LayoutGrid,
} from "lucide-react";
import Image from "next/image";
import heroVisualImage from "@/public/hero-image.avif";
import heroVisualImageLight from "@/public/hero-image-light.avif";

const creatorCategories = [
  {
    title: "Photographers",
    subtitle: "Showcase your portfolio, manage approvals, and share a ready-to-go media kit with clients.",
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
    subtitle: "Sync your platforms, show verified reach, and manage campaign invites in one simple flow.",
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
    subtitle: "Keep track of project briefs, handle revisions, and get faster approvals for your writing.",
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
    subtitle: "Manage sponsor slots, share your audience map, and easily report performance metrics.",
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
    subtitle: "Stay on top of deadlines, manage deliverables, and share stats for all your videos.",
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
    subtitle: "Work together smoothly. Set team roles, chat easily, and keep everyone on the same page.",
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
    body: "Showcase your true value beyond just follower numbers. Share your experience, verified achievements, professional portfolio, and audience details in a clear, beautiful profile that brands can trust.",
    icon: BadgeCheck,
  },
  {
    title: "Workspaces for brands and agencies",
    body: "Collaborate smoothly with your entire team. Easily invite team members, set up helpful roles, and manage permissions so everyone has exactly what they need to work together in one organized space.",
    icon: Users,
  },
  {
    title: "Campaign marketplace with trust gates",
    body: "Discover opportunities that are a perfect fit for your voice. We help connect you to campaigns based on your unique style, location, and focus area, making collaboration feel natural and rewarding.",
    icon: Search,
  },
  {
    title: "Deal execution built in",
    body: "Manage your partnerships step-by-step from start to finish. Easily track project goals, share drafts for feedback, sign agreements, and see payment status in a clear, stress-free flow.",
    icon: Handshake,
  },
  {
    title: "Realtime messaging and notifications",
    body: "Stay connected and keep everyone updated without switching apps. Message your partners directly, share instant updates, and get gentle reminders about important project milestones.",
    icon: MessageSquare,
  },
  {
    title: "Analytics and reporting loop",
    body: "Celebrate your success and build a lasting professional reputation. Every successful project and positive review helps you stand out, showing new brands that you are a reliable and trusted partner.",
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
      "Yes. Tierloom handles individual creator profiles separately from brand and agency workspaces, meaning team operations and personal creator profiles can coexist smoothly.",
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
      className={`group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br ${item.accentClass} dark:border-white/[0.08] dark:bg-[#0f1a2e] dark:bg-none p-4 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 ${item.className || "h-[12rem]"}`}
    >
      <div
        className="absolute inset-0 bg-cover bg-center opacity-15 blur-[2px] transition-all duration-500 group-hover:scale-110 pointer-events-none"
        style={{ backgroundImage: `url(${item.imageUrl})` }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.45),transparent_35%)] opacity-70 dark:opacity-10 pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-full bg-gradient-to-t from-white/95 via-white/40 dark:from-slate-950/90 dark:via-slate-950/40 to-transparent pointer-events-none" />
      
      <div className="relative flex h-full flex-col justify-end gap-2 z-10">
        <div className="space-y-2">
          <div className="inline-flex rounded-lg bg-white/80 dark:bg-white/[0.06] p-2 text-slate-900 dark:text-white ring-1 ring-slate-200/50 dark:ring-white/10">
            <Icon className="size-3.5" />
          </div>
          
          <div className="space-y-1">
            <h3 className="font-heading text-lg font-bold leading-tight tracking-[-0.01em] text-slate-950 dark:text-white sm:text-xl">
              {item.title}
            </h3>
            
            <div className="grid transition-[grid-template-rows] duration-500 grid-rows-[1fr] lg:grid-rows-[0fr] lg:group-hover:grid-rows-[1fr]">
              <div className="overflow-hidden">
                <div className="space-y-1 transition-all duration-500 lg:opacity-0 lg:group-hover:opacity-100 lg:translate-y-2 lg:group-hover:translate-y-0">
                  <p className="text-slate-700 dark:text-slate-300 pt-1 line-clamp-2 text-xs leading-relaxed font-medium">
                    {item.subtitle}
                  </p>
                  
                  <div className="mt-2 flex flex-wrap gap-1.5 pb-0.5">
                    {chips.map((chip) => (
                      <span
                        key={chip}
                        className="rounded-full bg-white/90 px-2 py-0.5 text-[9px] uppercase tracking-wider font-bold text-primary ring-1 ring-primary/20 backdrop-blur-md dark:bg-white/[0.12] dark:text-primary-foreground dark:ring-white/20"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  return (
    <main className="relative overflow-x-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[44rem] bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.2),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.18),transparent_22%),linear-gradient(180deg,rgba(15,23,42,0.95),rgba(15,23,42,0.86)_45%,transparent)]" />

      <LandingNav />

      <section className="relative">
        <div className="relative overflow-hidden border-b border-slate-200/85 bg-white/90 dark:border-white/[0.08] dark:bg-[#0f1a2e] px-8 pt-32 pb-24 md:px-12 lg:px-20 lg:pt-48 lg:pb-40 xl:px-32 shadow-sm backdrop-blur-2xl w-full min-h-screen flex items-center">
          <div className="grid-surface absolute inset-0 opacity-15" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_26%),radial-gradient(circle_at_86%_18%,rgba(251,191,36,0.1),transparent_18%),linear-gradient(180deg,rgba(255,255,255,0.05),transparent_38%)]" />
          <div className="mx-auto max-w-7xl w-full">
            <div className="relative grid gap-20 lg:grid-cols-2 lg:gap-24 lg:items-center">
              <div className="space-y-12">
                <div className="space-y-8">
                  <h1 className="font-heading max-w-2xl text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">
                    Run <span className="text-primary">creator campaigns</span> from profile to payout.
                  </h1>
                  <p className="max-w-xl text-lg leading-relaxed text-slate-700 dark:text-slate-200">
                    Tierloom gives brands, agencies, and creators one trusted place
                    to discover talent, manage briefs, approve deliverables, settle
                    payments, and turn results into proof.
                  </p>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row">
                  <Button
                    asChild
                    size="lg"
                    className="h-14 rounded-full bg-primary px-8 text-base font-semibold text-primary-foreground hover:bg-primary/90 transition-all hover:scale-105"
                  >
                    <Link href="/register?role=creator">
                      I&apos;m a Creator
                      <ArrowRight className="size-4 ml-2" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="h-14 rounded-full border-2 border-primary/20 bg-white/80 px-8 text-base font-semibold text-primary hover:bg-primary/5 hover:border-primary/40 dark:border-primary/20 dark:bg-white/5 dark:text-primary-foreground dark:hover:bg-primary/20 dark:hover:border-primary/40 transition-all"
                  >
                    <Link href="/register?role=brand">
                      I&apos;m a Brand
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="relative w-full h-full min-h-[300px] flex items-center justify-center lg:justify-end">
                <div className="relative w-full max-w-[32rem] xl:max-w-[36rem] scale-[1.15] sm:scale-100 transition-transform">
                  <Image
                    src={heroVisualImageLight}
                    alt="Tierloom Campaign Operations"
                    className="relative w-full h-auto block dark:hidden"
                    width={600}
                    height={400}
                  />
                  <Image
                    src={heroVisualImage}
                    alt="Tierloom Campaign Operations"
                    className="relative w-full h-auto hidden dark:block"
                    width={600}
                    height={400}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

      </section>

      <section id="creators" className="relative py-20 lg:py-32">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col gap-16">
            <div className="flex flex-col items-center text-center gap-8 mx-auto max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary dark:border-primary/20 dark:bg-primary/10 dark:text-primary-foreground">
                <LayoutGrid className="size-4" />
                Creator categories that feel curated
              </span>
              
              <div className="space-y-6">
                <h2 className="font-heading text-4xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
                  From photographers to podcasters, every creator type gets a home.
                </h2>
                <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                  We handle everything behind the scenes—from profiles and trust badges to campaigns and analytics. All of this comes together to give brands a clear and simple way to find and collaborate with you.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-12 sm:gap-24 pt-8 border-t border-slate-200/50 dark:border-white/10 w-full justify-center">
                <div className="text-center">
                  <p className="font-heading text-4xl font-bold text-primary dark:text-primary-foreground">
                    12+
                  </p>
                  <p className="mt-3 text-sm font-medium uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Categories
                  </p>
                </div>
                <div className="text-center">
                  <p className="font-heading text-4xl font-bold text-primary dark:text-primary-foreground">
                    1 Layer
                  </p>
                  <p className="mt-3 text-sm font-medium uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Of Trust Built In
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {creatorCategories.map((item, index) => {
                const isWide = index === 0 || index === 3 || index === 4;
                const bentoClass = isWide ? "md:col-span-2 h-[12rem]" : "col-span-1 h-[12rem]";
                return <CreatorCard key={item.title} item={{ ...item, className: bentoClass }} />;
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="platform" className="relative py-24 lg:py-36 border-y border-slate-200/50 dark:border-white/5 bg-slate-50/30 dark:bg-slate-900/10">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col gap-16">
            <div className="flex flex-col items-center text-center gap-8 mx-auto max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary dark:border-primary/20 dark:bg-primary/10 dark:text-primary-foreground">
                <Building2 className="size-4" />
                Platform pillars
              </span>
              
              <div className="space-y-6">
                <h2 className="font-heading text-4xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
                  A creator platform that sells the whole lifecycle, not just discovery.
                </h2>
                <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                  We have designed a complete, secure ecosystem to support your partnerships 
                  from start to finish. We combine verified profiles, collaborative workspaces, 
                  structured campaigns, clear deal flow, and secure payments in one trusted space.
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {platformFeatures.map((feature) => {
                const Icon = feature.icon;

                return (
                  <article
                    key={feature.title}
                    className="group flex flex-col gap-5 rounded-3xl border border-transparent bg-transparent p-8 transition-all duration-300 hover:border-slate-200/50 hover:bg-white/60 hover:-translate-y-1 dark:hover:border-white/[0.08] dark:hover:bg-white/[0.02]"
                  >
                    <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20 transition-transform duration-300 group-hover:scale-110 dark:bg-primary/20 dark:text-primary-foreground dark:ring-primary/30">
                      <Icon className="size-6" />
                    </div>
                    <div>
                      <h3 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                        {feature.title}
                      </h3>
                      <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                        {feature.body}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="workflow" className="relative py-24 lg:py-36">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col gap-16">
            <div className="flex flex-col items-center text-center gap-8 mx-auto max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary dark:border-primary/20 dark:bg-primary/10 dark:text-primary-foreground">
                <CheckCircle2 className="size-4" />
                Workflow
              </span>
              
              <div className="space-y-6">
                <h2 className="font-heading text-4xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
                  One operating system from profile creation to paid results.
                </h2>
                <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                  Our process is designed to grow with your success: from verifying your 
                  professional identity and matching with campaigns, to executing deals 
                  and gathering feedback that builds long-term reputation.
                </p>
              </div>
            </div>

            <div className="mx-auto w-full max-w-4xl relative pt-8">
              <div className="absolute left-[1.75rem] sm:left-[2.25rem] top-12 bottom-12 w-px bg-slate-200 dark:bg-white/10 z-0 transition-all"></div>
              
              <div className="space-y-12 sm:space-y-16">
                {workflowSteps.map((step, index) => {
                  const Icon = step.icon;

                  return (
                    <div key={step.title} className="relative flex gap-6 sm:gap-12 group">
                      <div className="flex-shrink-0 flex items-start z-10">
                        <div className="flex size-14 sm:size-[4.5rem] items-center justify-center rounded-2xl sm:rounded-3xl bg-white ring-1 ring-slate-950/5 dark:bg-[#0f1a2e] dark:ring-white/10 group-hover:scale-110 group-hover:ring-primary/30 transition-all duration-500 shadow-sm">
                           <span className="font-heading text-xl sm:text-2xl font-bold text-primary dark:text-primary-foreground">0{index + 1}</span>
                        </div>
                      </div>
                      
                      <article className="flex-1 rounded-2xl sm:rounded-3xl border border-transparent bg-transparent pt-1 sm:pt-4 transition-all duration-300 hover:border-slate-200/50 hover:bg-white/60 dark:hover:border-white/[0.08] dark:hover:bg-white/[0.02] p-4 -m-4 sm:p-0 sm:m-0 sm:hover:p-8 sm:hover:-m-8">
                        <div className="flex flex-col gap-4 sm:gap-5">
                          <div className="inline-flex size-10 sm:size-12 items-center justify-center rounded-xl sm:rounded-2xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary-foreground transition-transform duration-300 group-hover:-translate-y-1">
                            <Icon className="size-4 sm:size-5" />
                          </div>
                          <div>
                            <h3 className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                              {step.title}
                            </h3>
                            <p className="mt-2 sm:mt-3 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
                              {step.body}
                            </p>
                          </div>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mx-auto max-w-3xl mt-12 w-full">
              <div className="rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/10 to-transparent p-10 text-center backdrop-blur-xl transition-all dark:border-primary/20 dark:from-primary/10">
                <div className="inline-flex size-16 items-center justify-center rounded-2xl bg-primary/20 text-primary mb-6 dark:bg-primary/30 dark:text-primary-foreground">
                  <ShieldCheck className="size-7" />
                </div>
                <h3 className="font-heading text-3xl font-bold text-slate-950 dark:text-white mb-4">
                  Trust compounds over time
                </h3>
                <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300 mx-auto max-w-xl">
                  Reviews, badges, analytics, and completion history increase
                  discoverability after each successful campaign.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      <section id="testimonials" className="relative py-24 lg:py-36 bg-slate-50/50 dark:bg-slate-900/20 border-t border-slate-200/50 dark:border-white/5">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col gap-16">
            <div className="flex flex-col items-center text-center gap-8 mx-auto max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary dark:border-primary/20 dark:bg-primary/10 dark:text-primary-foreground">
                <MessageSquare className="size-4" />
                Testimonials
              </span>
              
              <div className="space-y-6">
                <h2 className="font-heading text-4xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
                  Marketing proof that matches the product’s depth.
                </h2>
                <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                  See how leading teams and independent creators use Tierloom to build 
                  verified trust, simplify their daily operations, and achieve better 
                  campaign results together.
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto w-full pb-8">
              {reviewCards.map((review) => (
                <div key={review.title} className="flex flex-col items-center text-center rounded-3xl border border-transparent bg-transparent p-6 transition-all duration-300 hover:border-slate-200/50 hover:bg-white/60 dark:hover:border-white/[0.08] dark:hover:bg-white/[0.02]">
                  <p className="text-sm font-medium uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    {review.title}
                  </p>
                  <p className="font-heading mt-3 text-5xl font-bold text-slate-950 dark:text-white">
                    {review.rating}
                  </p>
                  <div className="mt-3 flex items-center justify-center gap-1 text-primary">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star key={index} className="size-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {review.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="w-full">
              <TestimonialsCarousel testimonials={testimonials} />
            </div>

          </div>
        </div>
      </section>

      <section id="faq" className="relative py-24 lg:py-36">
        <div className="mx-auto w-full max-w-4xl px-6 lg:px-8">
          <div className="flex flex-col gap-16">
            <div className="flex flex-col items-center text-center gap-8">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary dark:border-primary/20 dark:bg-primary/10 dark:text-primary-foreground">
                <HelpCircle className="size-4" />
                FAQ
              </span>
              
              <div className="space-y-6">
                <h2 className="font-heading text-4xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
                  The questions buyers ask before they say yes.
                </h2>
                <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                  Find simple, direct answers to common questions about how Tierloom 
                  protects payments, verifies creator metrics, and helps teams collaborate.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-200/50 dark:divide-white/5">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="group py-8 first:pt-0 last:pb-0 transition-all"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-xl font-semibold text-slate-950 dark:text-white hover:text-primary transition-colors">
                    {faq.question}
                    <span className="flex size-10 flex-shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-500 transition-all group-hover:border-primary/30 group-hover:text-primary group-open:rotate-45 dark:border-white/10 dark:bg-[#0f1a2e] dark:text-slate-400">
                      +
                    </span>
                  </summary>
                  <div className="mt-6 pr-12">
                    <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                      {faq.answer}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <PublicCTA />
      <PublicFooter />
    </main>
  );
}
