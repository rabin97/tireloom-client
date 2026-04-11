"use client";

import { ArrowUpRight, CheckCircle2, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const PROOF_ITEMS = [
  {
    title: "Notion Q3 Campaign",
    client: "Notion",
    platform: "YouTube + X",
    summary: "Built a 3-part educational series showing advanced database architectures for agency owners, paired with a template download.",
    result: "42k Template Downloads",
    tags: ["Launch Storytelling", "High Conversion"],
    bgImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1200&auto=format&fit=crop",
    washColor: "from-amber-600/20",
    iconColor: "text-amber-500",
  },
  {
    title: "Framer Site Challenge",
    client: "Framer",
    platform: "YouTube",
    summary: "A 1-hour challenge video redesigning a complex SaaS marketing site from scratch, highlighting Framer's speed constraints.",
    result: "1.2M Organic Views",
    tags: ["UGC Performance", "Viral Narrative"],
    bgImage: "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?q=80&w=1200&auto=format&fit=crop",
    washColor: "from-cyan-600/20",
    iconColor: "text-cyan-500",
  }
];

export function FeaturedProofRack() {
  return (
    <section>
      <div className="flex items-center justify-between mb-6 px-1">
        <div>
          <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
            Proven Work Highlights
          </h2>
          <p className="text-sm text-slate-500 mt-1">Why past collaborations succeeded.</p>
        </div>
        <button className="text-sm font-medium text-cyan-600 hover:text-cyan-700 flex items-center gap-1">
          View all 12 <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {PROOF_ITEMS.map((item, idx) => (
          <div 
            key={idx} 
            className="group relative app-deep-card overflow-hidden rounded-[2rem] flex flex-col transition-transform hover:-translate-y-1 hover:shadow-lg duration-300 h-full border border-slate-200/60 dark:border-slate-800"
          >
            {/* Visual Header Thumbnail area */}
            <div className="h-32 w-full relative overflow-hidden bg-slate-900">
               <img 
                 src={item.bgImage} 
                 alt={item.title} 
                 className="absolute inset-0 h-full w-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" 
               />
               <div className={`absolute inset-0 bg-gradient-to-br ${item.washColor} to-transparent mix-blend-multiply`} />
               
               <div className="absolute top-4 left-4">
                 <Badge variant="secondary" className="bg-white/90 backdrop-blur text-slate-800 border-none font-medium shadow-sm">
                   {item.client}
                 </Badge>
               </div>
               
               <div className="absolute bottom-4 right-4">
                 <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white bg-slate-900/50 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
                   <TrendingUp className={`h-3.5 w-3.5 ${item.iconColor}`} /> {item.platform}
                 </div>
               </div>
            </div>

            {/* Content area */}
            <div className="p-6 flex flex-col flex-1">
              <h3 className="font-heading text-xl font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              
              <div className="mt-3 flex-1">
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.summary}
                </p>
              </div>
              
              {/* Result Callout */}
              <div className="mt-5 p-3 rounded-xl border border-emerald-100 bg-emerald-50/50 dark:bg-emerald-950/20 dark:border-emerald-900/30 flex items-start gap-3">
                <div className="mt-0.5">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs uppercase font-bold text-emerald-700 dark:text-emerald-500 tracking-wider mb-0.5">Verified Result</p>
                  <p className="text-[15px] font-semibold text-slate-900 dark:text-emerald-100">{item.result}</p>
                </div>
              </div>

              {/* Tags */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {item.tags.map(tag => (
                  <span key={tag} className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
