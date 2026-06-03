"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  X,
  BookOpen,
  Compass,
  CreditCard,
  Users,
  ArrowRight,
  MessageSquare,
  HelpCircle,
  Mail,
  ChevronRight,
  FileText,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { HELP_CATEGORIES, HELP_ARTICLES, ICON_MAP, FAQS } from "./help-data";

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  // Search filter across all articles
  const matchingArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];
    return HELP_ARTICLES.filter(
      (article) =>
        article.title.toLowerCase().includes(query) ||
        article.content.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  // Accent gradients and colors for categories to make them visually premium
  const categoryThemes: Record<
    string,
    {
      gradient: string;
      border: string;
      text: string;
      iconBg: string;
    }
  > = {
    "getting-started": {
      gradient: "from-amber-500/10 via-amber-500/[0.02] to-transparent",
      border: "hover:border-amber-500/25",
      text: "text-amber-600 dark:text-amber-400",
      iconBg: "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
    },
    campaigns: {
      gradient: "from-sky-500/10 via-sky-500/[0.02] to-transparent",
      border: "hover:border-sky-500/25",
      text: "text-sky-600 dark:text-sky-400",
      iconBg: "bg-sky-500/10 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400",
    },
    payments: {
      gradient: "from-emerald-500/10 via-emerald-500/[0.02] to-transparent",
      border: "hover:border-emerald-500/25",
      text: "text-emerald-600 dark:text-emerald-400",
      iconBg: "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
    },
    workspaces: {
      gradient: "from-violet-500/10 via-violet-500/[0.02] to-transparent",
      border: "hover:border-violet-500/25",
      text: "text-violet-600 dark:text-violet-400",
      iconBg: "bg-violet-500/10 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400",
    },
  };

  // List of popular/featured article IDs for quick access
  const featuredArticles = useMemo(() => {
    const ids = [
      "creator-profile-optimize",
      "brand-profile-optimize",
      "campaign-creation-launch",
      "payments-escrow-withdrawal",
    ];
    return HELP_ARTICLES.filter((article) => ids.includes(article.id));
  }, []);

  return (
    <main className="app-shell min-h-screen pb-20">
      {/* Background radial highlight & grid matching Landing Page */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[36rem] bg-[radial-gradient(circle_at_top_left,rgba(133,92,255,0.12),transparent_35%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.08),transparent_30%),linear-gradient(180deg,rgba(15,23,42,0.92),rgba(15,23,42,0.82)_40%,transparent)]" />
      <div className="app-shell-overlay" />
      <div className="app-shell-grid animate-fade-in opacity-10" />

      <div className="relative mx-auto w-full max-w-5xl px-6 pt-12 lg:px-8">
        {/* ── Hero / Heading Section ── */}
        <div className="mb-16 text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
            <HelpCircle className="size-3.5 text-primary" />
            <span>Tierloom Help Center</span>
          </div>
          <h1 className="font-heading text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl">
            How can we help you?
          </h1>
          <p className="mx-auto max-w-2xl text-base text-slate-600 dark:text-slate-300 sm:text-lg">
            Search our knowledge base or select a category below. Every article is tailored to get you up and running with creator verifications, workspace management, and payout escrows.
          </p>

          {/* ── Live Search Bar ── */}
          <div className="mx-auto relative max-w-xl">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
              <Search className="size-5 text-slate-400 dark:text-slate-500" />
            </div>
            <input
              type="text"
              placeholder="Search guides, terms, and systems..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-slate-200/80 bg-white/70 py-4 pl-12 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-white/10 dark:bg-slate-950/40 dark:text-white dark:placeholder:text-slate-600 dark:focus:border-primary backdrop-blur-md shadow-sm transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
              >
                <X className="size-4" />
              </button>
            )}

            {/* ── Search Dropdown Results Panel ── */}
            {searchQuery.trim() && (
              <div className="absolute top-[calc(100%+8px)] left-0 right-0 z-50 overflow-hidden rounded-2xl border border-slate-200/60 bg-white/95 shadow-xl dark:border-white/10 dark:bg-[#0d1a26]/95 backdrop-blur-2xl animate-in fade-in-5 slide-in-from-top-2 duration-200 text-left">
                <div className="px-4 py-2 bg-slate-50/50 dark:bg-white/[0.02] border-b border-slate-100 dark:border-white/5 flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <span>Search Matches ({matchingArticles.length})</span>
                  <button
                    onClick={() => setSearchQuery("")}
                    className="text-slate-400 hover:text-rose-500 transition-colors normal-case font-medium"
                  >
                    Clear
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5 scrollbar-hide">
                  {matchingArticles.length > 0 ? (
                    matchingArticles.map((article) => {
                      const category = HELP_CATEGORIES.find((c) => c.id === article.categoryId);
                      return (
                        <Link
                          key={article.id}
                          href={`/help/${article.categoryId}/${article.id}`}
                          className="block p-4 hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-1">
                              {article.title}
                            </span>
                            <span className="text-[10px] uppercase font-bold text-slate-400 shrink-0">
                              {category?.name}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {article.content}
                          </p>
                        </Link>
                      );
                    })
                  ) : (
                    <div className="p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
                      No guides matched &ldquo;{searchQuery}&rdquo;
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Categories Dashboard Grid ── */}
        <section className="mb-20 space-y-6">
          <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Browse Support Categories
          </h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {HELP_CATEGORIES.map((category) => {
              const theme = categoryThemes[category.id] || {
                gradient: "from-slate-500/10 to-transparent",
                border: "hover:border-slate-500/25",
                text: "text-slate-600",
                iconBg: "bg-slate-500/10 text-slate-600",
              };
              const Icon = ICON_MAP[category.iconName] || BookOpen;
              const count = HELP_ARTICLES.filter((a) => a.categoryId === category.id).length;

              return (
                <Link
                  key={category.id}
                  href={`/help/${category.id}`}
                  className={`group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/60 p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/[0.08] dark:bg-slate-950/40 ${theme.border} block`}
                >
                  {/* Subtle color splash on card background */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${theme.gradient} opacity-50 transition-opacity duration-300 group-hover:opacity-80 pointer-events-none`}
                  />

                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <div className="space-y-4">
                      {/* Icon */}
                      <div className={`inline-flex rounded-2xl p-3 shadow-sm ${theme.iconBg} transition-transform duration-300 group-hover:scale-105`}>
                        <Icon className="size-6" />
                      </div>
                      {/* Text */}
                      <div className="space-y-2">
                        <h3 className="font-heading text-xl font-bold text-slate-950 dark:text-white">
                          {category.name}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {category.description}
                        </p>
                      </div>
                      <span className="inline-block text-xs font-semibold text-slate-400 dark:text-slate-500">
                        {count} {count === 1 ? "article" : "articles"}
                      </span>
                    </div>

                    <div className="flex size-10 flex-shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-400 shadow-sm transition-all group-hover:border-primary/20 group-hover:bg-primary group-hover:text-white dark:border-white/10 dark:bg-[#0d1a26] dark:text-slate-500">
                      <ChevronRight className="size-4" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ── Featured Articles ── */}
        <section className="mb-20 space-y-6">
          <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Frequently Read Guides
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {featuredArticles.map((article) => {
              const category = HELP_CATEGORIES.find((c) => c.id === article.categoryId);
              return (
                <Link
                  key={article.id}
                  href={`/help/${article.categoryId}/${article.id}`}
                  className="group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white/40 p-5 hover:border-slate-300 dark:border-white/[0.05] dark:bg-slate-950/20 dark:hover:border-white/[0.1] transition-all"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <FileText className="size-4" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
                      {category?.name || "Support"}
                    </span>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 group-hover:text-primary dark:group-hover:text-primary-foreground transition-colors truncate">
                      {article.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                      {article.content}
                    </p>
                  </div>
                  <ArrowRight className="size-4 text-slate-400 group-hover:translate-x-1 transition-transform self-center" />
                </Link>
              );
            })}
          </div>
        </section>

        {/* ── FAQ Section ── */}
        <section className="relative my-28 pt-20 border-t border-slate-200/60 dark:border-white/[0.06] space-y-12">
          {/* Soft background light glow centered behind the heading */}
          <div className="absolute left-1/2 top-0 -z-10 h-72 w-[40rem] -translate-x-1/2 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.05),transparent_60%)]" />

          <div className="flex flex-col items-center text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary dark:bg-primary/10 dark:text-primary-400">
              <HelpCircle className="size-3.5" />
              <span>FAQ Directory</span>
            </div>
            <h2 className="font-heading text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-5xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 bg-clip-text text-transparent dark:from-white dark:via-slate-100 dark:to-slate-300">
              Frequently Asked Questions
            </h2>
            <p className="mx-auto max-w-2xl text-base text-slate-600 dark:text-slate-400 sm:text-lg">
              Quick answers to the most common questions about Tierloom, campaigns, escrow balances, and team workspaces.
            </p>
          </div>
          
          <div className="flex flex-col space-y-4 w-full">
            {FAQS.map((faq) => {
              const isOpen = openFaq === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`group rounded-2xl border transition-all duration-300 ${
                    isOpen
                      ? "border-primary/30 bg-white/90 dark:border-primary/30 dark:bg-slate-950/60 shadow-md shadow-primary/[0.01]"
                      : "border-slate-200/80 bg-white/40 hover:border-slate-300 hover:bg-white/60 hover:translate-y-[-1px] dark:border-white/[0.05] dark:bg-slate-950/20 dark:hover:border-white/10 dark:hover:bg-slate-950/30"
                  }`}
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors"
                  >
                    <span className={`text-base font-semibold transition-colors duration-200 ${
                      isOpen ? "text-primary" : "text-slate-900 dark:text-white group-hover:text-slate-950 dark:group-hover:text-slate-100"
                    }`}>
                      {faq.question}
                    </span>
                    <div className={`flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                      isOpen
                        ? "border-primary/20 bg-primary/10 text-primary"
                        : "border-slate-200 dark:border-white/10 text-slate-400 group-hover:border-slate-300 dark:group-hover:border-white/20 dark:group-hover:text-slate-300"
                    }`}>
                      <ChevronDown
                        className={`size-4 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </button>
                  
                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 pb-5 pt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Contact Support CTA Banner ── */}
        <div className="relative rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/[0.02] to-transparent p-8 md:p-12 text-center backdrop-blur-xl dark:border-primary/20 dark:from-primary/10 shadow-sm overflow-hidden">
          <div className="grid-surface absolute inset-0 opacity-5 pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(133,92,255,0.06),transparent_35%)] pointer-events-none" />
          
          <div className="relative z-10 space-y-6 max-w-2xl mx-auto">
            <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-primary/25 text-primary mb-2 dark:bg-primary/25 dark:text-primary-foreground shadow-sm">
              <Mail className="size-6" />
            </div>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Still looking for answers?
            </h2>
            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Can&apos;t find what you are looking for? Send a direct message to our support desk.
              Our team handles account operations, verifications, and custom agency onboarding.
            </p>
            <div className="pt-4 flex justify-center">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-primary px-8 py-6 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all hover:scale-105"
              >
                <Link href="/contact">
                  Contact Support
                  <ArrowRight className="size-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
