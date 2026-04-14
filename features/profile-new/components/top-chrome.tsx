"use client";

import { Layout, Search } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type ProfileRole = "CREATOR" | "BRAND" | "AGENCY";

const ROLE_CONFIG: Record<ProfileRole, { subtitle: string; accentClass: string; navItems: string[] }> = {
  CREATOR: {
    subtitle: "Creator Identity",
    accentClass: "text-cyan-600/80",
    navItems: ["Identity", "Proof", "Reviews", "Signals"],
  },
  BRAND: {
    subtitle: "Brand Identity",
    accentClass: "text-amber-600/80",
    navItems: ["Identity", "Campaigns", "Social", "Creator Fit"],
  },
  AGENCY: {
    subtitle: "Agency Identity",
    accentClass: "text-violet-600/80",
    navItems: ["Identity", "Services", "Clients", "Network"],
  },
};

type TopChromeProps = {
  isOwner?: boolean;
  role?: ProfileRole;
};

export function TopChrome({ isOwner, role = "CREATOR" }: TopChromeProps) {
  const config = ROLE_CONFIG[role];

  return (
    <header className="app-chrome flex items-center justify-between rounded-full px-5 py-3 transition-colors glass-panel border border-slate-200/50">
      <div className="flex items-center gap-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-600 shadow-lg">
          <Layout className="h-4 w-4 text-white" />
        </div>
        <div className="hidden sm:flex flex-col">
          <span className="text-sm font-semibold tracking-tight text-slate-900">
            Tierloom
          </span>
          <span className={`text-[10px] font-medium uppercase tracking-wider ${config.accentClass}`}>
            {config.subtitle}
          </span>
        </div>
      </div>

      <nav className="hidden md:flex flex-1 justify-center">
        <div className="app-nav-track flex items-center gap-1 rounded-full p-1 border border-slate-200/50 bg-white/60">
          {config.navItems.map((item, i) => (
            <button
              key={item}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-shadow ${
                i === 0 ? "app-nav-item app-nav-item-active" : "app-nav-item hover:bg-white/40"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </nav>

      <div className="flex items-center gap-3">
        <div className="app-search hidden lg:flex items-center gap-2 rounded-full px-3 py-1.5 border border-slate-200/50 focus-within:ring-2 focus-within:ring-cyan-500/20">
          <Search className="app-search-icon h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search network..."
            className="app-search-input bg-transparent text-sm placeholder:text-slate-400 focus:outline-none"
          />
        </div>
        {isOwner ? (
          <Button asChild size="sm" className="rounded-full bg-slate-900 text-white shadow hover:bg-slate-800">
            <Link href="/profile">Edit in Studio</Link>
          </Button>
        ) : (
          <>
            <Button variant="outline" size="sm" className="hidden rounded-full border-slate-200/60 shadow-sm hover:bg-slate-50 sm:flex">
              Sign In
            </Button>
            <Button size="sm" className="rounded-full bg-slate-900 text-white shadow hover:bg-slate-800">
              Get Started
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
