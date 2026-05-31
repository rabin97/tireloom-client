"use client";

import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";

const navigation = [
  { label: "Platform", href: "/#platform" },
  { label: "Creators", href: "/#creators" },
  { label: "Workflow", href: "/#workflow" },
  { label: "Testimonials", href: "/#testimonials" },
  { label: "Insights", href: "/insights" },
];

export function LandingNav() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY < 50) {
        setIsScrolled(false);
        setIsHidden(false);
      } else {
        setIsScrolled(true);
        if (currentScrollY > lastScrollYRef.current && currentScrollY > 100) {
          setIsHidden(true);
        } else {
          setIsHidden(false);
        }
      }
      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 w-full transition-all duration-300 border-b ${
          isHidden ? "-translate-y-full" : "translate-y-0"
        } ${
          isScrolled
            ? "bg-white/90 border-slate-200/80 backdrop-blur-xl dark:bg-[#0f1a2e]/90 dark:border-white/[0.08] shadow-sm"
            : "bg-transparent border-transparent"
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2 px-2 py-1.5 text-slate-950 transition-colors dark:text-white group"
          >
            <div className="flex size-9 items-center justify-center rounded-md border-2 border-primary bg-transparent">
              <Logo className="size-5 text-primary" />
            </div>
            <div className="hidden min-w-0 sm:block">
              <p className="font-heading text-xl font-bold leading-none tracking-tight">
                Tierloom
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-6 lg:flex">
            <div className="flex items-center gap-1.5">
              <Button
                asChild
                variant="ghost"
                className="rounded-full px-5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white transition-all"
              >
                <Link href="/login">Log in</Link>
              </Button>
              <Button
                asChild
                className="rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 hover:-translate-y-[1px] transition-all duration-300"
              >
                <Link href="/register">Sign up</Link>
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Menu className="size-5" />
            </Button>
          </div>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[100] bg-white dark:bg-[#0f1a2e] lg:hidden flex flex-col">
          <div className="flex h-20 items-center justify-between px-6 border-b border-slate-200/50 dark:border-white/5">
            <Link
              href="/"
              className="flex items-center gap-2"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <div className="flex size-9 items-center justify-center rounded-md border-2 border-primary bg-transparent">
                <Logo className="size-5 text-primary" />
              </div>
              <p className="font-heading text-xl font-bold leading-none tracking-tight text-slate-950 dark:text-white">
                Tierloom
              </p>
            </Link>
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <X className="size-6" />
            </Button>
          </div>
          
          <nav className="flex-1 flex flex-col justify-between px-8 py-12 overflow-y-auto">
            <div className="flex flex-col gap-8">
              {navigation.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="font-heading text-4xl font-bold tracking-tight text-slate-950 hover:text-primary dark:text-white transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
            
            <div className="mt-12 pt-8 border-t border-slate-200/50 dark:border-white/5 flex flex-col gap-4">
              <Button
                asChild
                variant="outline"
                className="w-full justify-center rounded-full h-14 text-lg font-semibold border-slate-200 dark:border-white/10 dark:text-white dark:hover:bg-white/10 transition-all"
              >
                <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>Log in</Link>
              </Button>
              <Button
                asChild
                className="w-full justify-center rounded-full bg-primary h-14 text-lg font-semibold text-primary-foreground hover:bg-primary/90 hover:-translate-y-[1px] transition-all duration-300"
              >
                <Link href="/register" onClick={() => setIsMobileMenuOpen(false)}>Sign up</Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
