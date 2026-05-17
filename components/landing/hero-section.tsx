"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative pt-24 pb-20 sm:pt-32 lg:pt-40 lg:pb-32 overflow-hidden">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          {/* Left Column: Clean, High-Impact Minimalism */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-start space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-cyan-800 dark:border-cyan-300/20 dark:bg-cyan-300/15 dark:text-cyan-300 shadow-sm backdrop-blur-md">
              <Sparkles className="size-4 text-cyan-500 animate-pulse" />
              <span>Creator Commerce Infrastructure</span>
            </div>

            <h1 className="font-heading text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-6xl lg:text-7xl lg:leading-[1.08]">
              The trust protocol for <span className="bg-gradient-to-r from-[#0a66c2] via-cyan-600 to-amber-500 bg-clip-text text-transparent">creator commerce.</span>
            </h1>

            <p className="max-w-xl text-base leading-8 text-slate-600 dark:text-slate-300 font-medium">
              Tierloom provides a clean, professional operating layer that unifies creator identity verification, secure B2B contracting, and automated milestone escrow into a single seamless workflow.
            </p>

            {/* Simple, Elegant Button Group */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto pt-4">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-full bg-gradient-to-r from-[#0a66c2] to-cyan-600 px-8 text-sm font-bold text-white shadow-lg hover:from-[#004182] hover:to-cyan-700 dark:from-[#0a66c2] dark:to-cyan-500 transition-all hover:shadow-xl hover:scale-[1.02]"
              >
                <Link href="/register">
                  Get started
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-slate-200 bg-white/80 px-8 text-sm font-bold text-slate-700 shadow-md backdrop-blur-md hover:bg-slate-50 dark:border-white/[0.15] dark:bg-[#0f1a2e]/80 dark:text-white dark:hover:bg-white/10 transition-all hover:shadow-lg"
              >
                <a href="#trust-engine">Explore infrastructure</a>
              </Button>
            </div>
          </motion.div>

          {/* Right Column: Breathtaking Abstract Conceptual SVG Illustration */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative lg:ml-4"
          >
            <div className="app-panel relative mx-auto w-full max-w-lg overflow-hidden rounded-[2.8rem] p-8 shadow-2xl border border-slate-200/70 dark:border-white/10 flex flex-col items-center justify-center min-h-[460px]">
              {/* Background ambient glow circles inside illustration panel */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none dark:bg-cyan-500/15" />
              <div className="absolute top-1/3 left-1/3 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl pointer-events-none dark:bg-amber-500/15" />

              {/* Custom SVG Conceptual Architecture Diagram */}
              <svg className="w-full h-auto max-h-[380px] overflow-visible filter drop-shadow-2xl" viewBox="0 0 500 500" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Outer Orbital Ring 1 */}
                <circle cx="250" cy="250" r="210" stroke="currentColor" strokeWidth="1.5" className="text-slate-200 dark:text-white/[0.08] stroke-dasharray-[8_8]" />
                <circle cx="250" cy="250" r="210" stroke="#0ea5e9" strokeWidth="3" strokeDasharray="120 800" className="animate-[spin_20s_linear_infinite] origin-center text-cyan-500" />

                {/* Outer Orbital Ring 2 */}
                <circle cx="250" cy="250" r="150" stroke="currentColor" strokeWidth="1.5" className="text-slate-200 dark:text-white/[0.12]" />
                <circle cx="250" cy="250" r="150" stroke="#f59e0b" strokeWidth="3" strokeDasharray="90 600" className="animate-[spin_15s_linear_infinite_reverse] origin-center text-amber-500" />

                {/* Interconnecting Geometric Lines */}
                <line x1="250" y1="100" x2="250" y2="400" stroke="currentColor" strokeWidth="1.5" className="text-slate-200 dark:text-white/[0.1]" />
                <line x1="100" y1="250" x2="400" y2="250" stroke="currentColor" strokeWidth="1.5" className="text-slate-200 dark:text-white/[0.1]" />
                <line x1="144" y1="144" x2="356" y2="356" stroke="currentColor" strokeWidth="1.5" className="text-slate-200 dark:text-white/[0.1]" />
                <line x1="356" y1="144" x2="144" y2="356" stroke="currentColor" strokeWidth="1.5" className="text-slate-200 dark:text-white/[0.1]" />

                {/* Central Core Lockbox / Shield */}
                <g className="filter drop-shadow-xl">
                  <rect x="180" y="180" width="140" height="140" rx="32" fill="currentColor" stroke="currentColor" strokeWidth="2" className="text-white dark:text-[#0f1a2e] stroke-slate-200 dark:stroke-white/[0.15]" />
                  <rect x="195" y="195" width="110" height="110" rx="24" fill="currentColor" className="text-slate-50 dark:text-white/[0.04]" />
                  {/* Central Cryptographic Diamond */}
                  <path d="M250 215L285 250L250 285L215 250L250 215Z" fill="#0ea5e9" fillOpacity="0.2" stroke="#0ea5e9" strokeWidth="3" className="text-cyan-500" />
                  <circle cx="250" cy="250" r="12" fill="#f59e0b" className="text-amber-500 animate-pulse" />
                </g>

                {/* Floating Node 1 (Top Left - Creator Identity - Cyan) */}
                <g transform="translate(110, 110)" className="filter drop-shadow-lg transition-transform hover:scale-110 cursor-pointer">
                  <circle cx="34" cy="34" r="34" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#0ea5e9" strokeWidth="2" />
                  <circle cx="34" cy="34" r="26" fill="#0ea5e9" fillOpacity="0.1" />
                  <path d="M34 24C29.5817 24 26 27.5817 26 32C26 36.4183 29.5817 40 34 40C38.4183 40 42 36.4183 42 32C42 27.5817 38.4183 24 34 24ZM22 46C22 41.5817 27.3726 38 34 38C40.6274 38 46 41.5817 46 46" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" />
                </g>

                {/* Floating Node 2 (Top Right - Brand Brief - Amber) */}
                <g transform="translate(322, 110)" className="filter drop-shadow-lg transition-transform hover:scale-110 cursor-pointer">
                  <circle cx="34" cy="34" r="34" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#f59e0b" strokeWidth="2" />
                  <circle cx="34" cy="34" r="26" fill="#f59e0b" fillOpacity="0.1" />
                  <path d="M24 26H44M24 34H38M24 42H32" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
                </g>

                {/* Floating Node 3 (Bottom Left - Milestone Escrow - Cyan) */}
                <g transform="translate(110, 322)" className="filter drop-shadow-lg transition-transform hover:scale-110 cursor-pointer">
                  <circle cx="34" cy="34" r="34" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#0ea5e9" strokeWidth="2" />
                  <circle cx="34" cy="34" r="26" fill="#0ea5e9" fillOpacity="0.1" />
                  <rect x="22" y="24" width="24" height="20" rx="4" stroke="#0ea5e9" strokeWidth="2.5" fill="none" />
                  <circle cx="34" cy="34" r="3" fill="#0ea5e9" />
                </g>

                {/* Floating Node 4 (Bottom Right - Reputation Verification - Amber) */}
                <g transform="translate(322, 322)" className="filter drop-shadow-lg transition-transform hover:scale-110 cursor-pointer">
                  <circle cx="34" cy="34" r="34" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#f59e0b" strokeWidth="2" />
                  <circle cx="34" cy="34" r="26" fill="#f59e0b" fillOpacity="0.1" />
                  <path d="M34 20L38 28H46L40 34L42 42L34 38L26 42L28 34L22 28H30L34 20Z" fill="#f59e0b" />
                </g>

                {/* Pulsing Data Packets along lines */}
                <circle cx="250" cy="145" r="5" fill="#0ea5e9" className="animate-[ping_3s_ease-in-out_infinite]" />
                <circle cx="355" cy="250" r="5" fill="#f59e0b" className="animate-[ping_3s_ease-in-out_infinite_0.5s]" />
                <circle cx="250" cy="355" r="5" fill="#0ea5e9" className="animate-[ping_3s_ease-in-out_infinite_1s]" />
                <circle cx="145" cy="250" r="5" fill="#f59e0b" className="animate-[ping_3s_ease-in-out_infinite_1.5s]" />
              </svg>

              <div className="mt-8 text-center">
                <p className="font-heading text-base font-bold text-slate-950 dark:text-white">Cryptographic Trust Architecture</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Multi-party verification • Automated milestone disbursal</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
