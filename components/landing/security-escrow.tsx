"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Lock, AlertOctagon, UserCheck, CheckCircle2 } from "lucide-react";

const securityPillars = [
  {
    title: "Zero-Risk Milestone Disbursal",
    body: "Funds are securely locked in B2B escrow before work begins. Disbursal requires cryptographic multi-party sign-off, ensuring brands only pay for approved deliverables.",
    icon: Lock,
    tone: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-400",
  },
  {
    title: "Automated Dispute Resolution",
    body: "If alignment falters, our programmatic escrow protocol freezes funds instantly and initiates a clear, transparent arbitration workflow backed by contract metadata.",
    icon: AlertOctagon,
    tone: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-400",
  },
  {
    title: "Bank-Grade Data Encryption",
    body: "Enterprise security is our baseline. All workspace communication, contract terms, and financial data are encrypted at rest and in transit with strict role-based gating.",
    icon: ShieldCheck,
    tone: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-400",
  },
  {
    title: "Verified Creator PAN & Aadhaar",
    body: "We perform rigorous KYC compliance checks, verifying PAN and Aadhaar details for all creator identities before allowing them to receive bank payouts.",
    icon: UserCheck,
    tone: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-400",
  },
];

export function SecurityEscrowSection() {
  return (
    <section id="security" className="py-20 lg:py-28 relative">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/18 bg-amber-300/10 px-3 py-1 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-400 shadow-sm">
            <Lock className="size-3.5 text-amber-500" />
            Security & Escrow Protocol
          </div>
          <h2 className="font-heading mt-4 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white sm:text-4xl lg:text-5xl">
            Bank-grade financial security & automated contract arbitration.
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300 font-normal">
            Protecting brand capital & guaranteeing creator payouts through a transparent, automated escrow infrastructure.
          </p>
        </div>

        {/* Central Cryptographic Lockbox Showcase */}
        <div className="mt-16 app-panel overflow-hidden rounded-[2.8rem] border border-slate-200/70 p-8 sm:p-12 shadow-2xl dark:border-white/10 relative">
          {/* Ambient Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none dark:bg-cyan-500/15" />

          <div className="grid gap-12 lg:grid-cols-[1fr_auto_1fr] items-center relative z-10">
            {/* Left 2 Pillars */}
            <div className="space-y-8">
              {securityPillars.slice(0, 2).map((pillar, index) => {
                const Icon = pillar.icon;
                return (
                  <motion.div 
                    key={pillar.title} 
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="app-deep-card rounded-[2rem] p-6 border border-slate-200/70 dark:border-white/10 shadow-xl space-y-4"
                  >
                    <div className={`flex size-12 items-center justify-center rounded-2xl border shadow-sm ${pillar.tone}`}>
                      <Icon className="size-6" />
                    </div>
                    <h3 className="font-heading text-xl font-bold text-slate-950 dark:text-white">{pillar.title}</h3>
                    <p className="text-xs leading-6 text-slate-500 dark:text-slate-400 font-normal">{pillar.body}</p>
                  </motion.div>
                );
              })}
            </div>

            {/* Central Breathtaking Cryptographic Lockbox SVG Graphic */}
            <div className="flex flex-col items-center justify-center px-4 py-8">
              <svg className="w-64 h-64 sm:w-80 sm:h-80 overflow-visible filter drop-shadow-2xl" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Outer Shield Ring */}
                <circle cx="200" cy="200" r="180" stroke="currentColor" strokeWidth="2" className="text-slate-200 dark:text-white/[0.1] stroke-dasharray-[12_12]" />
                <circle cx="200" cy="200" r="180" stroke="#0ea5e9" strokeWidth="4" strokeDasharray="100 400" className="animate-[spin_12s_linear_infinite] origin-center text-cyan-500" />

                {/* Central Escrow Vault */}
                <polygon points="200,60 320,130 320,270 200,340 80,270 80,130" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#f59e0b" strokeWidth="4" />
                <polygon points="200,80 300,140 300,260 200,320 100,260 100,140" fill="#f59e0b" fillOpacity="0.1" />

                {/* Vault Keyhole / Cryptographic Core */}
                <circle cx="200" cy="180" r="28" fill="#0ea5e9" className="text-cyan-500 animate-pulse" />
                <polygon points="188,195 212,195 220,250 180,250" fill="#0ea5e9" className="text-cyan-500" />
                <circle cx="200" cy="180" r="10" fill="currentColor" className="text-white dark:text-[#0f1a2e]" />

                {/* Orbiting Verification Badges */}
                <g transform="translate(200, 60)">
                  <circle cx="0" cy="0" r="20" fill="#f59e0b" className="text-amber-500" />
                  <path d="M-6 0L-2 4L6 -4" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </g>
                <g transform="translate(320, 270)">
                  <circle cx="0" cy="0" r="20" fill="#0ea5e9" className="text-cyan-500" />
                  <path d="M-6 0L-2 4L6 -4" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </g>
                <g transform="translate(80, 270)">
                  <circle cx="0" cy="0" r="20" fill="#f59e0b" className="text-amber-500" />
                  <path d="M-6 0L-2 4L6 -4" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </g>

                {/* Dynamic Data Rays */}
                <line x1="200" y1="200" x2="60" y2="60" stroke="#0ea5e9" strokeWidth="3" strokeDasharray="6 6" className="animate-pulse" />
                <line x1="200" y1="200" x2="340" y2="60" stroke="#f59e0b" strokeWidth="3" strokeDasharray="6 6" className="animate-pulse" />
              </svg>
              <div className="mt-6 text-center">
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/18 bg-amber-300/10 px-3 py-1 text-xs font-bold text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-400 shadow-sm">
                  <CheckCircle2 className="size-4 text-amber-500" /> Programmatic Vault Active
                </span>
              </div>
            </div>

            {/* Right 2 Pillars */}
            <div className="space-y-8">
              {securityPillars.slice(2, 4).map((pillar, index) => {
                const Icon = pillar.icon;
                return (
                  <motion.div 
                    key={pillar.title} 
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="app-deep-card rounded-[2rem] p-6 border border-slate-200/70 dark:border-white/10 shadow-xl space-y-4"
                  >
                    <div className={`flex size-12 items-center justify-center rounded-2xl border shadow-sm ${pillar.tone}`}>
                      <Icon className="size-6" />
                    </div>
                    <h3 className="font-heading text-xl font-bold text-slate-950 dark:text-white">{pillar.title}</h3>
                    <p className="text-xs leading-6 text-slate-500 dark:text-slate-400 font-normal">{pillar.body}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
