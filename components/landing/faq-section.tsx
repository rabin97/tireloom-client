"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, ChevronDown, Sparkles } from "lucide-react";

const faqs = [
  {
    id: "built-for",
    question: "Who is Tierloom built for?",
    answer: "Tierloom fits enterprise brand managers, talent agencies, creator networks, and operations leads who manage complex creator campaigns. It is designed for teams that require cryptographic identity verification, programmatic milestone escrow, multi-seat team governance, and automated 1099 compliance in a single operating layer.",
    tone: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-400",
  },
  {
    id: "escrow-work",
    question: "How does the programmatic B2B escrow pool work?",
    answer: "Upon signing a campaign contract, the agreed-upon brand capital is deposited into a secure B2B escrow pool. Disbursals are automatically released to the creator's connected bank account only when discrete campaign milestones (such as draft submission or final video publication) are cryptographically approved by the assigned brand approver.",
    tone: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-400",
  },
  {
    id: "compliance",
    question: "Does Tierloom handle end-of-year 1099 tax compliance?",
    answer: "Yes. Tierloom automatically collects verified W-9 or W-8BEN tax documents during creator onboarding, tracks cumulative calendar year payouts across all brand workspaces, and exports clean, formatted 1099 compliance reports for your finance department.",
    tone: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-400",
  },
  {
    id: "multi-seat",
    question: "Can the platform support complex multi-seat agency hierarchies?",
    answer: "Absolutely. Tierloom's enterprise architecture models granular, role-based access control (RBAC). You can assign distinct permissions for Campaign Owners, Talent Managers, Finance Approvers, and Legal Counsel, ensuring complete operational visibility without compromising security.",
    tone: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-400",
  },
  {
    id: "integrations",
    question: "Can we integrate Tierloom into our existing CRM & ERP stack?",
    answer: "Yes. We provide comprehensive REST and GraphQL APIs that enable seamless bidirectional synchronization of campaign briefs, creator profiles, contract metadata, and financial disbursals with Salesforce, HubSpot, NetSuite, and custom internal data warehouses.",
    tone: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-400",
  },
];

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>("built-for");

  const toggleFaq = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section id="faq" className="py-20 lg:py-28 relative">
      <div className="mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/18 bg-cyan-300/10 px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.22em] text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-400 shadow-sm">
            <MessageSquare className="size-3.5 text-cyan-500" />
            Common Questions
          </div>
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl lg:text-5xl">
            Everything you need to know about Tierloom.
          </h2>
          <p className="text-base leading-7 text-slate-600 dark:text-slate-300 font-medium max-w-2xl mx-auto">
            Clear, transparent answers about our enterprise architecture, multi-seat governance, programmatic escrow, & automated compliance.
          </p>
        </div>

        {/* Interactive Accordion Container */}
        <div className="mt-16 space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openId === faq.id;
            return (
              <motion.div
                key={faq.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                viewport={{ once: true }}
                className={`app-deep-card overflow-hidden rounded-[2rem] border transition-all shadow-lg hover:shadow-xl ${
                  isOpen ? "border-cyan-400 dark:border-cyan-400/80 ring-1 ring-cyan-400/20" : "border-slate-200/70 dark:border-white/10"
                }`}
              >
                <button
                  onClick={() => toggleFaq(faq.id)}
                  className="w-full flex items-center justify-between gap-4 p-6 sm:p-8 text-left cursor-pointer focus:outline-none group"
                >
                  <span className="font-heading text-lg font-bold text-slate-950 dark:text-white group-hover:text-[#0a66c2] dark:group-hover:text-cyan-400 transition-colors flex items-center gap-3">
                    <Sparkles className="size-4 text-cyan-500 shrink-0 hidden sm:inline-block" />
                    {faq.question}
                  </span>
                  <div className={`flex size-10 shrink-0 items-center justify-center rounded-2xl border shadow-sm transition-transform duration-300 ${faq.tone} ${isOpen ? "rotate-180 bg-cyan-400 text-slate-950 dark:bg-cyan-400 dark:text-slate-950 border-cyan-400" : ""}`}>
                    <ChevronDown className="size-5" />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="px-6 pb-8 sm:px-8 pt-0"
                    >
                      <div className="border-t border-slate-100 pt-6 dark:border-white/[0.08]">
                        <p className="text-sm leading-7 text-slate-600 dark:text-slate-300 font-medium">
                          {faq.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
