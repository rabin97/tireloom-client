"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 400) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <button
      onClick={scrollToTop}
      aria-label="Scroll to top"
      className={`fixed bottom-10 right-10 z-[100] hidden sm:flex items-center justify-center transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
        isVisible ? "translate-y-0 opacity-100 scale-100" : "translate-y-10 opacity-0 scale-50 pointer-events-none"
      }`}
    >
      <div className="group relative flex items-center justify-center cursor-pointer">
        {/* Glow Aura */}
        <div className="absolute inset-0 size-8 scale-150 rounded-full bg-primary/20 blur-md transition-all duration-300 group-hover:bg-primary/40 group-hover:scale-[1.8] group-hover:blur-xl dark:bg-primary/30" />
        
        {/* Floating animated icon */}
        <div className="relative text-primary transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-110">
          <ArrowUp className="size-6 drop-shadow-[0_0_8px_rgba(133,92,255,0.8)] dark:drop-shadow-[0_0_12px_rgba(133,92,255,1)]" strokeWidth={3} />
        </div>
        
        {/* Magical floating particles on hover */}
        <div className="absolute top-0 right-2 opacity-0 transition-all duration-500 group-hover:-translate-y-5 group-hover:translate-x-2 group-hover:opacity-100">
           <div className="size-1 rounded-full bg-primary blur-[0.5px]"></div>
        </div>
        <div className="absolute bottom-1 left-0 opacity-0 transition-all duration-300 delay-100 group-hover:translate-y-3 group-hover:-translate-x-3 group-hover:opacity-100">
           <div className="size-1.5 rounded-full bg-primary/80 blur-[1px]"></div>
        </div>
      </div>
    </button>
  );
}
