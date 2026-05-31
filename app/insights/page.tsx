import type { Metadata } from "next";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  BadgeCheck,
  Banknote,
  CheckCircle2,
  CircleDollarSign,
  ClipboardCheck,
  FileText,
  Hash,
  HelpCircle,
  LayoutGrid,
  Lightbulb,
  MessagesSquare,
  PenSquare,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Wallet,
} from "lucide-react";
import { MinimalHeader } from "@/components/minimal-header";
import { PublicFooter } from "@/components/public-footer";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Insights & FAQ | Tierloom",
  description:
    "Tierloom FAQs for creators and brands: sign up, onboarding, profile growth, posts, hashtags, collaborations, wallet, and withdrawal flow.",
  alternates: {
    canonical: "/insights",
  },
};

type FAQItem = {
  question: string;
  answer: string;
};

type FAQSection = {
  id: string;
  label: string;
  title: string;
  description: string;
  icon: LucideIcon;
  faqs: FAQItem[];
};

const collaborationSteps = [
  {
    title: "Create a credible profile",
    body: "Complete onboarding, connect your creator identity, add portfolio work, and keep profile details accurate before applying.",
  },
  {
    title: "Find or receive a campaign",
    body: "Browse campaigns, review the brief, deliverables, timeline, eligibility, and payout terms, then apply only when the fit is real.",
  },
  {
    title: "Brand reviews the fit",
    body: "The brand compares your profile, past work, audience match, category, location, and trust signals before shortlisting or sending an offer.",
  },
  {
    title: "Accept or negotiate the offer",
    body: "Review scope, deadline, usage rights, payout, and platform fees. If needed, use the negotiation thread to counter clearly and professionally.",
  },
  {
    title: "Confirm payment consent",
    body: "Before checkout, Tierloom shows the brand total cost and creator net payout so both sides understand fees before the contract moves ahead.",
  },
  {
    title: "Submit deliverables",
    body: "Upload the required content, files, captions, links, and notes before the deadline. Keep messages inside Tierloom for clean history.",
  },
  {
    title: "Review, revision, or approval",
    body: "The brand reviews the delivery, requests changes when needed, or approves it. Approved work moves toward release and payout.",
  },
  {
    title: "Payout reaches wallet",
    body: "Once the collaboration is cleared, the creator's net payout appears in Wallet and can move through available, pending, or paid states.",
  },
];

const sections: FAQSection[] = [
  {
    id: "platform",
    label: "Platform",
    title: "Platform basics",
    description:
      "What Tierloom is, who it is for, and how creators and brands work together.",
    icon: LayoutGrid,
    faqs: [
      {
        question: "What is Tierloom?",
        answer:
          "Tierloom is a creator commerce platform where creators build a professional profile, share work, discover brand campaigns, manage collaborations, submit deliverables, and receive payouts. Brands and agencies use it to find creators, run campaigns, review work, and manage payments in one place.",
      },
      {
        question: "Who can use Tierloom?",
        answer:
          "Creators, influencers, photographers, writers, podcasters, video creators, brands, agencies, and campaign teams can use Tierloom. Creators focus on profile, content, applications, deliverables, and wallet. Brands focus on discovery, shortlisting, offers, approvals, and campaign operations.",
      },
      {
        question: "Is Tierloom only for influencers?",
        answer:
          "No. Tierloom is built for modern creators across categories, including photographers, content writers, video creators, podcasters, UGC creators, and niche experts. A strong portfolio and reliable execution matter as much as follower count.",
      },
    ],
  },
  {
    id: "signup",
    label: "Sign up",
    title: "Sign up and account setup",
    description:
      "The first steps for joining Tierloom and choosing the right account path.",
    icon: UserPlus,
    faqs: [
      {
        question: "How do I sign up on Tierloom?",
        answer:
          "Go to the Sign up page, choose whether you are joining as a creator or brand, enter your basic details, verify your account if prompted, and continue into onboarding. Use accurate information because your profile and collaboration trust signals start from this step.",
      },
      {
        question: "Should I sign up as a creator or a brand?",
        answer:
          "Choose creator if you want to build a profile, post work, apply to campaigns, collaborate, and get paid. Choose brand if you want to create or manage campaigns, discover creators, send offers, review deliverables, and handle payments.",
      },
      {
        question: "What details should I keep ready before signing up?",
        answer:
          "Keep your email, basic identity details, creator category, location, short bio, social links, portfolio samples, and payout-related information ready. Brands should keep workspace name, team details, campaign goals, and billing/payment readiness in mind.",
      },
    ],
  },
  {
    id: "onboarding",
    label: "Onboarding",
    title: "Onboarding and first actions",
    description:
      "What onboarding does and what you should do immediately after it.",
    icon: ClipboardCheck,
    faqs: [
      {
        question: "What happens during creator onboarding?",
        answer:
          "Creator onboarding helps Tierloom understand your category, profile basics, professional identity, social presence, portfolio strength, and collaboration preferences. The goal is to create a profile that brands can evaluate quickly and confidently.",
      },
      {
        question: "What should I do after onboarding?",
        answer:
          "Review your public profile, add missing portfolio work, improve your bio, connect or update social links, post your first few pieces of work, check campaign discovery, and keep your wallet details ready before applying to paid collaborations.",
      },
      {
        question: "Can I update onboarding details later?",
        answer:
          "Yes. Treat onboarding as the starting point, not the final version of your profile. Keep your category, bio, location, portfolio, social links, pricing expectations, and content examples current as your work improves.",
      },
    ],
  },
  {
    id: "profile",
    label: "Profile",
    title: "Profile quality and discovery",
    description:
      "How to make your profile stronger so brands understand your value faster.",
    icon: BadgeCheck,
    faqs: [
      {
        question: "How do I make my Tierloom profile better?",
        answer:
          "Use a clear profile photo, write a specific bio, choose the right creator category, add your best portfolio samples, connect relevant social links, mention your niche, location, languages, audience, services, and past collaboration proof. A profile should answer: who you are, what you make, who you reach, and why a brand should trust you.",
      },
      {
        question: "What should my creator bio include?",
        answer:
          "A good bio includes your niche, content style, audience, location or market, strongest proof, and collaboration preference. Example: beauty creator focused on skincare demos for Indian Gen Z audiences, open to UGC, reels, product launches, and review-led campaigns.",
      },
      {
        question: "What makes a profile look weak?",
        answer:
          "A weak profile usually has a generic bio, missing social links, no portfolio examples, unclear niche, low-quality images, incomplete categories, or no proof of past work. Brands need enough detail to judge fit without guessing.",
      },
    ],
  },
  {
    id: "posts",
    label: "Posts",
    title: "Posts, content, and hashtags",
    description:
      "What to post and how hashtags help organize discovery signals.",
    icon: Hash,
    faqs: [
      {
        question: "What should I post on Tierloom?",
        answer:
          "Post your best creator work, campaign-style samples, behind-the-scenes process, portfolio highlights, case studies, testimonials, product shots, reels, writing samples, podcasts, or content concepts. Focus on proof that helps a brand imagine you in a campaign.",
      },
      {
        question: "How do hashtags work on Tierloom?",
        answer:
          "Hashtags help classify posts by niche, format, industry, location, and campaign style. Use relevant tags such as #beautycreator, #ugc, #foodphotography, #mumbaicreator, #techreview, or #skincare. Avoid stuffing unrelated trending tags because that makes your profile look less trustworthy.",
      },
      {
        question: "How many hashtags should I use?",
        answer:
          "Use a focused set instead of a long wall of tags. A practical range is 3 to 8 relevant hashtags: one category tag, one niche tag, one format tag, one location tag if useful, and one or two brand-fit or content-style tags.",
      },
      {
        question: "How often should I post?",
        answer:
          "Post whenever you have work that improves your professional proof. Consistency helps, but quality matters more. A few strong posts with clear captions, results, and context are better than many low-effort updates.",
      },
    ],
  },
  {
    id: "collaboration",
    label: "Collab",
    title: "Collaboration full process",
    description:
      "The complete path from campaign discovery to approval and payout.",
    icon: MessagesSquare,
    faqs: [
      {
        question: "What is the full collaboration process on Tierloom?",
        answer:
          "The usual flow is: complete your profile, discover or receive a campaign, apply or get shortlisted, review the offer, negotiate if needed, confirm fees and payment, accept the contract, submit deliverables, respond to revisions, get brand approval, receive payout in Wallet, and then apply to withdraw eligible funds.",
      },
      {
        question: "How do I apply to a campaign?",
        answer:
          "Open the campaign, read the brief carefully, check deliverables, deadline, payout, usage rights, and eligibility, then use the Pitch a Collaboration button when the opportunity is a good fit. Brands review your Tierloom profile, portfolio work, category, audience signals, and trust details after you apply, so keep your profile strong before submitting.",
      },
      {
        question: "Can I negotiate a collaboration offer?",
        answer:
          "Yes, when negotiation is available. Keep counter-offers specific: explain scope, deliverables, timeline, usage rights, and the revised amount. Tierloom's negotiation flow is designed to keep both sides aligned before work begins.",
      },
      {
        question: "What fees should creators and brands know?",
        answer:
          "Tierloom shows fees before payment. For Free tier users, brands see brandTotalCost, which is the deal amount plus 5%, and creators see netPayout, which is the deal amount minus 10%. Premium users do not have this platform fee deducted. The goal is to prevent surprises at checkout or payout time.",
      },
      {
        question: "What happens if the brand asks for revisions?",
        answer:
          "Review the feedback, confirm what changed, and submit the revised deliverable inside Tierloom. Keep the conversation clear and tied to the original brief so both sides can track what was requested and delivered.",
      },
    ],
  },
  {
    id: "wallet",
    label: "Wallet",
    title: "Wallet, payout, and withdrawal FAQs",
    description:
      "How earnings appear, what the wallet tracks, and how to apply to withdraw funds.",
    icon: Wallet,
    faqs: [
      {
        question: "What is the Wallet page for?",
        answer:
          "Wallet shows creator earnings, fee breakdowns, payout state, and transaction history. It helps you understand how much you earned, what fee was applied, what is pending, what is available, and what has already been paid.",
      },
      {
        question: "When does money appear in my wallet?",
        answer:
          "Money appears after a collaboration reaches the payout stage. Depending on the contract state, funds may be shown as pending, available, processing, or paid. Always check the transaction history for the latest state.",
      },
      {
        question: "How do I apply to withdraw funds?",
        answer:
          "Open Wallet, check your available balance, choose the withdraw option when funds are eligible, enter or confirm the required payout details, submit the withdrawal request, and track the request in transaction history until it is marked paid or completed.",
      },
      {
        question: "Why can I not withdraw some funds yet?",
        answer:
          "Funds may still be pending because the collaboration is under review, approval is incomplete, the release window has not cleared, payout details need verification, or the transaction is already being processed. Check the wallet status and related collaboration details first.",
      },
      {
        question: "Who should I contact for payout issues?",
        answer:
          "If a payout looks stuck or incorrect, collect the collaboration name, transaction status, amount, and date, then contact support@tierloom.com. Clear details help the support team investigate faster.",
      },
    ],
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: sections.flatMap((section) =>
    section.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  ),
};

function SectionLabel({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary dark:border-primary/25 dark:bg-primary/10 dark:text-primary-foreground">
      <Icon className="size-3.5" />
      {children}
    </span>
  );
}

function FAQBlock({ section, index }: { section: FAQSection; index: number }) {
  const Icon = section.icon;

  return (
    <section id={section.id} className="scroll-mt-28 pt-2">
      <div className="mb-7 flex flex-col gap-4 border-b border-slate-200/80 pb-5 dark:border-white/[0.08] sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-primary dark:text-primary-foreground">
            {String(index + 1).padStart(2, "0")} / {section.label}
          </p>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
            {section.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            {section.description}
          </p>
        </div>
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20 dark:bg-primary/20 dark:text-primary-foreground">
          <Icon className="size-5" />
        </div>
      </div>

      <div className="divide-y divide-slate-200/80 dark:divide-white/[0.08]">
        {section.faqs.map((faq) => (
          <article key={faq.question} className="py-6">
            <h3 className="font-heading text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
              {faq.question}
            </h3>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
              {faq.answer}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function InsightsPage() {
  return (
    <div className="app-shell min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="absolute inset-x-0 top-0 -z-10 h-[38rem] bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.15),transparent_35%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_30%),linear-gradient(180deg,rgba(15,23,42,0.92),rgba(15,23,42,0.82)_40%,transparent)]" />
      <MinimalHeader />

      <main className="mx-auto max-w-[90rem] px-4 pt-12 pb-20 sm:px-6 lg:px-8">
        <section className="relative mb-14 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/70 px-6 py-10 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/45 sm:px-8 lg:px-12 lg:py-16">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.08),transparent_38%)] pointer-events-none" />
          <div className="relative z-10 grid gap-10 lg:grid-cols-[1fr_20rem] lg:items-end">
            <div className="max-w-3xl">
              <SectionLabel icon={HelpCircle}>Tierloom Insights</SectionLabel>
              <h1 className="mt-6 font-heading text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl lg:text-5xl">
                FAQs for creators, brands, onboarding, collaborations, and payouts.
              </h1>
              <p className="mt-5 text-base leading-8 text-slate-600 dark:text-slate-300">
                A practical guide to getting started on Tierloom: sign up,
                complete onboarding, improve your creator profile, post better
                work, use hashtags clearly, manage collaborations, and withdraw
                eligible funds from Wallet.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  className="rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  <Link href="/register">Start on Tierloom</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-full border-slate-200 bg-white/70 px-6 font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-100 dark:hover:bg-white/[0.08]"
                >
                  <Link href="#collaboration">View collab process</Link>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Profile", icon: Sparkles },
                { label: "Posts", icon: PenSquare },
                { label: "Collab", icon: ShieldCheck },
                { label: "Wallet", icon: Banknote },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-200/80 bg-white/75 p-4 dark:border-white/[0.08] dark:bg-white/[0.04]"
                  >
                    <Icon className="mb-4 size-5 text-primary dark:text-primary-foreground" />
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mb-14 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-white/65 p-6 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/40">
            <CheckCircle2 className="mb-4 size-6 text-primary dark:text-primary-foreground" />
            <h2 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
              Creator first steps
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Sign up, complete onboarding, improve your profile, post work, and
              apply only to campaigns where you can deliver confidently.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white/65 p-6 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/40">
            <CircleDollarSign className="mb-4 size-6 text-primary dark:text-primary-foreground" />
            <h2 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
              Fee clarity
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Free tier fees are shown before payment: brands see deal amount
              plus 5%, and creators see deal amount minus 10%. Premium users
              have no platform fee deducted.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white/65 p-6 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/40">
            <Wallet className="mb-4 size-6 text-primary dark:text-primary-foreground" />
            <h2 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
              Wallet readiness
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Track pending, available, processing, and paid earnings from the
              Wallet page before submitting a withdrawal request.
            </p>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[17rem_1fr] lg:items-start">
          <aside className="hidden lg:block sticky top-28">
            <nav className="rounded-xl border border-slate-200/80 bg-white/70 p-5 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/45">
              <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Browse FAQs
              </p>
              <div className="flex flex-col gap-1">
                {sections.map((section, index) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="group flex items-center justify-between rounded-lg px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  >
                    <span>{section.label}</span>
                    <span className="font-mono text-[10px] text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 dark:text-slate-500">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </a>
                ))}
              </div>
            </nav>
          </aside>

          <div className="rounded-xl border border-slate-200/80 bg-white/70 p-6 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/45 sm:p-8 lg:p-12">
            <div className="space-y-14">
              {sections.map((section, index) => (
                <FAQBlock key={section.id} section={section} index={index} />
              ))}
            </div>
          </div>
        </div>

        <section className="mt-14 rounded-2xl border border-slate-200/80 bg-white/70 p-6 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/45 sm:p-8 lg:p-10">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <SectionLabel icon={Search}>Most important</SectionLabel>
              <h2 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
                Collaboration process at a glance
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Use this as the checklist before applying, accepting, delivering,
              and withdrawing funds.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {collaborationSteps.map((step, index) => (
              <article
                key={step.title}
                className="flex gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-white/[0.08] dark:bg-white/[0.03]"
              >
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-mono text-xs font-bold text-primary dark:bg-primary/20 dark:text-primary-foreground">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <div>
                  <h3 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {step.body}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-primary/20 bg-primary/5 p-5 text-sm leading-7 text-primary dark:border-primary/30 dark:bg-primary/10 dark:text-primary-foreground">
            <Lightbulb className="mb-3 size-5" />
            Keep scope, payment, timeline, revisions, and final approvals inside
            Tierloom. It protects both sides because the full collaboration
            history stays tied to the offer and wallet trail.
          </div>
        </section>

        <section className="mt-14 rounded-2xl border border-slate-200/80 bg-slate-950 p-8 text-white shadow-sm dark:border-white/[0.08] lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <FileText className="mb-5 size-7 text-primary-foreground" />
              <h2 className="font-heading text-2xl font-semibold tracking-tight">
                Still need help?
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
                Contact support with your account email, campaign name,
                transaction status, and a short description of what happened.
              </p>
            </div>
            <Button
              asChild
              className="rounded-full bg-white px-6 font-semibold text-slate-950 hover:bg-slate-100"
            >
              <Link href="/contact">Contact support</Link>
            </Button>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
