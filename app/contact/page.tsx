"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Send, Globe, MessageSquare, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { MinimalHeader } from "@/components/minimal-header";
import { PublicFooter } from "@/components/public-footer";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "General Inquiry",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success("Message sent successfully! We will get back to you within 24 hours.");
      setFormData({ name: "", email: "", subject: "General Inquiry", message: "" });
    }, 1200);
  };

  return (
    <div className="app-shell min-h-screen">
      <div className="absolute inset-x-0 top-0 -z-10 h-[36rem] bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.15),transparent_35%),radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_30%),linear-gradient(180deg,rgba(15,23,42,0.92),rgba(15,23,42,0.82)_40%,transparent)]" />
      <MinimalHeader />

      <main className="mx-auto max-w-[90rem] px-4 pt-24 pb-20 sm:px-6 lg:px-8">
        {/* ── Modern Professional Hero ── */}
        <div className="relative mb-16 rounded-2xl border border-slate-200/80 bg-white/60 px-8 py-12 backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/40 lg:px-12 lg:py-16">
          <div className="absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.08),transparent_40%)] pointer-events-none" />
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300 mb-6">
              <MessageSquare className="size-3.5 text-cyan-500" />
              <span>Connect &amp; Collaborate</span>
            </div>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl lg:text-5xl">
              Get in touch with Tierloom
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Whether you are a creator seeking account verification, a brand exploring enterprise marketplace solutions, or an agency requesting a custom walkthrough, our dedicated team is here to assist you.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-200/80 pt-6 text-xs text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
              <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                <Globe className="size-3.5 text-slate-400" /> Global Support Desk
              </span>
              <span>·</span>
              <span>Average Response: &lt; 24 Hours</span>
              <span>·</span>
              <span>Secure Routing</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          {/* ── Left Column: Direct Channels ── */}
          <div className="space-y-8">
            <div className="rounded-2xl border border-slate-200/80 bg-white/60 p-8 backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/40 shadow-sm">
              <div className="mb-6 flex items-center gap-4">
                <span className="flex size-12 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400">
                  <Mail className="size-6" />
                </span>
                <div>
                  <h3 className="font-heading text-lg font-semibold text-slate-900 dark:text-white">
                    General Support &amp; Inquiries
                  </h3>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">support@tierloom.com</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 mb-6">
                Our core support team handles profile verifications, campaign escrow queries, tier adjustments, and general platform troubleshooting.
              </p>
              <div className="flex items-center justify-between border-t border-slate-200/80 pt-4 dark:border-white/[0.08]">
                <span className="text-xs text-slate-400 dark:text-slate-500">Response time: &lt; 24 hours</span>
                <a
                  href="mailto:support@tierloom.com"
                  className="inline-flex items-center gap-1 text-xs font-medium text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300"
                >
                  <span>Send an email</span>
                  <ArrowUpRight className="size-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* ── Right Column: Simple Form ── */}
          <div className="rounded-2xl border border-slate-200/80 bg-white/60 p-8 backdrop-blur-xl dark:border-white/[0.08] dark:bg-slate-950/40 shadow-sm lg:p-12">
            <h2 className="mb-2 font-heading text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Send a direct message
            </h2>
            <p className="mb-8 text-sm text-slate-500 dark:text-slate-400">
              Fill out the form below and our routing system will assign your inquiry to the appropriate specialist.
            </p>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Your Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Aisha Rao"
                  className="w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:placeholder:text-slate-600 dark:focus:border-cyan-400"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. aisha@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:placeholder:text-slate-600 dark:focus:border-cyan-400"
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Subject
                </label>
                <Select
                  value={formData.subject}
                  onValueChange={(value) => setFormData({ ...formData, subject: value })}
                >
                  <SelectTrigger id="subject" className="w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-3 text-sm text-slate-900 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:focus:border-cyan-400">
                    <SelectValue placeholder="Select a subject" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="General Inquiry">General Inquiry</SelectItem>
                    <SelectItem value="Creator Profile Support">Creator Profile Support</SelectItem>
                    <SelectItem value="Brand / Agency Workspace">Brand / Agency Workspace</SelectItem>
                    <SelectItem value="Campaign Escrow &amp; Payouts">Campaign Escrow &amp; Payouts</SelectItem>
                    <SelectItem value="Enterprise Partnership">Enterprise Partnership</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label htmlFor="message" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Message <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="How can we help you today?"
                  className="w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:placeholder:text-slate-600 dark:focus:border-cyan-400"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 py-3.5 text-sm font-semibold text-white shadow-md shadow-cyan-500/20 transition hover:bg-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 disabled:opacity-50 dark:bg-cyan-500 dark:hover:bg-cyan-400 dark:text-slate-950"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent dark:border-slate-950 dark:border-t-transparent" />
                    Sending...
                  </span>
                ) : (
                  <>
                    <Send className="size-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
