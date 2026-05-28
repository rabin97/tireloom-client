"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Sparkles, Building2, ArrowRight, Star } from "lucide-react";
import { LandingNav } from "@/components/landing-nav";
import { PublicFooter } from "@/components/public-footer";
import { RegisterForm } from "@/features/auth/components/register-form";
import type { RegisterFormValues } from "@/features/auth/schemas";

export function RegisterPageClient() {
  const searchParams = useSearchParams();
  const [selectedRole, setSelectedRole] = useState<RegisterFormValues["role"] | null>(null);

  // Sync role selection from URL query parameters (role or type)
  useEffect(() => {
    const roleParam = (searchParams.get("role") || searchParams.get("type"))?.toUpperCase();
    if (roleParam === "CREATOR" || roleParam === "BRAND") {
      setSelectedRole(roleParam as RegisterFormValues["role"]);
    } else {
      setSelectedRole(null);
    }
  }, [searchParams]);

  const updateRoleUrl = (role: RegisterFormValues["role"] | null) => {
    const url = new URL(window.location.href);
    if (role) {
      url.searchParams.set("role", role.toLowerCase());
      url.searchParams.delete("type");
    } else {
      url.searchParams.delete("role");
      url.searchParams.delete("type");
    }
    window.history.pushState({}, "", url.toString());
    setSelectedRole(role);
  };

  const handleBack = () => {
    updateRoleUrl(null);
  };

  return (
    <main className="relative flex flex-col min-h-screen">
      {/* Background with login shades (cyan, amber, sky) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute inset-x-0 top-0 h-[44rem] bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.15),transparent_28%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_22%),radial-gradient(circle_at_bottom_left,rgba(192,132,252,0.1),transparent_30%),linear-gradient(180deg,rgba(15,23,42,0.95),rgba(15,23,42,0.86)_45%,transparent)] dark:bg-transparent" />
        <div className="absolute left-[-8rem] top-24 size-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute right-[10%] top-[20%] size-64 rounded-full bg-sky-300/8 blur-3xl" />
        <div className="absolute bottom-[-6rem] right-[-5rem] size-72 rounded-full bg-amber-300/10 blur-3xl" />
      </div>
      
      <LandingNav />

      <section className="relative flex-grow flex items-center pt-20 pb-16 md:pt-24 md:pb-20 bg-slate-50/30 dark:bg-transparent border-b border-slate-200/50 dark:border-transparent">
        <div className="grid-surface absolute inset-0 opacity-15" />
        <div className="mx-auto max-w-7xl w-full px-6 lg:px-8">
          
          {selectedRole === null ? (
            /* TOP-TO-BOTTOM VIEW FOR ROLE SELECTION SCREEN */
            <div className="relative flex flex-col items-center">
              {/* Text centered at the top */}
              <div className="flex flex-col items-center text-center gap-6 mx-auto max-w-3xl mb-10">
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary dark:border-primary/20 dark:bg-primary/10 dark:text-primary-foreground">
                  <Sparkles className="size-4" />
                  Let's get started
                </span>
                
                <div className="space-y-3">
                  <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl">
                    Start your <span className="text-primary">Tierloom</span> workspace.
                  </h1>
                  <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
                    Choose how you want to work, create your account, and verify your email before your onboarding setup flow begins.
                  </p>
                </div>
              </div>

              {/* Cards centered below (Creator and Brand only) */}
              <div className="grid gap-8 sm:grid-cols-2 max-w-3xl w-full">
                {/* Creator Card */}
                <button
                  onClick={() => updateRoleUrl("CREATOR")}
                  className="group relative text-left rounded-[2rem] border border-slate-200/60 bg-white/70 dark:bg-[#0f1a2e]/60 dark:border-white/10 p-8 shadow-[0_12px_30px_rgba(15,23,42,0.04)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_50px_rgba(133,92,255,0.05)] flex flex-col justify-between min-h-[260px] cursor-pointer"
                >
                  <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-tr from-primary/15 to-cyan-400/5 opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-30" />
                  
                  <div className="relative z-10 flex flex-col gap-6 w-full">
                    <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20 dark:bg-primary/20 dark:text-primary-foreground dark:ring-primary/30">
                      <Star className="size-7" />
                    </div>
                    <div className="space-y-3">
                      <h3 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                        Join as a Creator
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        Showcase your portfolio, verify your audience metrics, manage campaign deliverables, and access your direct payout pipeline.
                      </p>
                    </div>
                  </div>
                  
                  <div className="relative z-10 flex items-center gap-1.5 text-sm font-bold text-primary group-hover:gap-2.5 transition-all mt-4">
                    Create Creator Account
                    <ArrowRight className="size-4" />
                  </div>
                </button>

                {/* Brand Card */}
                <button
                  onClick={() => updateRoleUrl("BRAND")}
                  className="group relative text-left rounded-[2rem] border border-slate-200/60 bg-white/70 dark:bg-[#0f1a2e]/60 dark:border-white/10 p-8 shadow-[0_12px_30px_rgba(15,23,42,0.04)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_50px_rgba(133,92,255,0.05)] flex flex-col justify-between min-h-[260px] cursor-pointer"
                >
                  <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-tr from-primary/15 to-cyan-400/5 opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-30" />
                  
                  <div className="relative z-10 flex flex-col gap-6 w-full">
                    <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20 dark:bg-primary/20 dark:text-primary-foreground dark:ring-primary/30">
                      <Building2 className="size-7" />
                    </div>
                    <div className="space-y-3">
                      <h3 className="font-heading text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                        Join as a Brand
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        Create team workspaces, build briefs, post campaign opportunities, review work, and settle invoice payments.
                      </p>
                    </div>
                  </div>
                  
                  <div className="relative z-10 flex items-center gap-1.5 text-sm font-bold text-primary group-hover:gap-2.5 transition-all mt-4">
                    Create Brand Account
                    <ArrowRight className="size-4" />
                  </div>
                </button>
              </div>
            </div>
          ) : (
            /* SIDE-BY-SIDE VIEW FOR FORM SCREEN (Larger card width for 2-column inputs) */
            <div className="relative grid gap-10 lg:grid-cols-[1fr_minmax(0,36rem)] lg:gap-16 lg:items-center">
              
              {/* Left side text signature */}
              <div className="space-y-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary dark:border-primary/20 dark:bg-primary/10 dark:text-primary-foreground">
                  <Sparkles className="size-4" />
                  Registering account
                </span>
                
                <div className="space-y-4">
                  <h1 className="font-heading max-w-xl text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">
                    Workspace role is <span className="text-primary">{selectedRole === "CREATOR" ? "Creator" : "Brand"}</span>.
                  </h1>
                  <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                    Complete the registration details to access your custom onboarding checklist and workspace features.
                  </p>
                </div>
              </div>

              {/* Right side form card - wider max-w-lg to fit 2 columns of inputs beautifully */}
              <div className="relative w-full max-w-xl mx-auto lg:mx-0 lg:justify-self-end">
                {/* Outer premium glow aura */}
                <div className="absolute -inset-2 rounded-[2.5rem] bg-gradient-to-tr from-primary/20 via-cyan-400/10 to-amber-300/10 opacity-60 blur-2xl dark:opacity-40" />

                <div className="auth-paper relative isolate overflow-hidden rounded-[2.5rem] border border-slate-200/50 p-8 text-slate-950 dark:text-slate-100 sm:p-10 shadow-[0_24px_70px_-10px_rgba(15,23,42,0.15)] dark:shadow-[0_24px_70px_-10px_rgba(0,0,0,0.45)] dark:border-white/[0.06]">
                  <div className="grid-surface absolute inset-0 opacity-[0.03] [mask-image:linear-gradient(180deg,rgba(255,255,255,0.92),transparent_90%)]" />
                  <div className="relative z-10">
                    <RegisterForm role={selectedRole} onBack={handleBack} />
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>
      </section>

      <PublicFooter />
    </main>
  );
}
