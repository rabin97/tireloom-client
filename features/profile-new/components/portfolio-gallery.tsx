"use client";

import { PlayCircle, Image as ImageIcon, ExternalLink, Heart, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const PORTFOLIO_ITEMS = [
  {
    type: "video",
    thumbnail: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=600&auto=format&fit=crop",
    title: "How I built a multi-agent system",
    platform: "YouTube",
    date: "Oct 2025",
    brand: null,
    metrics: { likes: "12k", comments: "1.4k" }
  },
  {
    type: "carousel",
    thumbnail: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=600&auto=format&fit=crop",
    title: "The Ultimate Guide to B2B Positioning",
    platform: "LinkedIn",
    date: "Sep 2025",
    brand: "Acme Corp",
    metrics: { likes: "4.2k", comments: "320" }
  },
  {
    type: "video",
    thumbnail: "https://images.unsplash.com/photo-1593642532744-d377ab507dc8?q=80&w=600&auto=format&fit=crop",
    title: "Review: The new M5 MacBook Pro",
    platform: "YouTube",
    date: "Aug 2025",
    brand: null,
    metrics: { likes: "34k", comments: "2.1k" }
  },
  {
    type: "post",
    thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&auto=format&fit=crop",
    title: "Why your landing page is leaking money",
    platform: "X / Twitter",
    date: "Jul 2025",
    brand: "ConvertKit",
    metrics: { likes: "1.1k", comments: "45" }
  }
];

export function PortfolioGallery() {
  return (
    <section>
      <div className="flex items-center justify-between mb-6 px-1">
        <div>
          <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
            Portfolio
          </h2>
          <p className="text-sm text-slate-500 mt-1">A curated gallery of recent high-impact content.</p>
        </div>
        <button className="text-sm font-medium text-cyan-600 hover:text-cyan-700">
          View all 48 pieces
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {PORTFOLIO_ITEMS.map((item, idx) => (
          <div key={idx} className="group relative rounded-[1.5rem] border border-slate-200/50 bg-white dark:bg-slate-900 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="aspect-video w-full relative bg-slate-100 overflow-hidden">
               <img 
                 src={item.thumbnail} 
                 alt={item.title} 
                 className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" 
               />
               
               {/* Overlay Icon */}
               <div className="absolute top-3 right-3 text-white">
                 {item.type === 'video' && <PlayCircle className="h-6 w-6 drop-shadow-md" />}
                 {item.type === 'carousel' && <ImageIcon className="h-6 w-6 drop-shadow-md" />}
                 {item.type === 'post' && <ExternalLink className="h-5 w-5 drop-shadow-md" />}
               </div>
               
               {/* Brand Badge */}
               {item.brand && (
                 <div className="absolute bottom-3 left-3">
                   <Badge className="bg-slate-900/80 backdrop-blur text-white border-none text-[10px] uppercase font-bold tracking-wider">
                     Sponsored: {item.brand}
                   </Badge>
                 </div>
               )}
            </div>

            <div className="p-4">
              <h3 className="font-bold text-slate-900 dark:text-white line-clamp-1 text-base">
                {item.title}
              </h3>
              
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs bg-slate-50 border-slate-200">
                    {item.platform}
                  </Badge>
                  <span className="text-xs text-slate-400 font-medium">{item.date}</span>
                </div>
                
                <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
                  <div className="flex items-center gap-1">
                    <Heart className="h-3.5 w-3.5" /> {item.metrics.likes}
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageCircle className="h-3.5 w-3.5" /> {item.metrics.comments}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
