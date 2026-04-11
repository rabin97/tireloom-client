"use client";

import { Calendar, Briefcase, PlaySquare, GraduationCap, Clock, ArrowUpRight, Zap, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function ContextRail() {
  return (
    <>
      {/* Module 1: Quick Fit Card */}
      <section className="app-deep-card rounded-[1.8rem] p-6 shadow-sm border border-slate-200/60 dark:border-slate-800">
        <h3 className="font-heading font-semibold text-slate-900 dark:text-white text-lg flex items-center gap-2 mb-4">
          <Target className="h-5 w-5 text-cyan-600" />
          Quick Fit
        </h3>
        
        <div className="space-y-4">
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Niches</span>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="secondary" className="bg-slate-100 text-slate-700 font-medium">B2B SaaS</Badge>
              <Badge variant="secondary" className="bg-slate-100 text-slate-700 font-medium">AI Tools</Badge>
              <Badge variant="secondary" className="bg-slate-100 text-slate-700 font-medium">Productivity</Badge>
            </div>
          </div>
          
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Formats</span>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="outline" className="border-slate-200 text-slate-600">Video Reviews</Badge>
              <Badge variant="outline" className="border-slate-200 text-slate-600">Tutorials</Badge>
              <Badge variant="outline" className="border-slate-200 text-slate-600">Newsletters</Badge>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Work Style</span>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              End-to-end production. Prefers creative freedom over tight scripting.
            </p>
          </div>
        </div>
      </section>

      {/* Module 2: Availability & Commercial Context */}
      <section className="app-deep-card rounded-[1.8rem] p-6 shadow-sm border border-slate-200/60 dark:border-slate-800">
         <h3 className="font-heading font-semibold text-slate-900 dark:text-white text-lg flex items-center gap-2 mb-4">
          <Clock className="h-5 w-5 text-amber-500" />
          Availability & Context
        </h3>
        
        <ul className="space-y-3">
          <li className="flex items-start gap-3">
            <div className="mt-0.5 rounded-full bg-slate-100 p-1.5 flex items-center justify-center">
              <Calendar className="h-3.5 w-3.5 text-slate-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Open for Q3 & Q4</p>
              <p className="text-xs text-slate-500 mt-0.5">Booking 2 months in advance</p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <div className="mt-0.5 rounded-full bg-slate-100 p-1.5 flex items-center justify-center">
              <Briefcase className="h-3.5 w-3.5 text-slate-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Long-term preferred</p>
              <p className="text-xs text-slate-500 mt-0.5">Looking for 3-6 month ambassadorships</p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <div className="mt-0.5 rounded-full bg-slate-100 p-1.5 flex items-center justify-center">
              <Zap className="h-3.5 w-3.5 text-slate-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Exclusivity optional</p>
              <p className="text-xs text-slate-500 mt-0.5">Available for category lock-outs</p>
            </div>
          </li>
        </ul>
      </section>

      {/* Module 3: Media Kit Entry */}
      <section className="glass-panel overflow-hidden border border-cyan-100/50 rounded-[1.8rem] shadow-sm relative group">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-50/50 to-blue-50/50 dark:from-cyan-950/20 dark:to-blue-900/20 -z-10" />
        <div className="p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white mb-4 shadow-md group-hover:scale-105 transition-transform">
            <PlaySquare className="h-5 w-5" />
          </div>
          <h3 className="font-heading font-semibold text-slate-900 dark:text-white text-lg">
            Creator Media Kit
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 mb-5">
            Dive into full platform analytics, past campaign metrics, and detailed pricing formats.
          </p>
          <Button className="w-full justify-between rounded-xl bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 shadow-sm dark:bg-slate-800 dark:text-white dark:border-slate-700">
            Open media kit <ArrowUpRight className="h-4 w-4" />
          </Button>
          <p className="mt-3 text-[10px] uppercase font-bold text-slate-400 text-center tracking-wider">Updated 2 days ago</p>
        </div>
      </section>

      {/* Module 4: Profile Context */}
      <section className="bg-slate-50 dark:bg-slate-900/30 rounded-[1.8rem] p-5 border border-slate-100 dark:border-slate-800/60 text-center">
        <GraduationCap className="h-6 w-6 text-slate-400 mx-auto mb-2" />
        <p className="text-xs text-slate-500 font-medium">
          You share <span className="text-slate-900 dark:text-white font-semibold">2 niches</span> with this creator and overlap in <span className="text-slate-900 dark:text-white font-semibold">North America</span>.
        </p>
      </section>
    </>
  );
}
