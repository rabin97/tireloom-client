import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldCheck,
  Eye,
  Database,
  Lock,
  Share2,
  UserX,
  Globe,
  Mail,
  Cookie,
  Bell,
  RotateCcw,
  Scale,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | Tierloom",
  description:
    "Learn how Tierloom collects, uses, and protects your personal data. Transparent data practices for creators, brands, and agencies.",
};

// ── Section heading chip ────────────────────────────────────────────────────
function SectionTag({ label }: { label: string }) {
  return (
    <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-600 dark:text-cyan-400">
      {label}
    </p>
  );
}

// ── Individual section card ────────────────────────────────────────────────
function Section({
  number,
  icon: Icon,
  title,
  children,
}: {
  number: string;
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="app-deep-card rounded-2xl p-6 md:p-8">
      <div className="mb-5 flex items-start gap-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300">
          <Icon className="size-5" />
        </span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
            Section {number}
          </p>
          <h2 className="font-heading text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
            {title}
          </h2>
        </div>
      </div>
      <div className="space-y-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
        {children}
      </div>
    </section>
  );
}

// ── Sub-heading inside a section ────────────────────────────────────────────
function SubHead({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="pt-2 font-heading text-base font-semibold text-slate-800 dark:text-slate-100">
      {children}
    </h3>
  );
}

// ── Bullet list ─────────────────────────────────────────────────────────────
function BulletList({ items }: { items: string[] }) {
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

// ── Highlighted callout ─────────────────────────────────────────────────────
function Callout({
  variant = "info",
  children,
}: {
  variant?: "info" | "warning";
  children: React.ReactNode;
}) {
  const styles =
    variant === "warning"
      ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300"
      : "border-cyan-200 bg-cyan-50 text-cyan-800 dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-200";
  return (
    <div className={`rounded-xl border px-4 py-3 text-sm leading-6 ${styles}`}>
      {children}
    </div>
  );
}

// ── Page ────────────────────────────────────────────────────────────────────
export default function PrivacyPolicyPage() {
  const toc = [
    "Introduction",
    "Information We Collect",
    "How We Use Your Information",
    "Profile Views & Intent Signals",
    "How We Share Your Information",
    "Verified Data & Platform Integrity",
    "Data Retention",
    "Your Privacy Rights",
    "Security",
    "Children's Privacy",
    "Cookies & Tracking",
    "Changes to This Policy",
    "Contact Us",
  ];

  return (
    <div className="app-shell min-h-screen">
      {/* ── Topbar ── */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl dark:border-white/[0.07] dark:bg-[#0a1220]/80">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4 md:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Back to Tierloom</span>
          </Link>
          <div className="flex-1" />
          <div className="flex items-center gap-2 text-sm text-slate-400 dark:text-slate-500">
            <ShieldCheck className="size-4 text-cyan-600 dark:text-cyan-400" />
            <span className="hidden sm:inline">Privacy Policy</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 md:px-6 md:py-14">
        {/* ── Hero ── */}
        <div className="mb-10">
          <SectionTag label="Legal" />
          <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-950 dark:text-white md:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-500 dark:text-slate-400">
            We believe in transparency. This policy explains exactly what data
            Tierloom collects, why, and how it works for you.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Globe className="size-3.5" /> Website only
            </span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span>Effective: May 2026</span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span>Last Updated: May 2026</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
          {/* ── Table of contents (sticky sidebar) ── */}
          <aside className="hidden lg:block">
            <nav className="app-deep-card sticky top-20 rounded-2xl p-5">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                Contents
              </p>
              <ol className="space-y-1">
                {toc.map((item, i) => (
                  <li key={i}>
                    <a
                      href={`#section-${i + 1}`}
                      className="flex gap-2 rounded-lg px-2 py-1 text-xs text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                    >
                      <span className="shrink-0 font-mono text-slate-300 dark:text-slate-600">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {item}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          {/* ── Body ── */}
          <div className="space-y-6">
            {/* 1 */}
            <div id="section-1">
              <Section number="01" icon={ShieldCheck} title="Introduction">
                <p>
                  Welcome to Tierloom. We are a professional identity network
                  and marketplace designed exclusively for creators and brands —
                  a place where authentic creator careers are built, showcased,
                  and monetized.
                </p>
                <p>
                  We believe in being transparent about how your data works for
                  you on our platform. This Privacy Policy explains what
                  information Tierloom collects, why we collect it, how we use
                  it, and the choices you have.
                </p>
                <p>
                  By creating an account or using the Tierloom platform
                  (website), you agree to the practices described in this
                  policy. Tierloom is operated by{" "}
                  <strong>Tierloom Technologies Private Limited</strong>. If you
                  have questions, reach us at:{" "}
                  <a
                    href="mailto:support@tierloom.com"
                    className="font-medium text-cyan-600 underline-offset-2 hover:underline dark:text-cyan-400"
                  >
                    support@tierloom.com
                  </a>
                </p>
              </Section>
            </div>

            {/* 2 */}
            <div id="section-2">
              <Section number="02" icon={Database} title="Information We Collect">
                <p>
                  We collect only what's needed to make Tierloom work for you — nothing more. Here's a plain-language overview of what we gather and why.
                </p>

                <SubHead>A. Account & Sign-in</SubHead>
                <p>
                  Basic details to create and secure your account — your name, email, and login credentials. We never store passwords in plain text; they're always encrypted.
                </p>

                <SubHead>B. Creator Profile</SubHead>
                <p>
                  Information you choose to share so brands can discover and evaluate you — your bio, content niches, rate expectations, past collaborations, and portfolio. You decide what goes here and what's visible.
                </p>

                <SubHead>C. Brand & Agency Workspace</SubHead>
                <p>
                  Details about your company or agency on Tierloom — name, logo, team members, campaign preferences, and any brand content you choose to showcase. For agencies, this also includes managed creator relationships and client portfolios.
                </p>

                <SubHead>D. Platform Activity</SubHead>
                <p>
                  Standard usage signals like pages visited, features used, and feed interactions. This powers creator analytics and helps us improve the platform experience. No different from how most digital platforms operate.
                </p>

                <SubHead>E. Messages & Negotiations</SubHead>
                <p>
                  Conversations between users on the platform, including campaign negotiation messages and deliverable submissions. These are stored to keep your deal history intact and accessible.
                </p>

                <SubHead>F. Payments & Transactions</SubHead>
                <p>
                  Financial information needed to process campaigns — handled securely via Razorpay (India) or Stripe (global). We never store full card numbers; payment providers handle that. Creator bank details are collected only when you request a payout.
                </p>
              </Section>
            </div>

            {/* 3 */}
            <div id="section-3">
              <Section number="03" icon={Eye} title="How We Use Your Information">
                <p>
                  We use the data we collect to run the platform and provide
                  you with meaningful features. Here is a summary of how your
                  information is used:
                </p>
                <BulletList
                  items={[
                    "To operate your account: create and maintain your profile, authenticate your identity, and provide access to platform features",
                    "To power the marketplace: help brands discover relevant creators through search, filtering, and AI-assisted matching; help creators find suitable brand campaigns",
                    "To verify and build trust: API-verified social metrics, calculated career tiers, and completed campaign records maintain the integrity of the marketplace",
                    "To process transactions: manage escrow payments, release funds, and maintain financial records for both creators and brands",
                    "To deliver notifications: inform you of campaign updates, deal changes, new messages, payment statuses, and platform announcements",
                    "To improve the platform: analyse usage patterns, fix bugs, and develop new features based on how users interact with Tierloom",
                    "To maintain safety and compliance: detect and prevent fraud, abuse, fake metrics, and policy violations",
                    "To provide analytics: give creators and brands visibility into profile performance, campaign results, and audience insights",
                  ]}
                />
                <Callout>
                  <strong>Our commitment:</strong> We do not use your data to
                  serve third-party advertisements. We do not sell your personal
                  data to any third party.
                </Callout>
              </Section>
            </div>

            {/* 4 */}
            <div id="section-4">
              <Section
                number="04"
                icon={Bell}
                title="Profile Views & Intent Signals"
              >
                <p>
                  Tierloom includes a profile visibility feature that helps
                  creators understand who is interested in working with them.
                  Here is how it works, and what both sides should know:
                </p>
                <p>
                  When a Brand or Agency user visits a creator's profile, views
                  their media kit, or browses their campaign history, Tierloom
                  records this visit. This is a standard analytics feature,
                  similar to LinkedIn's profile view notifications.
                </p>
                <BulletList
                  items={[
                    "For Free-tier creators, this data is surfaced in anonymised form — for example, you might see a notification like \"A prominent lifestyle brand viewed your profile.\"",
                    "For Premium-tier creators, this data is deanonymised and provides specific information — for example, \"[Brand Name]'s marketing team spent 4 minutes reviewing your media kit.\"",
                  ]}
                />
                <Callout variant="warning">
                  <strong>What this means for Brands and Agencies:</strong> By
                  using Tierloom to discover creators, you acknowledge and
                  accept that your profile visits and viewing activity on
                  creator profiles may be disclosed to Premium creator
                  subscribers as commercial intent signals. This transparency is
                  intentional — it is designed to help creators understand
                  genuine market interest in their work.
                </Callout>
              </Section>
            </div>

            {/* 5 */}
            <div id="section-5">
              <Section number="05" icon={Share2} title="How We Share Your Information">
                <p>
                  Tierloom does not sell your personal data to third parties. We
                  share data only in the following circumstances:
                </p>
                <BulletList
                  items={[
                    "With other users, as intended: Creator profiles are visible to brands and other platform users as per your visibility settings. Brand and agency profiles are similarly visible to creators. This is the core function of the platform.",
                    "With payment processors: We share necessary transaction data with Razorpay and Stripe to process payments. These providers have their own privacy policies and security standards.",
                    "With infrastructure providers: We use trusted cloud service providers (including AWS, GCP) to operate the platform. These providers process data only on our behalf.",
                    "For legal compliance: We may disclose information when required by law, in response to valid legal processes, or to protect the rights, safety, and property of Tierloom and its users.",
                    "In business transfers: If Tierloom is acquired or merges with another company, user data may be transferred as part of that transaction. We will notify users of any such change.",
                  ]}
                />
              </Section>
            </div>

            {/* 6 */}
            <div id="section-6">
              <Section
                number="06"
                icon={ShieldCheck}
                title="Verified Data & Platform Integrity"
              >
                <p>
                  A core principle of Tierloom is trust through verified data.
                  To maintain marketplace integrity:
                </p>
                <BulletList
                  items={[
                    "Career tiers (Nano, Micro, Mid, Macro, Mega) are calculated by the platform based on objective criteria including verified campaign completions, delivery rates, and client ratings. They are system-generated and cannot be self-assigned.",
                    "Completed campaign records and client reviews become part of a creator's permanent professional history on the platform. These records are maintained to protect the integrity of the ecosystem.",
                  ]}
                />
                <p>
                  This approach is similar to how LinkedIn verifies employment
                  history or how app stores display verified download counts —
                  it protects everyone in the ecosystem from fraud.
                </p>
              </Section>
            </div>

            {/* 7 */}
            <div id="section-7">
              <Section number="07" icon={Database} title="Data Retention">
                <p>
                  We retain your data for as long as your account is active and
                  for a reasonable period thereafter to comply with legal
                  obligations, resolve disputes, and enforce our agreements.
                </p>
                <BulletList
                  items={[
                    "Account data is retained for the duration of your active account plus a standard post-closure period (typically 90 days) to allow for account recovery requests",
                    "Transaction and financial records are retained for the period required by applicable financial regulations",
                    "Audit logs for security and compliance purposes are retained for a defined period as required by law",
                  ]}
                />
                <Callout>
                  <strong>Account Disabling, Not Deletion:</strong> Tierloom
                  does not permanently delete accounts by default. If your
                  account is disabled (due to inactivity, a policy violation, or
                  your own request), your data is preserved so the account can
                  be reactivated. To request reactivation, email{" "}
                  <a
                    href="mailto:support@tierloom.com"
                    className="underline underline-offset-2"
                  >
                    support@tierloom.com
                  </a>
                  . To request permanent data deletion, contact us at the same
                  address. Note that certain data (such as completed transaction
                  records and legal compliance logs) may need to be retained
                  regardless of deletion requests.
                </Callout>
              </Section>
            </div>

            {/* 8 */}
            <div id="section-8">
              <Section number="08" icon={Scale} title="Your Privacy Rights">
                <p>
                  Depending on your location, you may have the following rights
                  regarding your personal data:
                </p>
                <BulletList
                  items={[
                    "Right to Access: You can request a copy of the personal data we hold about you.",
                    "Right to Correction: You can update most of your personal information directly through your account settings. For data that cannot be self-edited (such as verified metrics), you can contact us to raise a concern.",
                    "Right to Deletion: You can request deletion of your account and associated personal data, subject to our legal retention obligations.",
                    "Right to Portability: You can request your data in a portable format (under certain conditions).",
                    "Right to Withdraw Consent: You can opt out of marketing communications at any time.",
                  ]}
                />

                <SubHead>Jurisdiction-Specific Rights</SubHead>
                <BulletList
                  items={[
                    "GDPR (EU/UK users): You have additional rights including the right to object to processing and the right to lodge a complaint with your local supervisory authority.",
                    "CCPA/CPRA (California users): You have the right to know what personal data is collected, the right to delete, and the right to opt out of sale (we do not sell personal data).",
                    "DPDP Act (India users): You have rights under the Digital Personal Data Protection Act, 2023, including the right to access, correct, and erase your data, and the right to nominate a representative.",
                  ]}
                />
                <p>
                  To exercise any of these rights, contact us at{" "}
                  <a
                    href="mailto:support@tierloom.com"
                    className="font-medium text-cyan-600 underline-offset-2 hover:underline dark:text-cyan-400"
                  >
                    support@tierloom.com
                  </a>
                  . We aim to respond within 30 days.
                </p>
              </Section>
            </div>

            {/* 9 */}
            <div id="section-9">
              <Section number="09" icon={Lock} title="Security">
                <p>
                  We take the security of your data seriously and use
                  industry-standard safeguards:
                </p>
                <BulletList
                  items={[
                    "Passwords are hashed — we never store plain-text credentials",
                    "Sensitive communications are transmitted over HTTPS/TLS encryption",
                    "We maintain comprehensive audit logs of critical account and transaction events",
                    "Our platform uses role-based access controls to limit internal data access to authorised personnel only",
                  ]}
                />
                <Callout variant="warning">
                  While we take strong precautions, no digital system can
                  guarantee absolute security. If you believe your account has
                  been compromised, please contact{" "}
                  <a
                    href="mailto:support@tierloom.com"
                    className="underline underline-offset-2"
                  >
                    support@tierloom.com
                  </a>{" "}
                  immediately.
                </Callout>
              </Section>
            </div>

            {/* 10 */}
            <div id="section-10">
              <Section number="10" icon={UserX} title="Children's Privacy">
                <p>
                  Tierloom is a professional platform intended for users who are{" "}
                  <strong>18 years of age or older</strong>. We do not knowingly
                  collect personal information from anyone under 18. If we
                  become aware that a user under 18 has created an account, we
                  will promptly disable their account and delete their
                  information.
                </p>
                <p>
                  If you are a parent or guardian and believe your child has
                  used our platform, please contact us at{" "}
                  <a
                    href="mailto:support@tierloom.com"
                    className="font-medium text-cyan-600 underline-offset-2 hover:underline dark:text-cyan-400"
                  >
                    support@tierloom.com
                  </a>
                  .
                </p>
              </Section>
            </div>

            {/* 11 */}
            <div id="section-11">
              <Section number="11" icon={Cookie} title="Cookies & Tracking Technologies">
                <p>
                  Tierloom uses cookies and similar technologies to keep you
                  logged in, remember your preferences, and understand how the
                  platform is used. You can manage cookie preferences through
                  your browser settings, though disabling certain cookies may
                  affect platform functionality.
                </p>
                <p>
                  We use analytics tools to understand platform usage patterns.
                  Data collected through these tools is aggregated and used
                  solely to improve the platform.
                </p>
              </Section>
            </div>

            {/* 12 */}
            <div id="section-12">
              <Section number="12" icon={RotateCcw} title="Changes to This Policy">
                <p>
                  We may update this Privacy Policy from time to time. When we
                  make material changes, we will notify you via email or a
                  prominent notice on the platform, and update the "Last
                  Updated" date at the top of this page. Continued use of the
                  platform after any changes constitutes your acceptance of the
                  updated policy.
                </p>
              </Section>
            </div>

            {/* 13 */}
            <div id="section-13">
              <Section number="13" icon={Mail} title="Contact Us">
                <p>
                  If you have questions, concerns, or requests related to this
                  Privacy Policy, please reach out:
                </p>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.07] dark:bg-white/[0.03]">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-3">
                      <Mail className="size-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                      <span>
                        <span className="text-slate-500 dark:text-slate-400">
                          Support & Privacy:{" "}
                        </span>
                        <a
                          href="mailto:support@tierloom.com"
                          className="font-medium text-slate-900 underline-offset-2 hover:underline dark:text-white"
                        >
                          support@tierloom.com
                        </a>
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Globe className="size-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                      <span>
                        <span className="text-slate-500 dark:text-slate-400">
                          Website:{" "}
                        </span>
                        <a
                          href="https://tierloom.com/privacy-policy"
                          className="font-medium text-slate-900 underline-offset-2 hover:underline dark:text-white"
                        >
                          tierloom.com/privacy-policy
                        </a>
                      </span>
                    </div>
                  </div>
                </div>
              </Section>
            </div>

            {/* Footer note */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 px-6 py-5 text-center dark:border-white/[0.06] dark:bg-white/[0.02]">
              <p className="text-xs text-slate-400 dark:text-slate-500">
                © {new Date().getFullYear()} Tierloom Technologies Private Limited. All rights
                reserved.
              </p>
              <div className="mt-2 flex justify-center gap-4 text-xs">
                <Link
                  href="/terms-and-conditions"
                  className="text-slate-500 underline-offset-2 hover:underline dark:text-slate-400"
                >
                  Terms & Conditions
                </Link>
                <span className="text-slate-300 dark:text-slate-600">·</span>
                <Link
                  href="/privacy-policy"
                  className="text-cyan-600 dark:text-cyan-400"
                >
                  Privacy Policy
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
