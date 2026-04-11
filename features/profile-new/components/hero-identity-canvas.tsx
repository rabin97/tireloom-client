"use client";

import { MapPin, Globe, CheckCircle2, Navigation, MessageSquare, Bookmark, Share, BarChart3, Star, Zap } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function HeroIdentityCanvas() {
  return (
    <section className="app-deep-card overflow-hidden rounded-[2.5rem]">
      {/* Cover Image */}
      <div className="group relative h-48 sm:h-64 md:h-72 w-full bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent z-10" />
        <img 
          src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop" 
          alt="Creator Cover"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {/* Owner Affordance Mock */}
        <Button size="sm" variant="secondary" className="absolute top-4 right-4 z-20 backdrop-blur-md bg-white/20 text-white border-white/10 hover:bg-white/30 hidden md:flex">
          Edit Cover
        </Button>
      </div>

      <div className="relative px-6 pb-8 pt-0 sm:px-8">
        {/* Avatar Overlay */}
        <div className="relative -mt-16 sm:-mt-20 z-20 flex justify-between items-end mb-4">
          <div className="relative inline-block">
            <Avatar className="h-32 w-32 sm:h-40 sm:w-40 rounded-full border-4 border-white shadow-xl bg-white dark:border-slate-900">
              <AvatarImage src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop" alt="Creator Avatar" />
              <AvatarFallback className="text-4xl text-slate-300">CR</AvatarFallback>
            </Avatar>
            <div className="absolute bottom-2 right-2 bg-cyan-500 rounded-full p-1 border-2 border-white shadow-sm">
              <CheckCircle2 className="h-5 w-5 text-white" />
            </div>
          </div>
          
          {/* Action Cluster (Desktop) */}
          <div className="hidden sm:flex items-center gap-3">
            <Button variant="outline" className="rounded-full shadow-sm">
              <Share className="mr-2 h-4 w-4" /> Share
            </Button>
            <Button variant="outline" className="rounded-full shadow-sm">
              <Bookmark className="mr-2 h-4 w-4" /> Save
            </Button>
            <Button className="rounded-full bg-cyan-600 hover:bg-cyan-700 text-white shadow-md">
              <MessageSquare className="mr-2 h-4 w-4" /> Message
            </Button>
          </div>
        </div>

        {/* Identity Block */}
        <div className="space-y-4">
          <div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              Elena Rodriguez
              <Badge variant="secondary" className="text-xs bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100">Top Tier</Badge>
            </h1>
            <p className="mt-1 text-lg sm:text-xl font-medium text-slate-700 dark:text-slate-200">
              Tech educator and product storyteller helping SaaS brands turn complex ideas into trust-building content
            </p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
              Education-first creator with YouTube and LinkedIn gravity
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-1">
              <MapPin className="h-4 w-4 text-slate-400" /> San Francisco, CA
            </div>
            <span className="text-slate-300">•</span>
            <div className="flex items-center gap-1">
              <Globe className="h-4 w-4 text-slate-400" /> English, Spanish
            </div>
            <span className="text-slate-300">•</span>
            <div className="flex items-center gap-1 text-cyan-600 font-medium">
              <div className="h-2 w-2 rounded-full bg-cyan-500 animate-pulse"></div> Available Q3
            </div>
          </div>

          {/* Trust Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Badge variant="outline" className="rounded-full bg-slate-50 border-slate-200 text-slate-600">
              <CheckCircle2 className="mr-1.5 h-3 w-3 text-emerald-500" /> Media kit ready
            </Badge>
            <Badge variant="outline" className="rounded-full bg-slate-50 border-slate-200 text-slate-600">
              <Zap className="mr-1.5 h-3 w-3 text-amber-500" /> Fast responder
            </Badge>
            <Badge variant="outline" className="rounded-full bg-slate-50 border-slate-200 text-slate-600">
              Repeat brand collaborations
            </Badge>
          </div>

          {/* Action Cluster (Mobile) */}
          <div className="flex sm:hidden overflow-x-auto items-center gap-2 pt-4 pb-2">
            <Button className="rounded-full bg-cyan-600 hover:bg-cyan-700 text-white shadow-md flex-shrink-0">
              <MessageSquare className="mr-2 h-4 w-4" /> Message
            </Button>
            <Button variant="outline" className="rounded-full shadow-sm flex-shrink-0">
              <Bookmark className="mr-2 h-4 w-4" /> Save
            </Button>
            <Button variant="outline" className="rounded-full shadow-sm flex-shrink-0">
              <Navigation className="mr-2 h-4 w-4" /> Media Kit
            </Button>
          </div>
        </div>
      </div>

      {/* Hero Metrics Strip */}
      <div className="border-t border-slate-100 bg-slate-50/50 dark:bg-slate-900/50 px-6 py-5 sm:px-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 divide-x divide-slate-200/60 dark:divide-slate-800">
          <div className="px-2 first:pl-0 sm:px-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Globe className="h-3.5 w-3.5" /> Reach
            </div>
            <div className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">1.2M</div>
            <div className="mt-1 text-xs text-slate-400">Verified followers</div>
          </div>
          <div className="px-2 sm:px-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <BarChart3 className="h-3.5 w-3.5" /> Engagement
            </div>
            <div className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">4.8%</div>
            <div className="mt-1 text-xs text-slate-400">Average cross-platform</div>
          </div>
          <div className="px-2 sm:px-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Star className="h-3.5 w-3.5" /> Rating
            </div>
            <div className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">4.9/5</div>
            <div className="mt-1 text-xs text-slate-400">From 24 past deals</div>
          </div>
          <div className="px-2 sm:px-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5" /> Completed
            </div>
            <div className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">42</div>
            <div className="mt-1 text-xs text-slate-400">Campaigns on Tierloom</div>
          </div>
        </div>
      </div>
    </section>
  );
}
