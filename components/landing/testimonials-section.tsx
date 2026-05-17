"use client";

import { motion } from "framer-motion";
import { Star, BadgeCheck, Quote } from "lucide-react";

const testimonials = [
  {
    quote: "Tierloom completely transformed our agency workflow. We previously managed 80+ creator contracts across scattered spreadsheets and disconnected payment rails. The programmatic escrow and automated TDS compliance saved us hundreds of operational hours in Q1 alone.",
    author: "Anika Rao",
    role: "Head of Talent Operations, Lumina Creator Network",
    metric: "40% Ops Overhead Reduction",
    metricTone: "text-amber-600 dark:text-amber-400",
    initial: "AR",
    tone: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-400",
    size: "lg:col-span-2",
  },
  {
    quote: "The deterministic brief matching is the real game-changer. Instead of sifting through inflated follower counts, we match directly against verified audience demographics and historical campaign completion rates.",
    author: "Rohan Sharma",
    role: "Growth Lead, Apex Consumer Brands",
    metric: "3.2x Campaign ROI",
    metricTone: "text-cyan-600 dark:text-cyan-400",
    initial: "RS",
    tone: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-400",
    size: "lg:col-span-1",
  },
  {
    quote: "As an enterprise brand, our legal team required strict KYC verification and secure data privacy before onboarding creators. Tierloom's identity layer checked every single PAN and Aadhaar compliance box instantly.",
    author: "Priya Nair",
    role: "VP of Brand Strategy, Horizon Media India",
    metric: "100% KYC Compliance",
    metricTone: "text-cyan-600 dark:text-cyan-400",
    initial: "PN",
    tone: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-400",
    size: "lg:col-span-1",
  },
  {
    quote: "Automated milestone disbursal protects both sides. Our creators know their capital is secured in escrow before shooting, and our brand managers only release funds upon cryptographic sign-off of final high-res video assets.",
    author: "Vikram Malhotra",
    role: "Managing Partner, Velocity Talent Group",
    metric: "Zero Payment Disputes",
    metricTone: "text-amber-600 dark:text-amber-400",
    initial: "VM",
    tone: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-400",
    size: "lg:col-span-2",
  },
];

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-20 lg:py-28 relative">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/18 bg-amber-300/10 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.22em] text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-400 shadow-sm">
            <Star className="size-3.5 text-amber-500 fill-current" />
            Proven Impact
          </div>
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl lg:text-5xl">
            Trusted by top-tier operators & creator networks.
          </h2>
          <p className="text-base leading-7 text-slate-600 dark:text-slate-300 font-medium max-w-2xl mx-auto">
            See how enterprise growth leads, agency operators, and talent managers use Tierloom to bring absolute clarity, trust, and velocity to their campaign operations.
          </p>
        </div>

        {/* Breathtaking Masonry Grid */}
        <div className="mt-16 grid gap-8 lg:grid-cols-3 items-stretch">
          {testimonials.map((test, index) => (
            <motion.article
              key={test.author}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
              viewport={{ once: true }}
              className={`app-deep-card flex flex-col justify-between rounded-[2.3rem] border border-slate-200/70 p-8 shadow-xl dark:border-white/10 transition-all hover:shadow-2xl hover:translate-y-[-2px] ${test.size}`}
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/[0.08]">
                  <div className="flex items-center gap-1.5 text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 shadow-sm">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="size-3.5 fill-current" />
                    ))}
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border shadow-sm ${test.tone}`}>
                    {test.metric}
                  </span>
                </div>

                <div className="relative">
                  <Quote className="absolute -top-3 -left-3 size-8 text-slate-200/60 dark:text-white/[0.04] -z-10 pointer-events-none" />
                  <p className="text-sm leading-7 text-slate-800 dark:text-slate-200 font-medium">
                    “{test.quote}”
                  </p>
                </div>
              </div>

              <div className="mt-8 flex items-center gap-4 border-t border-slate-100 pt-5 dark:border-white/[0.08]">
                <div className={`flex size-12 shrink-0 items-center justify-center rounded-2xl border font-bold shadow-md ${test.tone}`}>
                  {test.initial}
                </div>
                <div>
                  <h4 className="font-heading text-base font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
                    {test.author} <BadgeCheck className="size-4 text-cyan-500" />
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{test.role}</p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
