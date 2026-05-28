"use client";

import { useRef, useState, useEffect } from "react";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";

interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

export function TestimonialsCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (containerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, []);

  const scrollLeft = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: -containerRef.current.clientWidth, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: containerRef.current.clientWidth, behavior: "smooth" });
    }
  };

  return (
    <div className="relative">
      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
      <div 
        ref={containerRef}
        onScroll={checkScroll}
        className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-8 hide-scrollbar scroll-smooth"
      >
        {testimonials.map((testimonial, index) => (
          <article
            key={index}
            className="snap-center w-full lg:w-[calc(33.333%-16px)] flex-shrink-0 flex flex-col justify-between rounded-3xl border border-transparent bg-transparent p-8 transition-all duration-300 hover:border-slate-200/50 hover:bg-white/60 dark:hover:border-white/[0.08] dark:hover:bg-white/[0.02]"
          >
            <div>
              <div className="flex items-center gap-1 text-primary">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
              </div>
              <p className="mt-6 text-lg leading-relaxed text-slate-700 dark:text-slate-300 font-medium">
                &quot;{testimonial.quote}&quot;
              </p>
            </div>
            <div className="mt-8 flex items-center gap-4">
              <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg dark:bg-primary/20 dark:text-primary-foreground">
                {testimonial.name.charAt(0)}
              </div>
              <div>
                <p className="font-heading text-lg font-bold text-slate-950 dark:text-white">
                  {testimonial.name}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{testimonial.role}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="flex justify-center gap-4 mt-2 lg:hidden">
        <button 
          onClick={scrollLeft}
          disabled={!canScrollLeft}
          aria-label="Scroll left"
          className="flex size-12 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-600 shadow-sm transition-all hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-white/10 dark:bg-[#0f1a2e] dark:text-slate-300 dark:hover:bg-white/5"
        >
          <ChevronLeft className="size-6" />
        </button>
        <button 
          onClick={scrollRight}
          disabled={!canScrollRight}
          aria-label="Scroll right"
          className="flex size-12 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-600 shadow-sm transition-all hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-white/10 dark:bg-[#0f1a2e] dark:text-slate-300 dark:hover:bg-white/5"
        >
          <ChevronRight className="size-6" />
        </button>
      </div>
    </div>
  );
}
