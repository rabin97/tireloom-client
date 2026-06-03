import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ChevronRight,
  BookOpen,
  Compass,
  CreditCard,
  Users,
  Clock,
  Mail,
  ArrowRight,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  HELP_CATEGORIES,
  HELP_ARTICLES,
  ICON_MAP,
  getCategoryById,
  getArticleById,
  getArticlesByCategory,
} from "../../help-data";
import { ArticleFeedbackWidget } from "./feedback-widget";
import type { Metadata } from "next";
import { marked } from "marked";

type ArticleRouteProps = {
  params: Promise<{ category: string; article: string }>;
};

// Generate dynamic metadata for SEO
export async function generateMetadata({ params }: ArticleRouteProps): Promise<Metadata> {
  const { article: articleId } = await params;
  const article = getArticleById(articleId);
  return {
    title: article ? article.title : "Article Not Found",
    description: article ? `Read about: ${article.title}` : "Browse Tierloom help articles.",
  };
}

export default async function ArticlePage({ params }: ArticleRouteProps) {
  const { category: categoryId, article: articleId } = await params;
  
  const category = getCategoryById(categoryId);
  const article = getArticleById(articleId);

  // Validate route matches and data exists
  if (!category || !article || article.categoryId !== categoryId) {
    notFound();
  }

  // Get sibling articles in the same category
  const siblingArticles = getArticlesByCategory(categoryId);

  // Category specific styles
  const themes: Record<string, string> = {
    "getting-started": "text-amber-500 bg-amber-500/10 dark:bg-amber-500/20 dark:text-amber-400",
    campaigns: "text-sky-500 bg-sky-500/10 dark:bg-sky-500/20 dark:text-sky-400",
    payments: "text-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/20 dark:text-emerald-400",
  };

  const themeBadgeClass = themes[categoryId] || "text-slate-500 bg-slate-100";

  // Sidebar link styling per category
  const sidebarActiveStyles: Record<string, string> = {
    "getting-started": "bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400 border-l-2 border-amber-500 rounded-r-lg pl-3 pr-3 py-2.5 font-semibold",
    campaigns: "bg-sky-500/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400 border-l-2 border-sky-500 rounded-r-lg pl-3 pr-3 py-2.5 font-semibold",
    payments: "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400 border-l-2 border-emerald-500 rounded-r-lg pl-3 pr-3 py-2.5 font-semibold",
  };
  const activeStyle = sidebarActiveStyles[categoryId] || "bg-primary/10 text-primary border-l-2 border-primary rounded-r-lg pl-3 pr-3 py-2.5 font-semibold";

  const currentIndex = siblingArticles.findIndex((art) => art.id === articleId);
  const prevArticle = currentIndex > 0 ? siblingArticles[currentIndex - 1] : null;
  const nextArticle = currentIndex < siblingArticles.length - 1 ? siblingArticles[currentIndex + 1] : null;

  // Compile markdown content to HTML synchronously on the server
  const parsedHtml = marked.parse(article.content) as string;

  return (
    <main className="app-shell min-h-screen pb-20">
      {/* Background radial highlight matching Category theme */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[36rem] bg-[radial-gradient(circle_at_top_left,rgba(133,92,255,0.08),transparent_35%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.05),transparent_30%),linear-gradient(180deg,rgba(15,23,42,0.92),rgba(15,23,42,0.82)_40%,transparent)]" />
      <div className="app-shell-overlay" />
      <div className="app-shell-grid opacity-10 animate-fade-in" />

      <div className="relative mx-auto w-full max-w-4xl px-6 pt-12 lg:px-8">
        
        {/* ── Breadcrumb Navigation ── */}
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Link href="/help" className="hover:text-primary transition-colors">
            Help Center
          </Link>
          <ChevronRight className="size-3 text-slate-400" />
          <Link href={`/help/${categoryId}`} className="hover:text-primary transition-colors">
            {category.name}
          </Link>
          <ChevronRight className="size-3 text-slate-400" />
          <span className="text-slate-900 dark:text-white font-bold truncate max-w-[200px] sm:max-w-xs">
            {article.title}
          </span>
        </nav>

        {/* ── Return Link Button ── */}
        <div className="mb-10">
          <Button
            asChild
            variant="ghost"
            className="rounded-xl border border-slate-200/50 bg-white/40 px-3.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white shadow-sm"
          >
            <Link href={`/help/${categoryId}`}>
              <ArrowLeft className="size-3.5 mr-2" />
              Back to {category.name}
            </Link>
          </Button>
        </div>

        {/* ── Main Layout: Centered Single Column ── */}
        <div className="w-full">
          <section className="space-y-12 w-full bg-white/30 dark:bg-slate-950/20 p-8 sm:p-12 rounded-[2rem] border border-slate-200/50 dark:border-white/[0.05] backdrop-blur-xl shadow-sm animate-fade-in">
            
            {/* Header Title Block */}
            <div className="space-y-4 pb-6 border-b border-slate-200/50 dark:border-white/10">
              <div className="flex flex-wrap items-center gap-3">
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest ${themeBadgeClass}`}>
                  {category.name}
                </span>
                <span className="flex items-center gap-1.5 text-[9px] uppercase font-bold tracking-widest text-slate-400 dark:text-slate-500">
                  <Clock className="size-3.5" />
                  {article.readTime}
                </span>
              </div>
              <h1 className="font-heading text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl leading-tight">
                {article.title}
              </h1>
            </div>

            {/* Read Container - Render parsed HTML with highly optimized readability and spacing */}
            <article className="w-full">
              <div 
                className="text-base sm:text-[18px] leading-relaxed text-slate-800 dark:text-slate-200 space-y-8
                  [&_h3]:font-heading [&_h3]:text-xl sm:[&_h3]:text-2xl [&_h3]:font-extrabold [&_h3]:text-slate-900 dark:[&_h3]:text-white [&_h3]:mt-10 [&_h3]:mb-4 [&_h3]:tracking-tight
                  [&_p]:text-slate-750 dark:[&_p]:text-slate-300 [&_p]:leading-relaxed [&_p]:mb-6
                  [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-6 [&_ol]:space-y-4
                  [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-6 [&_ul]:space-y-4
                  [&_li]:text-slate-750 dark:[&_li]:text-slate-300 [&_li]:leading-relaxed [&_li]:pl-1
                  [&_strong]:font-bold [&_strong]:text-slate-900 dark:[&_strong]:text-white
                  [&_hr]:my-10 [&_hr]:border-slate-200/80 dark:[&_hr]:border-white/10"
                dangerouslySetInnerHTML={{ __html: parsedHtml }}
              />
            </article>

            {/* ── Next / Previous Navigation ── */}
            {(prevArticle || nextArticle) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-8 border-t border-slate-200/50 dark:border-white/10">
                {prevArticle ? (
                  <Link
                    href={`/help/${categoryId}/${prevArticle.id}`}
                    className="group flex flex-col items-start p-4 rounded-xl border border-slate-200/60 bg-white/40 hover:border-slate-350 dark:border-white/5 dark:bg-slate-950/20 dark:hover:border-white/10 transition-all text-left"
                  >
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">← Previous Guide</span>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 group-hover:text-primary mt-1 truncate w-full">
                      {prevArticle.title}
                    </span>
                  </Link>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {nextArticle && (
                  <Link
                    href={`/help/${categoryId}/${nextArticle.id}`}
                    className="group flex flex-col items-end p-4 rounded-xl border border-slate-200/60 bg-white/40 hover:border-slate-350 dark:border-white/5 dark:bg-slate-950/20 dark:hover:border-white/10 transition-all text-right"
                  >
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">Next Guide →</span>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 group-hover:text-primary mt-1 truncate w-full">
                      {nextArticle.title}
                    </span>
                  </Link>
                )}
              </div>
            )}

            {/* Was this article helpful rating widget */}
            <div className="pt-6 border-t border-slate-200/50 dark:border-white/10">
              <ArticleFeedbackWidget />
            </div>

          </section>
        </div>

        {/* ── Separate Contact Support CTA Banner at bottom ── */}
        <div className="mt-24">
          <div className="relative rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/[0.02] to-transparent p-8 md:p-12 text-center backdrop-blur-xl dark:border-primary/20 dark:from-primary/10 shadow-sm overflow-hidden">
            <div className="grid-surface absolute inset-0 opacity-5 pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(133,92,255,0.06),transparent_35%)] pointer-events-none" />
            
            <div className="relative z-10 space-y-6 max-w-2xl mx-auto">
              <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-primary/25 text-primary mb-2 dark:bg-primary/25 dark:text-primary-foreground shadow-sm">
                <Mail className="size-6" />
              </div>
              <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                Still looking for guidance?
              </h2>
              <p className="text-base leading-relaxed text-slate-650 dark:text-slate-300">
                Can&apos;t find the information you need? Connect with our dedicated support agents. We usually respond within 24 hours.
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
      </div>
    </main>
  );
}
