"use client";

import { motion } from "framer-motion";
import { Building2, Users, FileText, Landmark, Code } from "lucide-react";

const capabilities = [
  {
    title: "Multi-Seat Agency & Brand Pods",
    description: "Designed for complex organizational structures. Assign granular role-based permissions for campaign owners, talent managers, finance approvers, and legal counsel. Maintain complete operational visibility across hundreds of concurrent creator deals.",
    icon: Users,
    tone: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-400",
    reverse: false,
    svg: (
      <svg className="w-full h-64" viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Organization Tree Diagram */}
        <rect x="140" y="20" width="120" height="50" rx="12" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#0ea5e9" strokeWidth="2" />
        <text x="200" y="48" textAnchor="middle" fill="currentColor" className="text-slate-900 dark:text-white" fontSize="12" fontWeight="bold">Campaign Owner</text>

        <line x1="200" y1="70" x2="200" y2="100" stroke="#0ea5e9" strokeWidth="2" />
        <line x1="90" y1="100" x2="310" y2="100" stroke="#0ea5e9" strokeWidth="2" />

        <line x1="90" y1="100" x2="90" y2="130" stroke="#0ea5e9" strokeWidth="2" />
        <line x1="200" y1="100" x2="200" y2="130" stroke="#0ea5e9" strokeWidth="2" />
        <line x1="310" y1="100" x2="310" y2="130" stroke="#0ea5e9" strokeWidth="2" />

        {/* Child Node 1 */}
        <rect x="30" y="130" width="120" height="50" rx="12" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#f59e0b" strokeWidth="2" />
        <text x="90" y="158" textAnchor="middle" fill="currentColor" className="text-slate-900 dark:text-white" fontSize="12" fontWeight="bold">Talent Manager</text>

        {/* Child Node 2 */}
        <rect x="140" y="130" width="120" height="50" rx="12" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#f59e0b" strokeWidth="2" />
        <text x="200" y="158" textAnchor="middle" fill="currentColor" className="text-slate-900 dark:text-white" fontSize="12" fontWeight="bold">Finance Approver</text>

        {/* Child Node 3 */}
        <rect x="250" y="130" width="120" height="50" rx="12" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#0ea5e9" strokeWidth="2" />
        <text x="310" y="158" textAnchor="middle" fill="currentColor" className="text-slate-900 dark:text-white" fontSize="12" fontWeight="bold">Legal Counsel</text>

        <circle cx="200" cy="45" r="4" fill="#0ea5e9" className="animate-pulse" />
      </svg>
    ),
  },
  {
    title: "Automated TDS & GST Compliance Invoicing",
    description: "Eliminate month-end accounting chaos. Tierloom automatically verifies creator PAN and GST details during onboarding, calculates applicable TDS deductions on campaign payouts, and generates clean, compliant GST invoices for your finance team.",
    icon: FileText,
    tone: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-400",
    reverse: true,
    svg: (
      <svg className="w-full h-64" viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Compliance Document Flow */}
        <rect x="80" y="40" width="110" height="150" rx="12" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#f59e0b" strokeWidth="2" />
        <line x1="100" y1="70" x2="160" y2="70" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
        <line x1="100" y1="90" x2="170" y2="90" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
        <line x1="100" y1="110" x2="150" y2="110" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
        <circle cx="135" cy="150" r="18" fill="#f59e0b" fillOpacity="0.2" stroke="#f59e0b" strokeWidth="2" />
        <path d="M130 150L133 153L140 146" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

        {/* Connecting Data Pipeline */}
        <path d="M190 115H240" stroke="#0ea5e9" strokeWidth="3" strokeDasharray="6 6" className="animate-[dash_3s_linear_infinite]" />
        <path d="M230 110L240 115L230 120" fill="#0ea5e9" />

        {/* Clean Compliance Export */}
        <rect x="240" y="60" width="100" height="110" rx="12" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#0ea5e9" strokeWidth="2" />
        <text x="290" y="110" textAnchor="middle" fill="#0ea5e9" fontSize="16" fontWeight="bold">GST</text>
        <text x="290" y="130" textAnchor="middle" fill="currentColor" className="text-slate-500" fontSize="10">Verified</text>
      </svg>
    ),
  },
  {
    title: "Instant IMPS, NEFT & Bank Escrow Payouts",
    description: "Secure your campaign budget in a dedicated Indian Rupee (INR) escrow holding upon contract signing. Once campaign milestones are approved by the brand manager, payouts are instantly settled directly to the creator's verified Indian bank account via IMPS or NEFT.",
    icon: Landmark,
    tone: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-400",
    reverse: false,
    svg: (
      <svg className="w-full h-64" viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Indian Banking Network */}
        <circle cx="200" cy="120" r="80" fill="none" stroke="currentColor" className="text-slate-200 dark:text-white/[0.1]" strokeWidth="2" strokeDasharray="8 8" />
        <circle cx="200" cy="120" r="35" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#0ea5e9" strokeWidth="3" />
        <text x="200" y="126" textAnchor="middle" fill="#0ea5e9" fontSize="16" fontWeight="bold">INR</text>

        {/* Orbiting Payout Nodes */}
        <g transform="translate(120, 120)">
          <circle cx="0" cy="0" r="22" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#f59e0b" strokeWidth="2" />
          <text x="0" y="4" textAnchor="middle" fill="#f59e0b" fontSize="10" fontWeight="bold">IMPS</text>
        </g>
        <g transform="translate(280, 120)">
          <circle cx="0" cy="0" r="22" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#f59e0b" strokeWidth="2" />
          <text x="0" y="4" textAnchor="middle" fill="#f59e0b" fontSize="10" fontWeight="bold">NEFT</text>
        </g>
        <g transform="translate(200, 40)">
          <circle cx="0" cy="0" r="22" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#0ea5e9" strokeWidth="2" />
          <text x="0" y="4" textAnchor="middle" fill="#0ea5e9" fontSize="10" fontWeight="bold">BANK</text>
        </g>
        <g transform="translate(200, 200)">
          <circle cx="0" cy="0" r="22" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#0ea5e9" strokeWidth="2" />
          <text x="0" y="4" textAnchor="middle" fill="#0ea5e9" fontSize="10" fontWeight="bold">ESCROW</text>
        </g>
      </svg>
    ),
  },
  {
    title: "Future-Ready API & CRM Integrations",
    description: "Coming Soon: Connect Tierloom directly into your existing enterprise stack. We are actively developing comprehensive APIs to allow seamless synchronization of campaign briefs, creator profiles, and contract metadata with your internal CRM tools.",
    icon: Code,
    tone: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-400",
    reverse: true,
    svg: (
      <svg className="w-full h-64" viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* API Stack Integration */}
        <rect x="60" y="50" width="100" height="140" rx="16" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#f59e0b" strokeWidth="2" />
        <text x="110" y="125" textAnchor="middle" fill="#f59e0b" fontSize="18" fontWeight="bold">CRM</text>

        {/* API Gateway Mesh */}
        <path d="M160 100H240M160 120H240M160 140H240" stroke="#0ea5e9" strokeWidth="3" strokeDasharray="4 4" className="animate-pulse" />
        <circle cx="200" cy="120" r="16" fill="#0ea5e9" />
        <path d="M194 120L206 120M200 114L200 126" stroke="white" strokeWidth="2" strokeLinecap="round" />

        <rect x="240" y="50" width="100" height="140" rx="16" fill="currentColor" className="text-white dark:text-[#0f1a2e]" stroke="#0ea5e9" strokeWidth="2" />
        <text x="290" y="125" textAnchor="middle" fill="#0ea5e9" fontSize="18" fontWeight="bold">Tierloom</text>
      </svg>
    ),
  },
];

export function EnterpriseCapabilities() {
  return (
    <section id="enterprise" className="py-20 lg:py-28 relative">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/18 bg-cyan-300/10 px-3 py-1 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-50 shadow-sm">
            <Building2 className="size-3.5 text-cyan-500" />
            Enterprise Capabilities
          </div>
          <h2 className="font-heading mt-4 text-3xl font-semibold tracking-[-0.04em] text-slate-950 dark:text-white sm:text-4xl lg:text-5xl">
            Architected for complex B2B scale & governance.
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300 font-normal">
            Tierloom delivers the strict governance, automated compliance, & secure financial settlement required by modern consumer brands & agency networks in India.
          </p>
        </div>

        {/* Zig-Zag Enterprise Features Grid */}
        <div className="mt-20 space-y-20 lg:space-y-28">
          {capabilities.map((cap) => {
            const Icon = cap.icon;
            return (
              <motion.div 
                key={cap.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className={`grid gap-8 lg:gap-16 lg:grid-cols-2 items-center ${cap.reverse ? 'lg:grid-flow-col-dense' : ''}`}
              >
                <div className={`space-y-6 ${cap.reverse ? 'lg:col-start-2' : ''}`}>
                  <div className={`flex size-14 items-center justify-center rounded-2xl border shadow-sm ${cap.tone}`}>
                    <Icon className="size-7" />
                  </div>
                  <h3 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                    {cap.title}
                  </h3>
                  <p className="text-sm leading-7 text-slate-600 dark:text-slate-300 font-normal">
                    {cap.description}
                  </p>
                </div>

                <div className={`app-panel overflow-hidden rounded-[2.3rem] border border-slate-200/70 p-6 shadow-xl dark:border-white/10 flex items-center justify-center ${cap.reverse ? 'lg:col-start-1' : ''}`}>
                  {cap.svg}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
