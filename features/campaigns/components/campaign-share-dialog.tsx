"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import { toast } from "sonner";
import {
  FacebookIcon,
  TwitterIcon,
  WhatsAppIcon,
} from "@/components/icons/social-icons";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type CampaignShareDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  campaignTitle: string;
  campaignUrl: string;
};

function LinkedinIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function CampaignShareDialog({
  isOpen,
  onClose,
  campaignTitle,
  campaignUrl,
}: CampaignShareDialogProps) {
  const [copied, setCopied] = useState(false);

  const shareText = `Check out this creator campaign brief: "${campaignTitle}" on Tierloom!`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(campaignUrl);
      setCopied(true);
      toast.success("Campaign link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link.");
    }
  };

  const shareOptions = [
    {
      name: "WhatsApp",
      icon: WhatsAppIcon,
      color: "hover:bg-emerald-500/10 hover:text-emerald-500 hover:border-emerald-500/30",
      url: `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + " " + campaignUrl)}`,
    },
    {
      name: "X",
      icon: TwitterIcon,
      color: "hover:bg-slate-900/15 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white hover:border-slate-500/30",
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(campaignUrl)}`,
    },
    {
      name: "LinkedIn",
      icon: LinkedinIcon,
      color: "hover:bg-blue-600/10 hover:text-blue-600 hover:border-blue-600/30",
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(campaignUrl)}`,
    },
    {
      name: "Facebook",
      icon: FacebookIcon,
      color: "hover:bg-blue-700/10 hover:text-blue-700 hover:border-blue-700/30",
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(campaignUrl)}`,
    },
    {
      name: "Email",
      icon: Mail,
      color: "hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30",
      url: `mailto:?subject=${encodeURIComponent("Creator Campaign Opportunity")}&body=${encodeURIComponent(shareText + "\n\nLink: " + campaignUrl)}`,
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-[0_32px_96px_rgba(15,23,42,0.18)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/90">
        <DialogHeader className="p-0">
          <DialogTitle className="font-heading text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
            Share campaign
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500 dark:text-slate-400">
            Share this opportunity with other creators or members of your network.
          </DialogDescription>
        </DialogHeader>
 
        <div className="mt-5 space-y-4">
          {/* Link display & copy button */}
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-1.5 focus-within:border-cyan-500/50 focus-within:ring-2 focus-within:ring-cyan-500/10 dark:border-white/10 dark:bg-white/[0.02]">
            <input
              type="text"
              readOnly
              value={campaignUrl}
              className="min-w-0 flex-1 bg-transparent px-3 py-1.5 text-xs text-slate-600 outline-none dark:text-slate-350"
            />
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCopyLink}
              className="h-8 rounded-xl bg-white hover:bg-slate-100 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-xs font-semibold"
            >
              {copied ? (
                <>
                  <Check className="mr-1.5 size-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="mr-1.5 size-3.5" />
                  Copy
                </>
              )}
            </Button>
          </div>
 
          {/* Social share options grid */}
          <div className="grid grid-cols-5 gap-2.5 py-1">
            {shareOptions.map((option) => {
              const Icon = option.icon;
              return (
                <a
                  key={option.name}
                  href={option.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`aspect-square flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-white/[0.04] ${option.color}`}
                >
                  <span className="flex size-8 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-950">
                    <Icon className="size-4" />
                  </span>
                  <span className="text-[0.6rem] font-bold tracking-tight text-slate-500 dark:text-slate-400">
                    {option.name}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
