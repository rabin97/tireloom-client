import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft, FileText, Users, ShieldAlert, CreditCard,
  Scale, Mail, Globe, AlertTriangle, Ban, Gavel, BookOpen, Settings, ArrowUpRight,
} from "lucide-react";
import { MinimalHeader } from "@/components/minimal-header";
import { PublicFooter } from "@/components/public-footer";

export const metadata: Metadata = {
  title: "Terms and Conditions | Tierloom",
  description: "Tierloom Terms and Conditions governing platform use for creators, brands, and agencies.",
};

function Tag({ label }: { label: string }) {
  return <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-600 dark:text-cyan-400">{label}</p>;
}

function Sec({ num, icon: Icon, title, children }: { num: string; icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <section id={`s${num}`} className="scroll-mt-28 pt-4">
      <div className="mb-6 flex items-center gap-3 border-b border-slate-200/80 pb-4 dark:border-white/[0.08]">
        <span className="flex size-8 items-center justify-center rounded-lg bg-slate-100 font-mono text-xs font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
          {num}
        </span>
        <h2 className="font-heading text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {title}
        </h2>
      </div>
      <div className="space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{children}</div>
    </section>
  );
}

function H({ children }: { children: React.ReactNode }) {
  return <h3 className="pt-2 font-heading text-base font-semibold text-slate-800 dark:text-slate-100">{children}</h3>;
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="ml-4 space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2">
          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-cyan-500 dark:bg-cyan-400" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Note({ warn, children }: { warn?: boolean; children: React.ReactNode }) {
  const s = warn
    ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300"
    : "border-cyan-200 bg-cyan-50 text-cyan-800 dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-200";
  return <div className={`rounded-xl border px-4 py-3 text-sm leading-6 ${s}`}>{children}</div>;
}

function SupportLink() {
  return (
    <a href="mailto:support@tierloom.com" className="font-medium text-cyan-600 underline-offset-2 hover:underline dark:text-cyan-400">
      support@tierloom.com
    </a>
  );
}

export default function TermsPage() {
  const toc = [
    "Introduction and Acceptance", "Platform Role", "Eligibility and Registration",
    "Terms for Creators", "Terms for Brands and Agencies", "Campaigns, Deals and Payments",
    "Disputes and Arbitration", "Intellectual Property", "Subscriptions and Billing",
    "Prohibited Activities", "Content Moderation and Account Actions",
    "Limitation of Liability", "Governing Law", "Communication and Notifications",
    "Account Termination", "General Provisions", "Contact Us",
  ];

  return (
    <div className="app-shell min-h-screen">
      <div className="absolute inset-x-0 top-0 -z-10 h-[36rem] bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.15),transparent_35%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_30%),linear-gradient(180deg,rgba(15,23,42,0.92),rgba(15,23,42,0.82)_40%,transparent)]" />
      <MinimalHeader />

      <main className="mx-auto max-w-[90rem] px-4 pt-24 pb-20 sm:px-6 lg:px-8">
        {/* ── Modern Professional Hero ── */}
        <div className="relative mb-16 rounded-2xl border border-slate-200/80 bg-white/60 px-8 py-12 backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/40 lg:px-12 lg:py-16">
          <div className="absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.08),transparent_40%)] pointer-events-none" />
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300 mb-6">
              <FileText className="size-3.5 text-cyan-500" />
              <span>Legal &amp; Compliance</span>
            </div>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl lg:text-5xl">
              Terms &amp; Conditions
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              These Terms govern your use of the Tierloom platform. Please read them carefully before using our services, network, or marketplace.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-200/80 pt-6 text-xs text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
              <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                <Globe className="size-3.5 text-slate-400" /> Global Platform
              </span>
              <span>·</span>
              <span>Effective Date: May 2026</span>
              <span>·</span>
              <span>Version: 2026.1</span>
            </div>
          </div>
        </div>

        {/* ── Modern 2-Column Structural Grid ── */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[260px_1fr] lg:items-start">
          {/* ── Left Rail: Sticky Modern TOC ── */}
          <aside className="hidden lg:block sticky top-8">
            <div className="rounded-xl border border-slate-200/80 bg-white/60 p-6 backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/40">
              <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Contents
              </p>
              <nav className="flex flex-col space-y-1">
                {toc.map((item, i) => (
                  <a
                    key={i}
                    href={`#s${i + 1}`}
                    className="group flex items-center justify-between rounded-lg px-3 py-2 text-xs text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  >
                    <span className="truncate">{item}</span>
                    <span className="font-mono text-[10px] text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 dark:text-slate-500">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* ── Main Content Area ── */}
          <div className="rounded-xl border border-slate-200/80 bg-white/60 p-8 backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/40 lg:p-12 space-y-12 max-w-4xl">

            {/* 1 */}
            <Sec num="1" icon={BookOpen} title="Introduction and Acceptance of Terms">
              <p>
                Welcome to Tierloom. These Terms and Conditions (&quot;Terms&quot;) govern your use of the Tierloom platform,
                including our website and all related services (collectively, the &quot;Platform&quot;), operated by{" "}
                <strong>Tierloom Technologies Private Limited</strong> (&quot;Tierloom&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;).
              </p>
              <p>
                By creating an account, accessing, or using the Platform in any capacity, you confirm that you have read,
                understood, and agree to be bound by these Terms. If you do not agree, please do not use the Platform.
              </p>
              <p>
                These Terms apply to all users: Creators, Brands, Agencies, and any other registered users. We may update
                these Terms from time to time. When we make significant changes, we will notify you via email or a platform
                notification. Continued use after updates constitutes acceptance of the revised Terms.
              </p>
            </Sec>

            {/* 2 */}
            <Sec num="2" icon={Globe} title="Platform Role and What Tierloom Does">
              <p>Tierloom is an intermediary platform. Our role is to facilitate connections, manage the transaction process, and provide tools that make creator-brand collaborations more trustworthy and efficient. Specifically:</p>
              <Bullets items={[
                "We provide a verified identity network where creators showcase their professional history",
                "We provide a campaign marketplace where brands can discover, evaluate, and contract with creators",
                "We facilitate secure payment processing, including escrow-based deal transactions",
                "We provide analytics, messaging, and collaboration tools to support the deal lifecycle",
              ]} />
              <Note warn>
                <strong>Important:</strong> Tierloom is a facilitator, not a party to commercial agreements between Creators and Brands. We do not guarantee specific campaign outcomes, audience reach, content performance, or results from any collaboration. The responsibilities and liabilities of the creative work lie between the Creator and the Brand.
              </Note>
            </Sec>

            {/* 3 */}
            <Sec num="3" icon={Users} title="Eligibility and Account Registration">
              <p>To use Tierloom, you must:</p>
              <Bullets items={[
                "Be at least 18 years of age",
                "Have the legal capacity to enter into binding agreements",
                "Not be barred from using the Platform under applicable law",
                "Provide accurate, complete, and up-to-date information during registration",
              ]} />
              <p>
                You are responsible for maintaining the confidentiality of your login credentials and for all activity under
                your account. Notify us immediately at <SupportLink /> if you suspect any unauthorised access.
              </p>
              <p>
                One person may operate one Creator profile and one or more Brand/Agency workspaces. Creating multiple accounts
                to circumvent platform policies is strictly prohibited.
              </p>
            </Sec>

            {/* 4 */}
            <Sec num="4" icon={Users} title="Terms Specific to Creators">
              <H>A. Profile and Verified Data</H>
              <Bullets items={[
                "All information you submit — including your bio, work history, education, and portfolio — must be accurate and truthful. Misrepresentation may result in account suspension.",
                "Your career tier (Nano, Micro, Mid, Macro, Mega) is calculated automatically by the platform based on verified campaign history, delivery record, and client ratings. Tiers are system-assigned and cannot be self-requested or purchased.",
                "Completed campaign records and received reviews become a permanent part of your professional history on Tierloom, much like a verified resume. These cannot be deleted at will, as they are the trust foundation of the platform.",
              ]} />
              <H>B. Campaign Applications and Deliverables</H>
              <Bullets items={[
                "When you apply to a campaign or accept a direct offer, you are entering into a commercial agreement with that brand for the specific deliverables outlined.",
                "You are solely responsible for creating content that complies with applicable advertising laws, ASCI guidelines, and any applicable platform rules.",
                "All deliverables must be submitted through the Tierloom platform. Submitting work outside the platform may compromise your payment protections.",
                "You are required to respond to brand messages and review requests in a timely manner.",
              ]} />
              <H>C. Prohibited Conduct for Creators</H>
              <Bullets items={[
                "Submitting content that contains false, misleading, or illegal claims",
                "Using artificial methods to inflate engagement metrics (bots, click farms, purchased followers)",
                "Offering deliverables you do not have the capability, resources, or rights to produce",
                "Sharing campaign briefs, brand materials, or confidential terms outside the platform without brand consent",
              ]} />
            </Sec>

            {/* 5 */}
            <Sec num="5" icon={Settings} title="Terms Specific to Brands and Agencies">
              <H>A. Campaign Creation and Management</H>
              <Bullets items={[
                "Brands are responsible for ensuring all campaign briefs, requirements, and product information are accurate, legal, and compliant with applicable advertising regulations.",
                "Campaigns that contain misleading claims, hate speech, or discriminatory content will be rejected. Campaign creation fees are non-refundable upon rejection for policy violations.",
                "Brands may maintain internal review notes on creator applicants. These notes are private to the brand workspace and are not shared with creators.",
              ]} />
              <H>B. Discovering and Working with Creators</H>
              <Bullets items={[
                "Tierloom does not guarantee that any creator will accept a collaboration or produce results that meet specific business objectives.",
                "Brands acknowledge that Premium creator subscribers on Tierloom may be able to see that their profiles were viewed or that they reviewed a creator's media kit. This commercial intent transparency is a core platform feature.",
              ]} />
              <H>C. Prohibited Conduct for Brands</H>
              <Bullets items={[
                "Attempting to contact creators directly to bypass platform fees or payment protections",
                "Creating campaigns with the intent to obtain creative work without fair compensation",
                "Misrepresenting your brand identity, budget, or campaign intent",
                "Using creator-submitted content beyond the scope of the agreed usage rights",
              ]} />
            </Sec>

            {/* 6 */}
            <Sec num="6" icon={CreditCard} title="Campaigns, Deals and Payments">
              <H>A. The Deal Process</H>
              <Bullets items={[
                "A brand creates a campaign brief or sends a direct offer to a creator.",
                "Both parties may negotiate terms through up to five rounds of counter-offers.",
                "Once both parties accept the terms, the brand authorises payment. Funds are immediately captured and held in a secure escrow hold by Tierloom.",
                "The creator performs the agreed work and submits deliverables through the platform.",
                "The brand reviews the submission and either approves it, requests a revision (up to five revision rounds), or raises a dispute.",
                "Upon approval, or upon automatic release, funds are disbursed to the creator after platform fees are deducted.",
              ]} />
              <H>B. The 14-Day Auto-Release Rule</H>
              <Note warn>
                <strong>Critical Brand Obligation:</strong> After a creator submits deliverables, the brand has exactly{" "}
                <strong>14 calendar days</strong> to approve, request a revision, or raise a dispute. If no action is taken
                within 14 days, Tierloom will automatically release the escrowed funds to the creator. By using Tierloom,
                brands irrevocably accept this auto-release mechanism as a condition of the platform.
              </Note>
              <H>C. Platform Fees</H>
              <Bullets items={[
                "Brand service fee: 5% of the agreed deal amount (added to the brand's total cost)",
                "Creator service fee: 10% of the agreed deal amount (deducted from the creator's payout)",
                "Payment gateway fees charged by Razorpay or Stripe are strictly non-refundable under all circumstances",
                "All platform service fees on completed and settled transactions are non-refundable",
              ]} />
              <H>D. Refunds and Cancellations</H>
              <p>
                Both parties may agree to a mutual cancellation before deliverables are submitted. If accepted, funds are
                refunded to the brand minus any non-refundable gateway fees. Once a creator has submitted deliverables and the
                auto-release window has passed, funds are non-refundable except through the formal dispute process.
              </p>
            </Sec>

            {/* 7 */}
            <Sec num="7" icon={Gavel} title="Disputes and Binding Arbitration">
              <p>If a deal enters a <strong>disputed</strong> state, both parties agree to submit to the binding arbitration of Tierloom Administrators.</p>
              <Bullets items={[
                "Both parties waive the right to litigate disputed escrow funds in court",
                "Users must submit their evidence and reasoning to Tierloom within 7 days of the dispute being raised",
                "Tierloom Administrators will review all submitted evidence and issue a final binding decision",
                "The decision may result in full release to the creator, full refund to the brand, or a percentage split",
              ]} />
              <Note>We strongly encourage both parties to attempt resolution directly through the platform messaging system before escalating to a formal dispute.</Note>
            </Sec>

            {/* 8 */}
            <Sec num="8" icon={FileText} title="Intellectual Property">
              <H>A. Creator Content</H>
              <p>Unless explicitly stated otherwise in a campaign brief or deal agreement:</p>
              <Bullets items={[
                "The creator grants the brand a non-exclusive, time-limited licence to use the deliverable for the purposes described in the campaign brief",
                "Usage rights beyond the agreed scope (e.g., paid advertisements, third-party licensing, TV/broadcast, etc.) must be negotiated and agreed in writing before work begins",
                "Full intellectual property buyouts must be explicitly agreed and are typically priced accordingly",
              ]} />
              <p>Tierloom is not a party to these IP arrangements. Disputes about content usage beyond the platform must be resolved between the Creator and Brand directly under applicable copyright law.</p>
              <H>B. Tierloom Platform IP</H>
              <p>All software, design elements, logos, trademarks, and content created by Tierloom are the exclusive property of Tierloom Technologies Private Limited. You may not copy, reproduce, reverse-engineer, or create derivative works from any part of the Tierloom platform without our explicit written permission.</p>
            </Sec>

            {/* 9 */}
            <Sec num="9" icon={CreditCard} title="Subscriptions and Billing">
              <p>Tierloom operates on a freemium model. Free accounts provide access to core discovery and profile features. Premium subscriptions unlock advanced features including detailed analytics, expanded campaign access, media kit customisation, and priority discovery.</p>
              <Bullets items={[
                "Subscription fees are billed in advance for the selected billing period (monthly or annual)",
                "For Creators, subscriptions are at the individual account level. For Brands and Agencies, subscriptions are at the workspace level",
                "All subscription fees are non-refundable. If you cancel, you retain access until the end of your current billing period",
                "Tierloom reserves the right to modify subscription pricing with advance notice. Price changes apply at the start of your next billing cycle",
                "Applicable taxes are added to subscription fees where required by law",
              ]} />
            </Sec>

            {/* 10 */}
            <Sec num="10" icon={Ban} title="Prohibited Activities">
              <p>The following activities are prohibited on Tierloom and may result in account suspension or permanent disabling:</p>
              <Bullets items={[
                "Providing false, misleading, or fabricated information anywhere on the platform",
                "Artificially inflating social media metrics through bots, click farms, or other inauthentic means",
                "Attempting to solicit or complete transactions outside the platform to avoid fees",
                "Harassing, threatening, or abusing other users",
                "Uploading or sharing content that infringes on third-party intellectual property rights",
                "Attempting to reverse-engineer, scrape, or extract data from the platform without authorisation",
                "Creating multiple accounts to circumvent platform policies, suspensions, or feature limits",
                "Using the platform to engage in illegal activities of any kind",
                "Sharing another user's private information without their consent",
              ]} />
            </Sec>

            {/* 11 */}
            <Sec num="11" icon={ShieldAlert} title="Content Moderation and Account Actions">
              <p>Tierloom reserves the right to review, remove, or restrict content that violates these Terms or our community standards. Users may report content, profiles, reviews, or messages they believe violate platform policies.</p>
              <H>Account Actions for Violations</H>
              <p>We may take the following actions depending on severity:</p>
              <Bullets items={[
                "Content removal or editing",
                "Temporary suspension of specific features (e.g., campaign creation, messaging)",
                "Temporary account suspension",
                "Permanent account disabling",
              ]} />
              <Note warn>
                <strong>Three-Report Rule:</strong> If a user receives three or more validated reports from other users for valid
                policy violations, Tierloom reserves the right to immediately disable that account pending review. For serious
                violations — including fraud, harassment, fake metrics, or illegal activity — we reserve the right to disable
                accounts immediately without prior notice.
              </Note>
              <H>Account Disabling vs. Deletion</H>
              <p>
                Tierloom does <strong>not</strong> permanently delete accounts by default. When an account is disabled for a
                policy violation, your data is preserved. You may email <SupportLink /> to appeal the decision or request
                reactivation with supporting context within 14 days of the action.
              </p>
            </Sec>

            {/* 12 */}
            <Sec num="12" icon={AlertTriangle} title="Limitation of Liability and Disclaimers">
              <p>To the fullest extent permitted by applicable law:</p>
              <Bullets items={[
                "Tierloom provides the platform \"as is\" and \"as available.\" We do not warrant that the platform will be uninterrupted, error-free, or free of security vulnerabilities at all times.",
                "Tierloom is not liable for any indirect, incidental, special, consequential, or punitive damages, including lost profits, loss of data, or business interruption.",
                "Tierloom is not liable for the actions, content, or conduct of any Creator, Brand, or Agency user on the platform.",
                "Tierloom does not guarantee campaign results, audience reach, engagement rates, or revenue outcomes.",
                "Creators and Brands are solely responsible for their own tax compliance obligations arising from income earned through the platform.",
                "Our total liability to you for any claim shall not exceed the total fees paid by you to Tierloom in the three months preceding the claim.",
              ]} />
            </Sec>

            {/* 13 */}
            <Sec num="13" icon={Scale} title="Governing Law and Jurisdiction">
              <p>
                These Terms are governed by and construed in accordance with the laws of <strong>India</strong>, without regard
                to its conflict of law provisions. Any disputes arising under these Terms — other than disputes covered by the
                Binding Arbitration clause in Section 7 — shall be subject to the exclusive jurisdiction of the competent
                courts located in India.
              </p>
              <p>For international users: by using Tierloom, you consent to the jurisdiction of Indian courts and acknowledge that Indian law governs this agreement.</p>
            </Sec>

            {/* 14 */}
            <Sec num="14" icon={Mail} title="Communication and Notifications">
              <p>
                By creating an account on Tierloom, you agree to receive transactional communications related to your account,
                campaigns, payments, and platform updates via email and in-app notifications. These communications are necessary
                for the platform to function and cannot be fully opted out of while your account is active.
              </p>
              <p>
                For marketing and promotional communications, you may opt out at any time by updating your notification
                preferences in account settings or by contacting us at <SupportLink />.
              </p>
            </Sec>

            {/* 15 */}
            <Sec num="15" icon={Ban} title="Account Termination">
              <H>Termination by You</H>
              <p>
                You may close your account at any time by contacting <SupportLink />. Upon termination: any active campaign
                deals must be resolved first; premium subscription access ceases at the end of the current billing period; and
                no refunds are issued for unused subscription time.
              </p>
              <H>Termination by Tierloom</H>
              <p>
                We reserve the right to suspend or disable your account at any time, with or without notice, if you violate
                these Terms, engage in fraudulent activity, or if we determine that continued access poses a risk to the
                platform or other users.
              </p>
              <Note>
                <strong>Account Disabling Policy:</strong> Tierloom disables accounts rather than permanently deleting them.
                This preserves your professional history and allows for appeal and reactivation. To request reactivation of a
                disabled account, email <a href="mailto:support@tierloom.com" className="underline underline-offset-2">support@tierloom.com</a>.
                Data retention following any account action is handled as described in our Privacy Policy.
              </Note>
            </Sec>

            {/* 16 */}
            <Sec num="16" icon={BookOpen} title="General Provisions">
              <Bullets items={[
                "Entire Agreement: These Terms, together with our Privacy Policy, constitute the entire agreement between you and Tierloom regarding your use of the platform.",
                "Severability: If any provision of these Terms is found to be unenforceable, the remaining provisions will continue in full force and effect.",
                "No Waiver: Our failure to enforce any right or provision of these Terms does not constitute a waiver of that right or provision.",
                "Assignment: You may not assign or transfer your account or rights under these Terms without our consent. Tierloom may assign its rights and obligations without restriction.",
                "Force Majeure: Tierloom is not liable for any failure or delay in performance resulting from causes outside our reasonable control, including natural disasters, government actions, internet outages, or third-party service failures.",
              ]} />
            </Sec>

            {/* 17 */}
            <Sec num="17" icon={Mail} title="Contact Us">
              <p>
                If you have any questions, concerns, or requests regarding these Terms and Conditions or your platform account, our dedicated support team is here to help.
              </p>
              <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-6 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.02] sm:p-8 shadow-sm">
                <div className="space-y-1">
                  <h4 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
                    Visit our Contact Portal
                  </h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Submit a direct inquiry or explore our specialized support channels.
                  </p>
                </div>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 shrink-0"
                >
                  <span>Contact Us</span>
                  <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </Sec>

          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
