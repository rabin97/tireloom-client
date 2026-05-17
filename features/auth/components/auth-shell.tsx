"use client";

import type { ReactNode } from "react";
import { Sparkles, ShieldCheck, KeyRound, UserPlus } from "lucide-react";
import { motion } from "framer-motion";
import { AuthVisualCanvas } from "@/features/auth/components/auth-visual-canvas";
import { Navbar } from "@/components/landing/navbar";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: AuthShellProps) {
  const type = eyebrow.toLowerCase().includes("recovery") 
    ? "forgot" 
    : eyebrow.toLowerCase().includes("create") 
    ? "register" 
    : "login";

  return (
    <main className="min-h-screen w-full flex items-center justify-center relative overflow-x-hidden px-4 py-6 sm:py-8 bg-slate-50 dark:bg-[#0a1220]">
      {/* Mesmerizing Ambient Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.15, 0.2, 0.15],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-20 left-1/3 w-[400px] h-[400px] rounded-full bg-cyan-400/20 dark:bg-cyan-500/15 blur-[100px]"
        />
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.12, 0.18, 0.12],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute top-1/3 -right-20 w-[400px] h-[400px] rounded-full bg-amber-400/20 dark:bg-amber-500/15 blur-[100px]"
        />
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] bg-[radial-gradient(#0a66c2_1px,transparent_1px)] [background-size:20px_20px]" />
      </div>

      {/* Landing Page Navbar */}
      <Navbar />

      {/* Spectacular Asymmetric Split Glass Architecture Grid */}
      <div className="w-full max-w-[1180px] mx-auto grid lg:grid-cols-[1.1fr_0.9fr] gap-6 lg:gap-8 items-center my-auto pt-24 sm:pt-20 pb-8">
        {/* Left Side: Immersive Minimal Orbital Gravity Canvas */}
        <motion.section 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="h-full w-full flex flex-col justify-center"
        >
          <AuthVisualCanvas />
        </motion.section>

        {/* Right Side: Ultra-Clean Minimalist Master Form Panel */}
        <motion.section 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full max-w-[34rem] mx-auto lg:mx-0"
        >
          <div className="app-panel relative isolate overflow-hidden rounded-[2.2rem] border border-slate-200/80 bg-white/90 p-6 sm:p-8 shadow-2xl backdrop-blur-2xl dark:border-white/[0.12] dark:bg-[#0f1a2e]/90">
            <div className="absolute -right-16 top-0 size-40 rounded-full bg-cyan-300/20 blur-3xl pointer-events-none" />
            <div className="absolute -left-12 bottom-0 size-36 rounded-full bg-amber-300/16 blur-3xl pointer-events-none" />
            <div className="grid-surface absolute inset-0 opacity-[0.03] pointer-events-none [mask-image:linear-gradient(180deg,rgba(255,255,255,0.92),transparent_90%)]" />
            
            <div className="relative z-10 space-y-4">
              {/* Minimal Creative Animation Badge */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <motion.div 
                    animate={{ y: [0, -2, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0a66c2] to-cyan-600 text-white shadow-md shadow-cyan-500/20"
                  >
                    {type === "login" && <ShieldCheck className="size-5 animate-pulse" />}
                    {type === "register" && <UserPlus className="size-5 animate-pulse" />}
                    {type === "forgot" && <KeyRound className="size-5 animate-pulse" />}
                  </motion.div>
                  <div>
                    <p className="font-heading text-base font-extrabold tracking-tight text-slate-950 dark:text-white">Tierloom OS</p>
                    <p className="text-[0.6rem] font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">Enterprise</p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/25 bg-cyan-300/15 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-cyan-800 dark:border-cyan-300/20 dark:bg-cyan-300/15 dark:text-cyan-300 shadow-sm backdrop-blur-md">
                  <Sparkles className="size-3 text-cyan-500" />
                  <span>{eyebrow}</span>
                </div>
              </div>

              {/* Master Header Content */}
              <div className="space-y-1.5">
                <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                  {title}
                </h1>
                <p className="text-xs leading-5 text-slate-600 dark:text-slate-300 font-medium max-w-lg">
                  {description}
                </p>
              </div>

              {/* Master Form Container */}
              <div className="pt-1">
                {children}
              </div>
            </div>
          </div>
        </motion.section>
      </div>
    </main>
  );
}
