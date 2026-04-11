"use client";

import { Building2, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const EXPERIENCES = [
  {
    title: "Official Brand Ambassador",
    organization: "Notion",
    logoColor: "bg-slate-900 text-white",
    dateRange: "Jan 2024 - Present",
    location: "Global",
    description: "Creating monthly educational workflows for productivity enthusiasts, participating in beta testing for new collaborative features.",
    verifiedData: true
  },
  {
    title: "Technical Content Creator",
    organization: "Self-Employed",
    logoColor: "bg-cyan-600 text-white",
    dateRange: "2021 - Present",
    location: "Remote",
    description: "Providing strategy and content execution for B2B SaaS companies focusing on authentic video formats.",
    verifiedData: false
  },
  {
    title: "Senior Marketing Manager",
    organization: "Stripe",
    logoColor: "bg-indigo-500 text-white",
    dateRange: "2018 - 2021",
    location: "San Francisco, CA",
    description: "Led product marketing for developer tools suite before moving to full-time creator.",
    verifiedData: false
  }
];

export function CareerArc() {
  return (
    <section>
      <div className="mb-6 px-1">
        <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
          Career Arc
        </h2>
        <p className="text-sm text-slate-500 mt-1">Professional timeline and long-term brand relationships.</p>
      </div>

      <div className="app-panel rounded-[2rem] p-6 sm:p-8 border border-slate-200/60 dark:border-slate-800">
        <div className="space-y-8 relative before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 dark:before:via-slate-800 before:to-transparent">
          
          {EXPERIENCES.map((exp, idx) => (
            <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
              {/* Icon / Node */}
              <div className="flex items-center justify-center w-12 h-12 rounded-2xl border-4 border-white dark:border-slate-950 bg-slate-100 text-slate-500 shadow-sm shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-transform group-hover:scale-110">
                 <div className={`w-full h-full rounded-xl flex items-center justify-center ${exp.logoColor}`}>
                   <Building2 className="h-5 w-5" />
                 </div>
              </div>
              
              {/* Card */}
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-5 rounded-2xl border border-slate-100 bg-white/50 dark:bg-slate-900/50 dark:border-slate-800/60 shadow-sm transition-all group-hover:shadow-md group-hover:border-slate-200 dark:group-hover:border-slate-700">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-2">
                  <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                    {exp.title}
                  </h3>
                  {exp.verifiedData && (
                    <Badge variant="outline" className="w-fit text-[10px] bg-slate-900 text-white rounded font-bold border-none">
                      <CheckCircle2 className="h-3 w-3 mr-1" /> Deal Verified
                    </Badge>
                  )}
                </div>
                
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {exp.organization}
                </h4>
                
                <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mb-4">
                  <span>{exp.dateRange}</span>
                  <span>•</span>
                  <span>{exp.location}</span>
                </div>
                
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {exp.description}
                </p>
              </div>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}
