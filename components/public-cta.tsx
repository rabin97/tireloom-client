import { Button } from "@/components/ui/button";
import { ArrowRight, Rocket } from "lucide-react";

export function PublicCTA() {
  return (
    <section className="relative pt-24 lg:pt-36 bg-slate-50/50 dark:bg-slate-900/20 border-t border-slate-200/50 dark:border-white/5 overflow-hidden">
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
        <div className="flex flex-col items-center text-center gap-8 mx-auto max-w-3xl pb-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary dark:border-primary/20 dark:bg-primary/10 dark:text-primary-foreground">
            <Rocket className="size-4" />
            Ready to launch
          </span>
          
          <div className="space-y-6">
            <h2 className="font-heading text-4xl font-semibold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
              Turn Tierloom into the platform your creators deserve.
            </h2>
            <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              Position your product around trust, creator identity, collaborative
              workspaces, campaign execution, and measurable outcomes from the
              first scroll.
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row mt-4">
            <Button
              asChild
              size="lg"
              className="h-14 rounded-full bg-slate-950 px-8 text-base font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 transition-all shadow-sm"
            >
              <a href="mailto:hello@tierloom.io">
                Book a walkthrough
                <ArrowRight className="ml-2 size-4" />
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-14 rounded-full border-slate-200 bg-white/50 px-8 text-base text-slate-950 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10 transition-all shadow-sm backdrop-blur-xl"
            >
              <a href="#platform">See the platform pillars</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
