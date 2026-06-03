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
  FileText,
  Mail,
  ArrowRight,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  HELP_CATEGORIES,
  HELP_ARTICLES,
  ICON_MAP,
  getCategoryById,
  getArticlesByCategory,
} from "../help-data";
import type { Metadata } from "next";

type CategoryRouteProps = {
  params: Promise<{ category: string }>;
};

// Generate dynamic metadata for SEO
export async function generateMetadata({ params }: CategoryRouteProps): Promise<Metadata> {
  const { category } = await params;
  const cat = getCategoryById(category);
  return {
    title: cat ? `${cat.name}` : "Category Not Found",
    description: cat ? cat.description : "Browse Tierloom help articles.",
  };
}

export default async function CategoryPage({ params }: CategoryRouteProps) {
  const { category: categoryId } = await params;
  const category = getCategoryById(categoryId);

  if (!category) {
    notFound();
  }

  const articles = getArticlesByCategory(categoryId);

  // Theme accents matching index page
  const themes: Record<
    string,
    {
      text: string;
      border: string;
      iconBg: string;
      gradient: string;
      accent: string;
    }
  > = {
    "getting-started": {
      text: "text-amber-600 dark:text-amber-400",
      border: "hover:border-amber-500/25",
      iconBg: "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
      gradient: "from-amber-500/[0.03] to-transparent",
      accent: "bg-amber-500",
    },
    campaigns: {
      text: "text-sky-600 dark:text-sky-400",
      border: "hover:border-sky-500/25",
      iconBg: "bg-sky-500/10 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400",
      gradient: "from-sky-500/[0.03] to-transparent",
      accent: "bg-sky-500",
    },
    payments: {
      text: "text-emerald-600 dark:text-emerald-400",
      border: "hover:border-emerald-500/25",
      iconBg: "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
      gradient: "from-emerald-500/[0.03] to-transparent",
      accent: "bg-emerald-500",
    },
  };

  const theme = themes[categoryId] || {
    text: "text-slate-600",
    border: "hover:border-slate-500/25",
    iconBg: "bg-slate-500/10 text-slate-600",
    gradient: "from-slate-500/[0.03] to-transparent",
    accent: "bg-slate-500",
  };
  const MainIcon = ICON_MAP[category.iconName] || BookOpen;

  return (
    <main className="app-shell min-h-screen pb-20">
      {/* Background glow overlay matching the category theme */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[36rem] bg-[radial-gradient(circle_at_top_left,rgba(133,92,255,0.08),transparent_35%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.05),transparent_30%),linear-gradient(180deg,rgba(15,23,42,0.92),rgba(15,23,42,0.82)_40%,transparent)]" />
      <div className="app-shell-overlay" />
      <div className="app-shell-grid opacity-10 animate-fade-in" />

      <div className="relative mx-auto w-full max-w-5xl px-6 pt-12 lg:px-8">
        
        {/* ── Breadcrumb Navigation ── */}
        <nav className="mb-8 flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Link href="/help" className="hover:text-primary transition-colors">
            Help Center
          </Link>
          <ChevronRight className="size-3 text-slate-400" />
          <span className="text-slate-900 dark:text-white font-bold">{category.name}</span>
        </nav>

        {/* ── Page Hero/Header ── */}
        <div className="mb-16 flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-slate-200/50 dark:border-white/10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className={`inline-flex rounded-2xl p-3 shadow-sm ${theme.iconBg}`}>
                <MainIcon className="size-6" />
              </span>
              <h1 className="font-heading text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                {category.name}
              </h1>
            </div>
            <p className="max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-350">
              {category.description}
            </p>
          </div>
          
          <Button
            asChild
            variant="outline"
            className="rounded-xl border-slate-200/80 bg-white/50 px-4 py-5 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white shrink-0 self-start md:self-center shadow-sm"
          >
            <Link href="/help">
              <ArrowLeft className="size-3.5 mr-2" />
              Back to Home
            </Link>
          </Button>
        </div>

        {/* ── Main Layout: Grid Content ── */}
        <section className="space-y-8 w-full">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
            Knowledge Articles ({articles.length})
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {articles.map((article) => (
              <Link
                key={article.id}
                href={`/help/${categoryId}/${article.id}`}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/40 p-6 backdrop-blur-xl transition-all duration-300 hover:border-slate-350 hover:bg-slate-50/40 hover:shadow-sm dark:border-white/[0.05] dark:bg-slate-950/20 dark:hover:border-white/10 dark:hover:bg-slate-950/30 block"
              >
                <div className="relative z-10 flex flex-col justify-between h-full space-y-4">
                  <div className="space-y-2.5 min-w-0">
                    <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500">
                      <Clock className="size-3.5" />
                      <span className="text-[10px] uppercase font-bold tracking-wider">{article.readTime}</span>
                    </div>
                    <h3 className="font-heading text-lg font-bold text-slate-900 dark:text-white group-hover:text-primary dark:group-hover:text-primary-foreground transition-colors leading-snug">
                      {article.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-450 dark:text-slate-500 group-hover:text-primary dark:group-hover:text-white transition-colors self-start">
                    <span>Read guide</span>
                    <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Contact Support CTA Banner at bottom ── */}
        <div className="mt-24">
          <div className="relative rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/[0.02] to-transparent p-8 md:p-12 text-center backdrop-blur-xl dark:border-primary/20 dark:from-primary/10 shadow-sm overflow-hidden">
            <div className="grid-surface absolute inset-0 opacity-5 pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(133,92,255,0.06),transparent_35%)] pointer-events-none" />
            
            <div className="relative z-10 space-y-6 max-w-2xl mx-auto">
              <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-primary/25 text-primary mb-2 dark:bg-primary/25 dark:text-primary-foreground shadow-sm">
                <Mail className="size-6" />
              </div>
              <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                Still need assistance?
              </h2>
              <p className="text-base leading-relaxed text-slate-600 dark:text-slate-350">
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
      </div>
    </main>
  );
}
