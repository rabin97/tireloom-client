"use client";

import { motion } from "framer-motion";
import { Sparkles, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

export function AuthVisualCanvas() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 30, // -15 to 15
        y: (e.clientY / window.innerHeight - 0.5) * 30,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="relative w-full h-full min-h-[460px] flex flex-col justify-between overflow-hidden rounded-[2.2rem] app-panel border border-slate-200/80 dark:border-white/[0.12] p-8 shadow-2xl bg-gradient-to-br from-white/90 via-slate-50/70 to-cyan-50/40 dark:from-[#0f1a2e]/90 dark:via-[#0a1220]/70 dark:to-cyan-950/40 backdrop-blur-2xl isolate">
      {/* Ambient Animated Mesh Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <motion.div
          animate={{
            x: mousePos.x * 1.5,
            y: mousePos.y * 1.5,
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 5, repeat: Infinity, repeatType: "reverse" }}
          className="absolute -top-10 -left-10 w-72 h-72 rounded-full bg-cyan-400/20 dark:bg-cyan-500/15 blur-[80px]"
        />
        <motion.div
          animate={{
            x: -mousePos.x * 1.5,
            y: -mousePos.y * 1.5,
            scale: [1, 1.12, 1],
          }}
          transition={{ duration: 6, repeat: Infinity, repeatType: "reverse" }}
          className="absolute bottom-10 -right-10 w-72 h-72 rounded-full bg-amber-400/20 dark:bg-amber-500/15 blur-[80px]"
        />
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] bg-[radial-gradient(#0a66c2_1px,transparent_1px)] [background-size:20px_20px]" />
      </div>

      {/* Top Minimalist Header */}
      <div className="flex items-center justify-between z-10">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/30 bg-cyan-300/20 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-cyan-900 dark:border-cyan-300/20 dark:bg-cyan-300/15 dark:text-cyan-300 shadow-sm backdrop-blur-md">
          <Sparkles className="size-3 text-cyan-500 animate-pulse" />
          <span>Tierloom OS • Core</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/80 dark:bg-white/10 border border-slate-200/80 dark:border-white/10 text-[0.65rem] font-bold text-slate-700 dark:text-slate-300 shadow-sm backdrop-blur-md">
          <span className="size-1.5 rounded-full bg-emerald-500 animate-ping" />
          <span>Escrow Live</span>
        </div>
      </div>

      {/* Center Interactive Minimalist Gravity Animation Canvas */}
      <div className="relative my-auto py-12 flex items-center justify-center min-h-[280px] z-10">
        {/* Counter-Rotating Orbital Ring 1 */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute w-[240px] h-[240px] sm:w-[280px] sm:h-[280px] rounded-full border border-slate-300/40 dark:border-white/[0.08] border-dashed"
        />

        {/* Counter-Rotating Orbital Ring 2 */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute w-[160px] h-[160px] sm:w-[190px] sm:h-[190px] rounded-full border border-cyan-300/40 dark:border-cyan-500/[0.15]"
        />

        {/* Central Glowing Shield Core */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="relative z-20 flex size-24 items-center justify-center rounded-[1.8rem] bg-gradient-to-br from-[#0a66c2] to-cyan-600 text-white shadow-[0_16px_40px_rgba(10,102,194,0.3)] dark:shadow-[0_16px_40px_rgba(10,102,194,0.5)] border border-cyan-300/30 backdrop-blur-2xl"
        >
          <div className="absolute inset-0 rounded-[inherit] bg-white/10 opacity-0 hover:opacity-100 transition-opacity" />
          <ShieldCheck className="size-11 text-white filter drop-shadow animate-pulse" />
          <div className="absolute -bottom-2 px-2.5 py-0.5 rounded-full bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-[0.6rem] font-bold uppercase tracking-widest shadow-md">
            Secured
          </div>
        </motion.div>

        {/* Floating Minimal Gravity Node 1 (Amber) */}
        <motion.div
          animate={{
            y: [0, -12, 0],
            x: mousePos.x * 0.7,
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-2 left-6 z-20 flex items-center gap-2.5 rounded-xl border border-amber-300/30 bg-amber-400/10 dark:bg-amber-400/15 px-3 py-2 shadow-md backdrop-blur-xl"
        >
          <span className="size-2 rounded-full bg-amber-500 shadow-[0_0_8px_#f59e0b]" />
          <span className="font-heading text-xs font-bold text-slate-950 dark:text-white">IMPS / NEFT Escrow</span>
        </motion.div>

        {/* Floating Minimal Gravity Node 2 (Cyan) */}
        <motion.div
          animate={{
            y: [0, 12, 0],
            x: mousePos.x * -0.7,
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -bottom-2 right-6 z-20 flex items-center gap-2.5 rounded-xl border border-cyan-300/30 bg-cyan-400/10 dark:bg-cyan-400/15 px-3 py-2 shadow-md backdrop-blur-xl"
        >
          <span className="size-2 rounded-full bg-[#0a66c2] shadow-[0_0_8px_#0ea5e9]" />
          <span className="font-heading text-xs font-bold text-slate-950 dark:text-white">Verified Creators</span>
        </motion.div>

        {/* Orbiting Micro-Particles */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute w-[210px] h-[210px] pointer-events-none"
        >
          <span className="absolute top-0 left-1/2 size-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_#f59e0b]" />
          <span className="absolute bottom-0 right-1/2 size-2.5 rounded-full bg-cyan-500 shadow-[0_0_8px_#0ea5e9]" />
        </motion.div>
      </div>

      {/* Bottom Minimalist Status Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-white/10 text-[0.65rem] text-slate-500 dark:text-slate-400 font-bold tracking-wider uppercase">
        <span>🔒 Bank-Grade Encryption</span>
        <span>⚡ Deterministic Rails</span>
      </div>
    </div>
  );
}
