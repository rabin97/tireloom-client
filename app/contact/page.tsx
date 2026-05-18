"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  MessageSquare,
  Building2,
  Send,
  CheckCircle2,
  Globe,
  Sparkles,
  PhoneCall,
  HelpCircle,
} from "lucide-react";
import { toast } from "sonner";

function SectionTag({ label }: { label: string }) {
  return (
    <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-600 dark:text-cyan-400">
      {label}
    </p>
  );
}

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
      {/* ── Topbar ── */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl dark:border-white/[0.07] dark:bg-[#0a1220]/80">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4 md:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Back to Tierloom</span>
          </Link>
          <div className="flex-1" />
          <div className="flex items-center gap-2 text-sm text-slate-400 dark:text-slate-500">
            <MessageSquare className="size-4 text-cyan-600 dark:text-cyan-400" />
            <span className="hidden sm:inline">Contact Us</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 md:px-6 md:py-14">
        {/* ── Hero ── */}
        <div className="mb-12">
          <SectionTag label="Connect" />
          <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-950 dark:text-white md:text-5xl">
            Get in touch with Tierloom
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-500 dark:text-slate-400">
            Whether you are a creator looking for support, a brand exploring enterprise solutions, or an agency wanting a custom walkthrough, our team is here to help.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.1fr]">
          {/* ── Left Column: Contact Cards & Info ── */}
          <div className="space-y-6">
            {/* Direct Support Card */}
            <div className="app-deep-card relative overflow-hidden rounded-2xl p-6 md:p-8">
              <div className="absolute right-0 top-0 size-32 rounded-full bg-cyan-400/10 blur-2xl dark:bg-cyan-400/5" />
              <div className="mb-4 flex items-center gap-4">
                <span className="flex size-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300">
                  <Mail className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                    General Support &amp; Inquiries
                  </p>
                  <h3 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
                    support@tierloom.com
                  </h3>
                </div>
              </div>
              <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                Our core support team handles profile verifications, campaign escrow queries, tier adjustments, and general troubleshooting.
              </p>
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
                <span className="text-xs text-slate-400 dark:text-slate-500">Avg. response time: &lt; 24 hours</span>
                <a
                  href="mailto:support@tierloom.com"
                  className="text-xs font-medium text-cyan-600 underline-offset-2 hover:underline dark:text-cyan-400"
                >
                  Send an email &rarr;
                </a>
              </div>
            </div>

            {/* Enterprise & Partnerships Card */}
            <div className="app-deep-card relative overflow-hidden rounded-2xl p-6 md:p-8">
              <div className="absolute right-0 top-0 size-32 rounded-full bg-amber-400/10 blur-2xl dark:bg-amber-400/5" />
              <div className="mb-4 flex items-center gap-4">
                <span className="flex size-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300">
                  <Sparkles className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                    Partnerships &amp; Enterprise
                  </p>
                  <h3 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
                    hello@tierloom.io
                  </h3>
                </div>
              </div>
              <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                For creator networks, large-scale brand workspaces, custom API integrations, and bespoke marketplace onboarding.
              </p>
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
                <span className="text-xs text-slate-400 dark:text-slate-500">Dedicated account team</span>
                <a
                  href="mailto:hello@tierloom.io"
                  className="text-xs font-medium text-amber-600 underline-offset-2 hover:underline dark:text-amber-400"
                >
                  Explore enterprise &rarr;
                </a>
              </div>
            </div>

            {/* Office Location / HQ */}
            <div className="app-deep-card rounded-2xl p-6 md:p-8">
              <div className="mb-4 flex items-center gap-4">
                <span className="flex size-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-white/[0.06] dark:text-slate-300">
                  <Building2 className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                    Headquarters
                  </p>
                  <h3 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
                    Tierloom Technologies Pvt. Ltd.
                  </h3>
                </div>
              </div>
              <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                Bengaluru, Karnataka<br />
                India
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
                <Globe className="size-3.5" />
                <span>Global Creator Commerce Infrastructure</span>
              </div>
            </div>

            {/* Help Center quick link */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 dark:border-white/[0.06] dark:bg-white/[0.02]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <HelpCircle className="size-5 text-cyan-600 dark:text-cyan-400" />
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">Looking for quick answers?</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Browse our documentation and FAQs.</p>
                  </div>
                </div>
                <Link
                  href="/help"
                  className="rounded-xl bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-white/[0.06] dark:text-white dark:ring-white/10 dark:hover:bg-white/10"
                >
                  Visit Help Center
                </Link>
              </div>
            </div>
          </div>

          {/* ── Right Column: Interactive Contact Form ── */}
          <div className="app-deep-card flex flex-col justify-between rounded-2xl p-6 md:p-8">
            <div>
              <div className="mb-6">
                <h2 className="font-heading text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                  Send a direct message
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Fill out the form below and our routing system will assign your inquiry to the right specialist.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Your Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Aisha Rao"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:placeholder:text-slate-600 dark:focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. aisha@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:placeholder:text-slate-600 dark:focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label htmlFor="subject" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Subject
                  </label>
                  <select
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-2.5 text-sm text-slate-900 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-[#0f1a2e] dark:text-white dark:focus:border-cyan-400"
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Creator Profile Support">Creator Profile Support</option>
                    <option value="Brand / Agency Workspace">Brand / Agency Workspace</option>
                    <option value="Campaign Escrow &amp; Payouts">Campaign Escrow &amp; Payouts</option>
                    <option value="Enterprise Partnership">Enterprise Partnership</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Message <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    id="message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="How can we help you today?"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:placeholder:text-slate-600 dark:focus:border-cyan-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 py-3 text-sm font-semibold text-white shadow-md shadow-cyan-500/20 transition hover:bg-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 disabled:opacity-50 dark:bg-cyan-500 dark:hover:bg-cyan-400 dark:text-slate-950"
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

            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-white/[0.06] text-center">
              <p className="text-xs text-slate-400 dark:text-slate-500">
                By submitting this form, you agree to our{" "}
                <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-slate-600 dark:hover:text-slate-300">
                  Privacy Policy
                </Link>{" "}
                and data handling practices.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
