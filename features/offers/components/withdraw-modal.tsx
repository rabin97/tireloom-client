"use client";

import { useState } from "react";
import { Loader2, Banknote, CheckCircle2, AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useInitiateWithdrawalMutation } from "@/redux/features/offers/offerApi";
import { formatCurrency } from "../data";

interface WithdrawModalProps {
  open: boolean;
  onClose: () => void;
  availableBalance: number;
  currency: string;
}

type Step = "form" | "success" | "error";

export function WithdrawModal({ open, onClose, availableBalance, currency }: WithdrawModalProps) {
  const [step, setStep] = useState<Step>("form");
  const [errorMsg, setErrorMsg] = useState("");

  const [amount, setAmount] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifsc, setIfsc] = useState("");

  const [initiateWithdrawal, { isLoading }] = useInitiateWithdrawalMutation();

  function handleClose() {
    if (isLoading) return;
    // Reset on close
    setStep("form");
    setErrorMsg("");
    setAmount("");
    setAccountHolderName("");
    setAccountNumber("");
    setIfsc("");
    onClose();
  }

  function validate(): string | null {
    const amt = parseFloat(amount);
    if (!amount || isNaN(amt)) return "Please enter a valid amount.";
    if (amt < 100) return "Minimum withdrawal amount is ₹100.";
    if (amt > availableBalance) return `Amount exceeds available balance of ${formatCurrency(availableBalance, currency)}.`;
    if (!accountHolderName.trim()) return "Account holder name is required.";
    if (!/^\d{9,18}$/.test(accountNumber)) return "Account number must be 9–18 digits.";
    if (!/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(ifsc)) return "Invalid IFSC code (e.g. SBIN0001234).";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }
    setErrorMsg("");

    try {
      await initiateWithdrawal({
        amount: parseFloat(amount),
        accountHolderName: accountHolderName.trim(),
        accountNumber: accountNumber.trim(),
        ifsc: ifsc.trim().toUpperCase(),
      }).unwrap();
      setStep("success");
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ??
        "Withdrawal failed. Please try again.";
      setErrorMsg(msg);
      setStep("error");
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Banknote className="h-5 w-5 text-indigo-600" />
            Withdraw Funds
          </DialogTitle>
          <DialogDescription>
            Transfer your earnings to your bank account via Razorpay.
          </DialogDescription>
        </DialogHeader>

        {step === "success" && (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <CheckCircle2 className="h-12 w-12 text-emerald-500" />
            <div>
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                Withdrawal Initiated!
              </p>
              <p className="mt-1 text-sm text-slate-500">
                ₹{parseFloat(amount).toLocaleString("en-IN")} is on its way to your bank via IMPS.
                Typically settles within a few hours.
              </p>
            </div>
            <Button onClick={handleClose} className="w-full">Done</Button>
          </div>
        )}

        {step === "error" && (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500" />
            <div>
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                Withdrawal Failed
              </p>
              <p className="mt-1 text-sm text-slate-500">{errorMsg}</p>
            </div>
            <div className="flex w-full gap-2">
              <Button variant="outline" onClick={() => setStep("form")} className="flex-1">
                Try Again
              </Button>
              <Button variant="outline" onClick={handleClose} className="flex-1">
                Close
              </Button>
            </div>
          </div>
        )}

        {step === "form" && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Balance hint */}
            <div className="rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 px-4 py-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">Available to withdraw</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white">
                {formatCurrency(availableBalance, currency)}
              </p>
            </div>

            {/* Amount */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Amount (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
                <Input
                  type="number"
                  min={100}
                  max={availableBalance}
                  step="1"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-7"
                  required
                />
              </div>
              <div className="flex justify-between">
                <p className="text-xs text-slate-400">Minimum ₹100</p>
                <button
                  type="button"
                  className="text-xs text-indigo-600 hover:underline"
                  onClick={() => setAmount(String(Math.floor(availableBalance)))}
                >
                  Withdraw all
                </button>
              </div>
            </div>

            {/* Account holder name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Account Holder Name
              </label>
              <Input
                type="text"
                placeholder="As printed on your passbook"
                value={accountHolderName}
                onChange={(e) => setAccountHolderName(e.target.value)}
                required
              />
            </div>

            {/* Account number */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Bank Account Number
              </label>
              <Input
                type="text"
                placeholder="9–18 digit account number"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ""))}
                required
              />
            </div>

            {/* IFSC */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                IFSC Code
              </label>
              <Input
                type="text"
                placeholder="e.g. SBIN0001234"
                value={ifsc}
                onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                maxLength={11}
                required
              />
            </div>

            {/* Inline validation error */}
            {errorMsg && step === "form" && (
              <p className="rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-3 py-2 text-sm text-red-600 dark:text-red-400">
                {errorMsg}
              </p>
            )}

            <p className="text-xs text-slate-400">
              Funds are transferred via Razorpay IMPS. Bank details are used only for this transaction and not stored on our servers.
            </p>

            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={handleClose} className="flex-1" disabled={isLoading}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={isLoading || availableBalance < 100}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing…
                  </>
                ) : (
                  "Withdraw"
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
