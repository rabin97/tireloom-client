"use client";

import { Star, MessageSquareQuote, CheckCircle2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const REVIEWS = [
  {
    rating: 5,
    quote: "Elena completely transformed how we pitch our product. Her video not only drove 15k high-intent visitors in week one, but we still use fragments of her script for our ads.",
    giverName: "Michael Chen",
    giverRole: "CMO at Acme Corp",
    context: "Product Launch Video Campaign",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop",
    dimensions: {
      communication: 5,
      quality: 5,
      timeliness: 5
    }
  },
  {
    rating: 5,
    quote: "Probably the most professional creator I've ever worked with. Delivered early, took one round of feedback gracefully, and outperformed our internal benchmarks.",
    giverName: "Sarah Jenkins",
    giverRole: "Growth Lead at Converge",
    context: "SaaS Explainer Series",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop",
    dimensions: {}
  }
];

const SKILLS = [
  { name: "Video Editing", count: 24 },
  { name: "Brand Storytelling", count: 18 },
  { name: "Creative Strategy", count: 15 },
  { name: "Educational Content", count: 12 },
  { name: "UGC Scripting", count: 9 },
];

export function ReviewsEndorsements() {
  return (
    <section>
      <div className="mb-6 px-1">
        <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          Collaboration Trust
        </h2>
        <p className="text-sm text-slate-500 mt-1">Verified reviews and peer endorsements.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Reviews Column */}
        <div className="md:col-span-8 flex flex-col gap-4">
          {REVIEWS.map((review, idx) => (
            <div key={idx} className="app-panel rounded-[1.8rem] p-6 border border-slate-200/60 dark:border-slate-800">
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'fill-current' : 'text-slate-200 dark:text-slate-700'}`} />
                  ))}
                </div>
                {review.context && (
                  <Badge variant="outline" className="text-[10px] text-slate-500 bg-slate-50 uppercase tracking-wider font-bold">
                    {review.context}
                  </Badge>
                )}
              </div>
              
              <div className="relative">
                <MessageSquareQuote className="absolute -top-1 -left-2 h-8 w-8 text-slate-100 dark:text-slate-800 -z-10 transform scale-x-[-1]" />
                <p className="text-base text-slate-800 dark:text-slate-200 leading-relaxed font-medium mb-6 relative z-10">
                  "{review.quote}"
                </p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/60">
                <Avatar className="h-10 w-10 border border-slate-200">
                  <AvatarImage src={review.avatar} />
                  <AvatarFallback>MC</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1">
                    {review.giverName} <CheckCircle2 className="h-3.5 w-3.5 text-cyan-500" />
                  </p>
                  <p className="text-xs text-slate-500 font-medium">
                    {review.giverRole}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Skills & Endorsements Column */}
        <div className="md:col-span-4">
          <div className="app-deep-card rounded-[1.8rem] p-6 border border-slate-200/60 dark:border-slate-800 sticky top-28">
            <h3 className="font-heading text-lg font-bold text-slate-900 dark:text-white mb-5">
              Top Capabilities
            </h3>
            
            <div className="space-y-4">
              {SKILLS.map((skill, idx) => (
                <div key={idx} className="flex items-center justify-between group">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {skill.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2 mr-2 opacity-0 group-hover:opacity-100 transition-opacity">
                       <div className="h-5 w-5 rounded-full bg-slate-200 border border-white"></div>
                       <div className="h-5 w-5 rounded-full bg-slate-300 border border-white"></div>
                    </div>
                    <Badge variant="secondary" className="bg-cyan-50 text-cyan-700 border border-cyan-100 font-bold min-w-8 justify-center">
                      {skill.count}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
            
            <button className="w-full mt-6 py-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors border border-slate-200 rounded-xl bg-white hover:bg-slate-50">
              View all 14 skills
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
