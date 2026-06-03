"use client";

import React, { useState } from "react";
import { ThumbsUp, ThumbsDown, CheckCircle } from "lucide-react";

export function ArticleFeedbackWidget() {
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);
  const [isHelpful, setIsHelpful] = useState<boolean | null>(null);

  const handleFeedback = (helpful: boolean) => {
    setIsHelpful(helpful);
    setFeedbackSubmitted(true);
  };

  if (feedbackSubmitted) {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-emerald-50/50 p-5 border border-emerald-100 dark:bg-emerald-500/5 dark:border-emerald-500/10 text-emerald-800 dark:text-emerald-300 animate-in fade-in slide-in-from-bottom-2 duration-300">
        <CheckCircle className="size-5 shrink-0 text-emerald-500" />
        <div className="text-xs sm:text-sm font-medium">
          {isHelpful
            ? "Thank you for your feedback! We are glad this article was helpful."
            : "Thank you for your feedback. We will work on improving this guide."}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-50/50 border border-slate-200/50 dark:bg-white/[0.01] dark:border-white/5">
      <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
        Was this article helpful?
      </span>
      <div className="flex items-center gap-2">
        <button
          onClick={() => handleFeedback(true)}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer select-none"
        >
          <ThumbsUp className="size-3.5 text-slate-400" />
          <span>Yes</span>
        </button>
        <button
          onClick={() => handleFeedback(false)}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer select-none"
        >
          <ThumbsDown className="size-3.5 text-slate-400" />
          <span>No</span>
        </button>
      </div>
    </div>
  );
}
