"use client";

import * as React from "react";
import { Mail, Lock, Smartphone, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { ApiError, changePassword } from "@/features/auth/api";
import { PASSWORD_REGEX } from "@/features/auth/constants";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

// --- Password Flow Component ---
function PasswordFlow() {
  const [step, setStep] = React.useState<"input" | "success">("input");
  const [open, setOpen] = React.useState(false);
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const reset = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      setTimeout(() => {
        setStep("input");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setError(null);
        setFieldErrors({});
        setIsSubmitting(false);
      }, 300);
    }
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};

    if (!currentPassword) {
      nextErrors.currentPassword = "Current password is required.";
    }

    if (!newPassword) {
      nextErrors.newPassword = "New password is required.";
    } else if (!PASSWORD_REGEX.test(newPassword)) {
      nextErrors.newPassword =
        "Use uppercase, lowercase, a number, and a special character.";
    }

    if (newPassword && newPassword === currentPassword) {
      nextErrors.newPassword =
        "New password must be different from your current password.";
    }

    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      await changePassword({ currentPassword, newPassword });
      toast.success("Password updated");
      setStep("success");
    } catch (caughtError) {
      if (caughtError instanceof ApiError) {
        setError(caughtError.message);
        setFieldErrors(caughtError.fieldErrors ?? {});
      } else {
        setError("We could not update your password right now. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogTrigger asChild>
        <button className="text-sm font-semibold text-cyan-600 hover:underline dark:text-cyan-400">Change</button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md gap-0 p-0 rounded-sm shadow-2xl dark:border-white/10 dark:bg-[#0f1a2e]">
        {step === "input" && (
          <form onSubmit={handleSubmit}>
            <DialogHeader className="border-b border-slate-200/70 p-5 dark:border-white/10">
              <DialogTitle className="text-base font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
                <Lock className="size-4 text-slate-500" />
                Change Password
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Choose a strong, unique password to keep your account secure.
              </DialogDescription>
            </DialogHeader>
            <div className="p-6 space-y-4">
              {error ? (
                <p className="rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                  {error}
                </p>
              ) : null}
              <div className="space-y-1.5">
                <label htmlFor="current-password" className="text-[0.62rem] font-bold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500">Current Password</label>
                <Input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.currentPassword)}
                  placeholder="••••••••"
                  className="rounded-sm border-slate-200 dark:border-white/10 focus-visible:ring-cyan-500/20"
                />
                {fieldErrors.currentPassword ? (
                  <p className="text-xs text-rose-600 dark:text-rose-300">{fieldErrors.currentPassword}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="new-password" className="text-[0.62rem] font-bold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500">New Password</label>
                <Input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.newPassword)}
                  placeholder="••••••••"
                  className="rounded-sm border-slate-200 dark:border-white/10 focus-visible:ring-cyan-500/20"
                />
                {fieldErrors.newPassword ? (
                  <p className="text-xs text-rose-600 dark:text-rose-300">{fieldErrors.newPassword}</p>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    At least 8 characters with uppercase, lowercase, number, and special character.
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <label htmlFor="confirm-password" className="text-[0.62rem] font-bold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500">Confirm New Password</label>
                <Input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  placeholder="••••••••"
                  className="rounded-sm border-slate-200 dark:border-white/10 focus-visible:ring-cyan-500/20"
                />
                {fieldErrors.confirmPassword ? (
                  <p className="text-xs text-rose-600 dark:text-rose-300">{fieldErrors.confirmPassword}</p>
                ) : null}
              </div>
            </div>
            <DialogFooter className="border-t border-slate-200/70 p-5 dark:border-white/10">
              <button type="button" onClick={() => setOpen(false)} className="rounded-sm px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5 transition-colors">Cancel</button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-sm bg-slate-950 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
              >
                {isSubmitting ? "Updating..." : "Update Password"}
              </button>
            </DialogFooter>
          </form>
        )}
        {step === "success" && (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 dark:bg-emerald-500/10">
              <CheckCircle2 className="size-7" />
            </div>
            <h3 className="mb-2 text-xl font-bold text-slate-900 dark:text-white">Password Changed</h3>
            <p className="mb-8 text-sm text-slate-500 dark:text-slate-400">Your password was updated successfully.</p>
            <button onClick={() => reset(false)} className="w-full rounded-sm bg-slate-950 py-3.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-slate-900 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 transition-all active:scale-[0.98]">Done</button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

type SecurityTabProps = {
  email: string;
};

export function SecurityTab({ email }: SecurityTabProps) {
  return (
    <div className="flex flex-col">
      <div className="border-b border-slate-100 p-6 dark:border-white/10">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Sign in and security</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your account access, passwords, and two-factor authentication.
        </p>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-white/10">
        
        {/* Account Access */}
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <Mail className="size-5 text-slate-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Account access</h3>
          </div>
          <div className="ml-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Email address</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{email}</p>
              </div>
            </div>
            <div className="flex items-center justify-between opacity-60 pointer-events-none">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Phone numbers</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Phone number verification is coming soon.</p>
              </div>
              <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500 dark:bg-white/5 dark:text-slate-400">
                Coming Soon
              </div>
            </div>
          </div>
        </div>

        {/* Change Password */}
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <Lock className="size-5 text-slate-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Password</h3>
          </div>
          <div className="ml-8 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Change password</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Choose a strong, unique password.</p>
            </div>
            <PasswordFlow />
          </div>
        </div>

        {/* Two-Factor Authentication */}
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <Smartphone className="size-5 text-slate-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Two-step verification</h3>
          </div>
          <div className="ml-8 flex items-center justify-between opacity-60 pointer-events-none">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Two-factor authentication (2FA)</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Require a code in addition to your password.</p>
            </div>
            <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500 dark:bg-white/5 dark:text-slate-400">
              Coming Soon
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
