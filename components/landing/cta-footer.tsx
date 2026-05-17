"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, ShieldCheck, Landmark } from "lucide-react";

const footerNavigation = [
  { label: "Trust Engine", href: "#trust-engine" },
  { label: "Enterprise Capabilities", href: "#enterprise" },
  { label: "Security & Escrow", href: "#security" },
  { label: "Proven Impact", href: "#testimonials" },
  { label: "FAQ", href: "#faq" },
];

export function CtaFooter() {
  return (
    <>
      {/* Clean, High-Contrast Gateway CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          viewport={{ once: true }}
          className="app-panel mx-auto max-w-[1280px] overflow-hidden rounded-[3.2rem] bg-white dark:bg-[#0f1a2e] p-8 sm:p-14 lg:p-20 shadow-[0_20px_80px_rgba(15,23,42,0.08)] dark:shadow-[0_40px_120px_rgba(2,6,23,0.4)] border border-slate-200/80 dark:border-white/[0.12] relative"
        >
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto space-y-8 relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-cyan-800 dark:border-cyan-300/20 dark:bg-cyan-300/15 dark:text-cyan-300 shadow-sm backdrop-blur-md">
              <Sparkles className="size-4 text-cyan-500 animate-pulse" />
              <span>Instant Infrastructure Onboarding</span>
            </div>

            <h2 className="font-heading text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-slate-950 dark:text-white lg:leading-[1.1]">
              Give creators & enterprise teams a cleaner, faster way to work together.
            </h2>

            <p className="text-base leading-8 text-slate-600 dark:text-slate-300 max-w-2xl font-medium">
              Start with verified profiles, run multi-seat campaigns in one place, & make every completed collaboration systematically compound trust across your network.
            </p>

            {/* Simple, High-Contrast Action Group */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto pt-2">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-full bg-gradient-to-r from-[#0a66c2] to-cyan-600 px-8 text-sm font-bold text-white shadow-lg hover:from-[#004182] hover:to-cyan-700 dark:from-[#0a66c2] dark:to-cyan-500 transition-all hover:shadow-xl hover:scale-[1.02]"
              >
                <Link href="/register">
                  Get started now
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-slate-200 bg-slate-50 px-8 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-100 dark:border-white/[0.15] dark:bg-white/5 dark:text-white dark:hover:bg-white/10 transition-all"
              >
                <Link href="/login">Sign in to workspace</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Clean, Honest Multi-Column Footer */}
      <footer className="border-t border-slate-200/80 dark:border-white/10 relative z-10 bg-transparent pt-16 pb-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid gap-12 lg:grid-cols-[1.5fr_2fr]">
            {/* Brand Column */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 group">
                <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0a66c2] to-[#004182] text-lg font-bold text-white shadow-lg transition-transform group-hover:scale-105">
                  T
                </div>
                <span className="font-heading text-xl font-bold tracking-tight text-slate-950 dark:text-white">
                  Tierloom
                </span>
              </div>

              <p className="text-xs leading-6 text-slate-500 dark:text-slate-400 font-medium max-w-sm">
                The trust protocol and enterprise commerce infrastructure for modern creator networks, talent agencies, and consumer brands in India.
              </p>

              {/* Honest Trust Signals */}
              <div className="flex items-center gap-3 pt-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm text-[0.7rem] font-bold text-slate-700 dark:text-slate-300">
                  <ShieldCheck className="size-4 text-cyan-500" /> Bank-Grade Security
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm text-[0.7rem] font-bold text-slate-700 dark:text-slate-300">
                  <Landmark className="size-4 text-amber-500" /> IMPS / NEFT Escrow
                </div>
              </div>
            </div>

            {/* Navigation Columns */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
              <div className="space-y-4">
                <h4 className="font-heading text-sm font-bold text-slate-950 dark:text-white">
                  Navigation
                </h4>
                <ul className="space-y-2.5">
                  {footerNavigation.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-xs font-medium text-slate-500 transition-colors hover:text-[#0a66c2] dark:text-slate-400 dark:hover:text-cyan-400"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4">
                <h4 className="font-heading text-sm font-bold text-slate-950 dark:text-white">
                  Workspace
                </h4>
                <ul className="space-y-2.5">
                  <li>
                    <Link href="/login" className="text-xs font-medium text-slate-500 transition-colors hover:text-[#0a66c2] dark:text-slate-400 dark:hover:text-cyan-400">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link href="/register" className="text-xs font-medium text-slate-500 transition-colors hover:text-[#0a66c2] dark:text-slate-400 dark:hover:text-cyan-400">
                      Create Account
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h4 className="font-heading text-sm font-bold text-slate-950 dark:text-white">
                  Legal
                </h4>
                <ul className="space-y-2.5">
                  <li>
                    <a href="#" className="text-xs font-medium text-slate-500 transition-colors hover:text-[#0a66c2] dark:text-slate-400 dark:hover:text-cyan-400">
                      Privacy Policy
                    </a>
                  </li>
                  <li>
                    <a href="#" className="text-xs font-medium text-slate-500 transition-colors hover:text-[#0a66c2] dark:text-slate-400 dark:hover:text-cyan-400">
                      Terms of Service
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-slate-100 pt-8 dark:border-white/[0.08] text-xs text-slate-500 dark:text-slate-400 font-medium">
            <div>
              <span>© {new Date().getFullYear()} Tierloom. All rights reserved.</span>
            </div>

            <div className="flex items-center gap-6">
              <a href="#" className="hover:underline">Privacy Policy</a>
              <a href="#" className="hover:underline">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
