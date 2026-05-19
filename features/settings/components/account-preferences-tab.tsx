"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { User, Layers, Monitor, Globe, AlertTriangle, ArrowRight } from "lucide-react";
import { toast } from "sonner";

import { useTheme } from "@/components/theme-provider";
import { closeCurrentUserAccount } from "@/features/auth/api";
import { DeleteSessionCookie } from "@/lib/session";
import { cn } from "@/lib/utils";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// Custom Toggle Component
function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-ring/50 focus:ring-offset-2 dark:focus:ring-offset-[#0f172a]",
        checked ? "bg-cyan-500" : "bg-slate-200 dark:bg-slate-700"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
          checked ? "translate-x-5" : "translate-x-0"
        )}
      />
    </button>
  );
}

function LanguageValue() {
  return (
    <div className="w-32 shrink-0 rounded-sm border border-slate-200 bg-slate-50 px-4 py-2 text-center text-sm font-medium text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
      English
    </div>
  );
}

export function AccountPreferencesTab() {
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();
  const [isDarkMode, setIsDarkMode] = React.useState(false);
  const [autoplay, setAutoplay] = React.useState(true);
  const [isCloseAccountOpen, setIsCloseAccountOpen] = React.useState(false);
  const [isClosingAccount, setIsClosingAccount] = React.useState(false);

  React.useEffect(() => {
    setIsDarkMode(resolvedTheme === "dark");
  }, [resolvedTheme]);

  const handleThemeChange = (checked: boolean) => {
    setIsDarkMode(checked);
    setTheme(checked ? "dark" : "light");
  };

  const handleCloseAccount = async () => {
    if (isClosingAccount) return;

    setIsClosingAccount(true);

    try {
      await closeCurrentUserAccount();
      await DeleteSessionCookie();
      toast.success("Your account has been deactivated.");
      router.replace("/login?account=closed");
      router.refresh();
    } catch {
      toast.error("We could not close your account right now. Please try again.");
      setIsClosingAccount(false);
    }
  };

  return (
    <div className="flex flex-col">
      <div className="border-b border-slate-100 p-6 dark:border-white/10">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Account preferences</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your personal information, display settings, and subscriptions.
        </p>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-white/10">
        
        {/* Profile Information */}
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <User className="size-5 text-slate-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Profile information</h3>
          </div>
          <div className="ml-8 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Name, location, and industry</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Update how you appear on Tierloom.</p>
            </div>
            
            <button
              onClick={() => router.push("/profile-new?editProfile=true")}
              className="flex items-center gap-1 text-sm font-semibold text-cyan-600 hover:underline dark:text-cyan-400"
            >
              Edit
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Formats */}
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <Layers className="size-5 text-slate-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Formats</h3>
          </div>
          <div className="ml-8 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Content creation formats</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Manage the types of content you produce.</p>
            </div>
            
            <Dialog>
              <DialogTrigger asChild>
                <button className="text-sm font-semibold text-cyan-600 hover:underline dark:text-cyan-400">
                  Edit
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md gap-0 p-0 rounded-sm shadow-2xl dark:border-white/10 dark:bg-[#0f1a2e]">
                <DialogHeader className="border-b border-slate-200/70 p-5 dark:border-white/10">
                  <DialogTitle className="text-base font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
                    <Layers className="size-4 text-slate-500" />
                    Edit Formats
                  </DialogTitle>
                  <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Select the formats you specialize in (e.g., Short-form Video, Blogs).
                  </DialogDescription>
                </DialogHeader>
                <div className="p-6">
                  <div className="space-y-4">
                    <p className="text-[0.62rem] font-bold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500 mb-1.5">Selected Formats</p>
                    <div className="flex flex-wrap gap-2">
                      <span className="cursor-pointer rounded-sm bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-600 dark:bg-cyan-400/10 dark:text-cyan-400 border border-cyan-200/50">Short-form Video</span>
                      <span className="cursor-pointer rounded-sm bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-white/5 dark:text-slate-400 border border-transparent hover:border-slate-200 dark:hover:border-white/10 transition-colors">Long-form Video</span>
                      <span className="cursor-pointer rounded-sm bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-white/5 dark:text-slate-400 border border-transparent hover:border-slate-200 dark:hover:border-white/10 transition-colors">Photography</span>
                    </div>
                  </div>
                </div>
                <DialogFooter className="border-t border-slate-200/70 p-5 dark:border-white/10">
                  <DialogClose asChild>
                    <button className="rounded-sm bg-slate-950 px-6 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-slate-900 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 transition-colors">Done</button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Display */}
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <Monitor className="size-5 text-slate-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Display</h3>
          </div>
          <div className="ml-8 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Dark mode</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Toggle dark mode interface.</p>
            </div>
            <Toggle checked={isDarkMode} onChange={handleThemeChange} />
          </div>
        </div>

        {/* General Preferences */}
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <Globe className="size-5 text-slate-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">General preferences</h3>
          </div>
          <div className="ml-8 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-white">Language</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">English is the only supported interface language for now.</p>
              </div>
              <LanguageValue />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-white">Content language</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Posts and discovery are currently shown in English.</p>
              </div>
              <LanguageValue />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Autoplay videos</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Automatically play videos on feed.</p>
              </div>
              <Toggle checked={autoplay} onChange={setAutoplay} />
            </div>
          </div>
        </div>


        {/* Close Account */}
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <AlertTriangle className="size-5 text-rose-500" />
            <h3 className="text-base font-semibold text-rose-600 dark:text-rose-500">Close account</h3>
          </div>
          <div className="ml-8 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Deactivate account</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Temporarily hide your profile.</p>
            </div>
            
            <Dialog open={isCloseAccountOpen} onOpenChange={setIsCloseAccountOpen}>
              <DialogTrigger asChild>
                <button className="text-sm font-semibold text-rose-600 hover:underline dark:text-rose-500 transition-colors">
                  Close account
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md gap-0 p-0 rounded-sm shadow-2xl border-rose-100/50 dark:border-rose-900/30 dark:bg-[#1b0f11]">
                <DialogHeader className="border-b border-rose-100/50 p-5 dark:border-rose-900/20">
                  <DialogTitle className="text-base font-semibold flex items-center gap-2 text-rose-600 dark:text-rose-500">
                    <AlertTriangle className="size-4" />
                    Deactivate Account
                  </DialogTitle>
                </DialogHeader>
                <div className="p-8 text-center">
                  <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-rose-50 text-rose-500 dark:bg-rose-500/10">
                    <AlertTriangle className="size-7" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Are you absolutely sure?</h4>
                  <DialogDescription className="mb-8 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    We will deactivate your account and hide your profile. You can contact us anytime at <span className="font-semibold text-slate-900 dark:text-white underline decoration-rose-500/30">support@tierloom.com</span> to reactivate your account.
                  </DialogDescription>
                  <div className="flex w-full flex-col gap-2">
                    <button 
                      onClick={handleCloseAccount}
                      disabled={isClosingAccount}
                      className="w-full rounded-sm bg-rose-600 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-white shadow-sm transition-all hover:bg-rose-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isClosingAccount ? "Deactivating..." : "Confirm Deactivation"}
                    </button>
                    <button 
                      onClick={() => setIsCloseAccountOpen(false)}
                      disabled={isClosingAccount}
                      className="w-full rounded-sm py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-slate-500 transition-all hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-200"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

      </div>
    </div>
  );
}
