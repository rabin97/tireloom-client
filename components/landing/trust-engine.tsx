"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Cpu, Lock, Sparkles } from "lucide-react";

const enginePillars = [
  {
    id: "identity",
    title: "Cryptographic Identity Verification",
    description: "Every creator identity is cryptographically bound to verified social accounts, multi-platform audience demographics, historical completion rates, and licensed media kits. Eliminate impersonation and inflated metrics.",
    tone: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-400",
    svg: (
      <svg className="w-full h-48" viewBox="0 0 300 180" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="50" y="20" width="200" height="140" rx="20" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#0ea5e9" strokeWidth="2" />
        <circle cx="150" cy="90" r="45" fill="#0ea5e9" fillOpacity="0.1" stroke="#0ea5e9" strokeWidth="2" strokeDasharray="4 4" />
        <path d="M150 65C136.2 65 125 76.2 125 90C125 103.8 136.2 115 150 115C163.8 115 175 103.8 175 90C175 76.2 163.8 65 150 65ZM150 105C141.7 105 135 98.3 135 90C135 81.7 141.7 75 150 75C158.3 75 165 81.7 165 90C165 98.3 158.3 105 150 105Z" fill="#0ea5e9" />
        <circle cx="150" cy="90" r="12" fill="#0ea5e9" />
        <path d="M145 90L148 93L155 86" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="80" y1="135" x2="220" y2="135" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "matching",
    title: "Deterministic Brief Matching",
    description: "Our proprietary recommendation engine matches campaign briefs against deterministic creator criteria including exact audience overlap, geographic concentration, historical ROI, and brand alignment scores.",
    tone: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-400",
    svg: (
      <svg className="w-full h-48" viewBox="0 0 300 180" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="50" y="20" width="200" height="140" rx="20" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#f59e0b" strokeWidth="2" />
        {/* Intersecting Sets */}
        <circle cx="120" cy="90" r="40" fill="#f59e0b" fillOpacity="0.2" stroke="#f59e0b" strokeWidth="2" />
        <circle cx="180" cy="90" r="40" fill="#0ea5e9" fillOpacity="0.2" stroke="#0ea5e9" strokeWidth="2" />
        {/* Intersection Highlight */}
        <path d="M150 56C163.5 68 163.5 112 150 124C136.5 112 136.5 68 150 56Z" fill="#f59e0b" fillOpacity="0.5" />
        <circle cx="150" cy="90" r="6" fill="#f59e0b" className="animate-pulse" />
      </svg>
    ),
  },
  {
    id: "escrow",
    title: "Multi-party Milestone Escrow",
    description: "Funds are secured in a programmatic B2B escrow pool upon contract signing. Disbursals are automatically released upon cryptographic sign-off of discrete campaign milestones, protecting both brand capital and creator earnings.",
    tone: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-400",
    svg: (
      <svg className="w-full h-48" viewBox="0 0 300 180" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="50" y="20" width="200" height="140" rx="20" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#0ea5e9" strokeWidth="2" />
        {/* Isometric Escrow Lockbox */}
        <path d="M150 50L190 70L150 90L110 70L150 50Z" fill="#0ea5e9" fillOpacity="0.3" stroke="#0ea5e9" strokeWidth="2" />
        <path d="M110 70V110L150 130V90L110 70Z" fill="#0ea5e9" fillOpacity="0.6" stroke="#0ea5e9" strokeWidth="2" />
        <path d="M190 70V110L150 130V90L190 70Z" fill="#0ea5e9" fillOpacity="0.4" stroke="#0ea5e9" strokeWidth="2" />
        <circle cx="150" cy="90" r="10" fill="#f59e0b" stroke="white" strokeWidth="2" />
        <path d="M147 90L149 92L153 88" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "reputation",
    title: "Compounding Reputation Graph",
    description: "Every completed deal, verified deliverable, and timely payout feeds back into an immutable reputation graph. Trust compounds systematically, increasing search ranking and lowering transaction friction for future deals.",
    tone: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-400",
    svg: (
      <svg className="w-full h-48" viewBox="0 0 300 180" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="50" y="20" width="200" height="140" rx="20" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#f59e0b" strokeWidth="2" />
        {/* Ascending Graph with Nodes */}
        <path d="M80 130L120 100L160 110L220 60" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="80" cy="130" r="6" fill="#0ea5e9" />
        <circle cx="120" cy="100" r="6" fill="#f59e0b" />
        <circle cx="160" cy="110" r="6" fill="#0ea5e9" />
        <circle cx="220" cy="60" r="8" fill="#f59e0b" className="animate-pulse" />
        {/* Shaded Area */}
        <path d="M80 130L120 100L160 110L220 60V140H80V130Z" fill="#f59e0b" fillOpacity="0.1" />
      </svg>
    ),
  },
];

export function TrustEngineSection() {
  return (
    <section id="trust-engine" className="py-20 lg:py-28 relative">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] items-start">
          {/* Left Column: Sticky Architectural Summary */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="lg:sticky lg:top-24 space-y-6"
          >
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/18 bg-amber-300/10 px-3 py-1 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-400 shadow-sm">
              <Cpu className="size-3.5 text-amber-500" />
              The Trust Engine
            </div>

            <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white sm:text-4xl lg:text-5xl lg:leading-[1.1]">
              Engineered for absolute verification & zero transaction risk.
            </h2>

            <p className="text-base leading-7 text-slate-600 dark:text-slate-300 font-normal">
              Tierloom replaces fragmented communication and manual spreadsheets with an automated, cryptographic protocol. Explore the four core pillars that secure every campaign.
            </p>

            <div className="p-6 rounded-[1.7rem] app-panel border border-slate-200/70 dark:border-white/10 shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 border border-amber-500/20">
                  <Lock className="size-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-950 dark:text-white">Programmatic Escrow</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Capital is guaranteed before work begins.</p>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-white/[0.08]">
                <div className="flex size-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-400 border border-cyan-500/20">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-950 dark:text-white">Deterministic Proof</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Deliverables are verified on-chain and off-chain.</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Scrolling Deep Explanation Cards with Abstract SVG Art */}
          <div className="space-y-8">
            {enginePillars.map((pillar, index) => (
              <motion.article
                key={pillar.id}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="app-deep-card overflow-hidden rounded-[2.3rem] border border-slate-200/70 p-8 shadow-xl dark:border-white/10 transition-all hover:shadow-2xl"
              >
                <div className="grid gap-8 sm:grid-cols-[1fr_auto] items-center">
                  <div className="space-y-4">
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider shadow-sm ${pillar.tone}`}>
                      <Sparkles className="size-3.5" /> Pillar 0{index + 1}
                    </span>
                    <h3 className="font-heading text-2xl font-bold text-slate-950 dark:text-white">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-7 text-slate-600 dark:text-slate-300 font-normal">
                      {pillar.description}
                    </p>
                  </div>

                  <div className="w-full sm:w-64 flex items-center justify-center bg-slate-50/50 dark:bg-white/[0.02] rounded-2xl p-4 border border-slate-100 dark:border-white/[0.06]">
                    {pillar.svg}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
