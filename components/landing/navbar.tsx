"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import { motion } from "framer-motion";

const navigation = [
  { label: "Trust Engine", href: "#trust-engine" },
  { label: "Enterprise Capabilities", href: "#enterprise" },
  { label: "Security & Escrow", href: "#security" },
  { label: "Proven Impact", href: "#testimonials" },
  { label: "FAQ", href: "#faq" },
];

export function Navbar() {
  return (
    <div className="fixed top-4 left-0 right-0 z-50 px-4 sm:px-6 pointer-events-none">
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto flex h-16 max-w-[1180px] items-center justify-between rounded-full border border-slate-200/80 bg-white/80 px-6 backdrop-blur-2xl dark:border-white/[0.15] dark:bg-[#0a1220]/80 shadow-[0_20px_60px_rgba(15,23,42,0.1)] dark:shadow-[0_30px_80px_rgba(2,6,23,0.35)] pointer-events-auto"
      >
        <Link href="/" className="flex shrink-0 items-center gap-3 md:mr-4 group">
          <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0a66c2] to-[#004182] text-base font-bold text-white shadow-md transition-transform group-hover:scale-105">
            T
          </div>
          <span className="font-heading hidden text-lg font-bold tracking-tight text-slate-950 dark:text-white sm:block">
            Tierloom
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-2 text-xs font-bold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ModeToggle />
          <Button
            asChild
            variant="ghost"
            className="hidden h-9 rounded-full px-5 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white sm:inline-flex"
          >
            <Link href="/login">Sign in</Link>
          </Button>
          <Button
            asChild
            className="h-9 rounded-full bg-gradient-to-r from-[#0a66c2] to-cyan-600 px-6 text-xs font-bold text-white shadow-md hover:from-[#004182] hover:to-cyan-700 dark:from-[#0a66c2] dark:to-cyan-500 transition-all hover:shadow-lg hover:scale-[1.02]"
          >
            <Link href="/register">Get started</Link>
          </Button>
        </div>
      </motion.header>
    </div>
  );
}
