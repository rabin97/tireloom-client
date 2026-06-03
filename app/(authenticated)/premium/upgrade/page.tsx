import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Sparkles, Crown, ArrowRight } from "lucide-react";

import { PremiumUpgradeCheckout } from "@/features/subscription/components/premium-upgrade-checkout";
import { GetSession } from "@/lib/session";
import { Logo } from "@/components/logo";
import { fetchCurrentUser } from "@/features/auth/api";
import { isUserPremium } from "@/features/auth/utils";
import type { CurrentUser } from "@/features/auth/types";

export const metadata: Metadata = {
  title: "Tierloom Premium",
  description: "Unlock advanced features and scale your potential on Tierloom.",
};

export default async function PremiumUpgradePage() {
  const session = await GetSession();

  if (!session?.user) {
    redirect("/login?next=/premium/upgrade");
  }

  const currentUser = session.accessToken
    ? await fetchCurrentUser(session.accessToken).catch(() => session.user)
    : session.user;
  const isPremium = isUserPremium(currentUser as CurrentUser);

  const isCreator = session.user.systemRole === "CREATOR";
  const firstName = session.user.firstName || session.user.username || "there";

  const headline = isPremium
    ? (isCreator
        ? `Congratulations ${firstName}, you are a Creator Premium member!`
        : `Congratulations ${firstName}, you have Brand Premium access!`)
    : (isCreator
        ? `${firstName}, unlock your full potential with Premium`
        : `${firstName}, find the best creators faster with Premium`);

  const stat = isCreator ? {
    number: "3.4x",
    text: "Premium members are 3.4x more likely to land a brand deal on average."
  } : {
    number: "4.2x",
    text: "Premium brands hire creators 4.2x faster on average."
  };

  const featureGroups = isCreator ? [
    {
      title: "Get discovered and contacted faster",
      subtitle: "Make your profile stand out to top brands and agencies actively searching for creators.",
      items: [
        "Priority ranking in brand discovery searches",
        "See who's viewed your profile in the last 30 days",
        "Unlock your full interactive Media Kit"
      ]
    },
    {
      title: "Take control of your outreach",
      subtitle: "Don't wait for brands to find you. Pitch your ideas directly to decision makers.",
      items: [
        "Directly message any brand or agency on the platform",
        "View complete agency rosters (unblur all names)",
        "Priority access to high-budget campaigns"
      ]
    },
    {
      title: "Grow your professional brand",
      subtitle: "Access tools that help you present yourself as a top-tier creator.",
      items: [
        "Premium profile badge",
        "Advanced audience insights dashboard"
      ]
    }
  ] : [
    {
      title: "Scale your campaigns without limits",
      subtitle: "Run as many campaigns as you need and find the perfect creators for your brand.",
      items: [
        "Post unlimited active campaigns (bypasses the 5/month limit)",
        "Campaign boost visibility in creator feeds",
        "Advanced search filters for granular targeting"
      ]
    },
    {
      title: "Proactive creator outreach",
      subtitle: "Don't wait for applications. Build shortlists and invite top talent directly.",
      items: [
        "Send direct collaboration requests to any creator",
        "Create and manage multiple creator shortlists",
        "Message creators before they apply"
      ]
    },
    {
      title: "Make data-driven hiring decisions",
      subtitle: "Ensure brand safety and audience alignment before you hire.",
      items: [
        "Unlock complete creator audience demographic insights",
        "View historical campaign performance data"
      ]
    }
  ];

  const faqs = isCreator ? [
    {
      q: "What happens after I upgrade?",
      a: "Your profile immediately receives the Premium badge and priority ranking. You will instantly gain access to your Media Kit and the ability to directly message brands."
    },
    {
      q: "Can I cancel my subscription later?",
      a: "Yes. You can upgrade or cancel anytime from your settings page. When you cancel, you will lose your Premium features at the end of your billing cycle."
    },
    {
      q: "How does priority discovery work?",
      a: "When brands search for creators matching your niche, your profile receives a ranking boost, making you significantly more likely to be viewed and contacted."
    },
    {
      q: "Are there any hidden fees?",
      a: "No. Your Premium subscription covers all listed features. There are no additional transaction fees or hidden costs."
    }
  ] : [
    {
      q: "What does unlimited campaigns mean?",
      a: "Free brand accounts are limited to posting 5 active campaigns per month. Premium removes this limit entirely, allowing you to run as many concurrent campaigns as you need."
    },
    {
      q: "Can I cancel my subscription later?",
      a: "Yes. You can upgrade or cancel anytime from your settings page. When you cancel, you will lose your Premium features at the end of your billing cycle."
    },
    {
      q: "How accurate are the audience insights?",
      a: "We aggregate data directly from authenticated social APIs to provide highly accurate demographic, geographic, and engagement insights for creators."
    },
    {
      q: "Can I expense my Premium membership?",
      a: "Many employers find Tierloom Premium valuable and pay for their employees' memberships. After purchase, you'll receive a receipt via email that you can submit for an expense report."
    }
  ];

  const role = session.user.systemRole;
  const tone = role === "BRAND" ? "amber" : role === "AGENCY" ? "violet" : "cyan";

  const colors = {
    cyan: {
      selection: "selection:bg-cyan-500/30",
      primary: "bg-cyan-600",
      primaryHover: "hover:bg-cyan-500",
      text: "text-cyan-600 dark:text-cyan-400",
      bgGradient: "from-cyan-50 via-white to-emerald-50 dark:from-cyan-950/40 dark:via-slate-900 dark:to-emerald-950/20",
      badge: "bg-cyan-100/80 text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-300",
      iconBg: "bg-cyan-100 dark:bg-cyan-900/40",
      shadow: "shadow-cyan-600/20",
      shadowHover: "hover:shadow-cyan-600/30",
      glow: "bg-cyan-400/10"
    },
    amber: {
      selection: "selection:bg-amber-500/30",
      primary: "bg-amber-600",
      primaryHover: "hover:bg-amber-500",
      text: "text-amber-600 dark:text-amber-400",
      bgGradient: "from-amber-50 via-white to-orange-50 dark:from-amber-950/40 dark:via-slate-900 dark:to-orange-950/20",
      badge: "bg-amber-100/80 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300",
      iconBg: "bg-amber-100 dark:bg-amber-900/40",
      shadow: "shadow-amber-600/20",
      shadowHover: "hover:shadow-amber-600/30",
      glow: "bg-amber-400/10"
    },
    violet: {
      selection: "selection:bg-violet-500/30",
      primary: "bg-violet-600",
      primaryHover: "hover:bg-violet-500",
      text: "text-violet-600 dark:text-violet-400",
      bgGradient: "from-violet-50 via-white to-purple-50 dark:from-violet-950/40 dark:via-slate-900 dark:to-purple-950/20",
      badge: "bg-violet-100/80 text-violet-800 dark:bg-violet-900/50 dark:text-violet-300",
      iconBg: "bg-violet-100 dark:bg-violet-900/40",
      shadow: "shadow-violet-600/20",
      shadowHover: "hover:shadow-violet-600/30",
      glow: "bg-violet-400/10"
    }
  }[tone];

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 ${colors.selection}`}>
      <header className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5 font-heading text-lg font-bold">
            <Logo className="size-7" /> Tierloom
          </Link>
          <Link href="/discover" className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors">
            Go back to Tierloom
          </Link>
        </div>
      </header>
      {/* Main Header */}
      <div className="pb-8 pt-12 text-center sm:pt-16">
        <div className="mx-auto max-w-4xl px-4">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">
            {headline}
          </h1>
          <div className="flex items-center justify-center gap-3 mb-2">
            {!isPremium && (
              <div className="flex -space-x-2">
                <img className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-900" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=32&h=32" alt="" />
                <img className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-900" src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=32&h=32" alt="" />
                <img className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-900" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=32&h=32" alt="" />
              </div>
            )}
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {isPremium
                ? "You've unlocked the ultimate suite of tools to supercharge your presence on Tierloom."
                : "Join thousands of top performers using Premium"}
            </p>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-[1080px] px-4 py-8 sm:py-12">
        {/* The Split Card - Tierloom Styled */}
        <div className="flex flex-col md:flex-row rounded-[2rem] bg-white shadow-xl shadow-slate-200/40 border border-slate-200/60 overflow-hidden mb-12 dark:bg-slate-900 dark:border-slate-800 dark:shadow-none relative">

          {/* Left Column - Stat & Pricing / Premium Status */}
          <div className="w-full md:w-[38%] relative p-8 sm:p-12 overflow-hidden border-b md:border-b-0 md:border-r border-slate-200/60 dark:border-slate-800">
            {/* Tierloom Gradient Background */}
            <div className={`absolute inset-0 bg-gradient-to-br ${colors.bgGradient} z-0`} />

            {/* Decorative Element */}
            <div className={`absolute -top-24 -right-24 h-64 w-64 rounded-full ${colors.glow} blur-3xl z-0 pointer-events-none`} />

            <div className="relative z-10 flex h-full flex-col">
              {isPremium ? (
                <>
                  <div className="mb-auto">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/80 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300 px-3 py-1 text-xs font-bold uppercase tracking-widest mb-8 animate-pulse">
                      <Crown className="size-3.5 fill-amber-500 text-amber-500" /> Active Plan
                    </div>

                    <div className="font-heading text-4xl font-bold leading-tight text-slate-900 dark:text-white mb-6 drop-shadow-sm">
                      Tierloom Premium
                    </div>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
                      Your subscription is active. You have full access to all premium features. Here is what you can access now:
                    </p>

                    <ul className="space-y-4 mb-10">
                      {(isCreator
                        ? [
                            "Priority search ranking & profile badge",
                            "Unlimited direct messaging & outreach",
                            "Full Media Kit & profile view history",
                          ]
                        : [
                            "Unlimited active campaigns (no limits)",
                            "Direct collab requests & unblurred rosters",
                            "Full demographic insights & analytics",
                          ]
                      ).map((feat, idx) => (
                        <li key={idx} className="flex items-center gap-3 text-sm text-slate-850 dark:text-slate-200 font-semibold">
                          <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-405">
                            <Sparkles className="size-3.5 fill-amber-500/25 text-amber-500" />
                          </div>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    <Link
                      href="/settings?tab=subscriptions"
                      className={`flex w-full items-center justify-center gap-2 rounded-full ${colors.primary} px-6 py-4 text-base font-semibold text-white shadow-md ${colors.shadow} transition-all ${colors.primaryHover} hover:shadow-lg ${colors.shadowHover} hover:-translate-y-0.5 mb-6`}
                    >
                      Manage Subscription
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <div className="mb-auto">
                    <div className={`inline-flex items-center gap-1.5 rounded-full ${colors.badge} px-3 py-1 text-xs font-bold uppercase tracking-widest mb-8`}>
                      <Sparkles className="size-3.5" /> Premium
                    </div>

                    <div className={`font-heading text-[80px] font-bold leading-none ${colors.text} mb-6 drop-shadow-sm`}>
                      {stat.number}
                    </div>
                    <p className="text-xl font-medium text-slate-800 dark:text-slate-200 leading-relaxed mb-10">
                      {stat.text}
                    </p>
                  </div>

                  <div className="mt-8">
                    <PremiumUpgradeCheckout
                      role={role}
                      billingProfile={{
                        name: [session.user.firstName, session.user.lastName].filter(Boolean).join(" "),
                        email: session.user.email ?? "",
                      }}
                      buttonClassName={`w-full rounded-full ${colors.primary} px-6 py-4 text-base font-semibold text-white shadow-md ${colors.shadow} transition-all ${colors.primaryHover} hover:shadow-lg ${colors.shadowHover} hover:-translate-y-0.5 mb-6 disabled:cursor-not-allowed disabled:opacity-70`}
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Column - Features */}
          <div className="w-full md:w-[62%] p-8 sm:p-12 lg:p-16 relative z-10 bg-white dark:bg-slate-900">
            <div className="space-y-12">
              {featureGroups.map((group, idx) => (
                <div key={idx} className="group">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                    {group.title}
                  </h3>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-6">
                    {group.subtitle}
                  </p>
                  <ul className="space-y-4">
                    {group.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-3 text-[15px] text-slate-700 dark:text-slate-300">
                        <div className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${colors.iconBg}`}>
                          <CheckCircle2 className={`size-3.5 ${colors.text}`} />
                        </div>
                        <span className="leading-snug">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="rounded-[2rem] bg-white shadow-sm border border-slate-200/60 p-8 sm:p-12 dark:bg-slate-900 dark:border-slate-800">
          <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white mb-10 border-b border-slate-100 dark:border-slate-800/60 pb-6">
            Frequently asked questions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
            {faqs.map((faq, idx) => (
              <div key={idx} className="group">
                <h4 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
                  {faq.q}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
