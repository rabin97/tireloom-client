"use client";

import {
    FacebookIcon,
    TwitterIcon,
    WhatsAppIcon,
} from "@/components/icons/social-icons";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { type DiscoverPost } from "@/features/discover/data";
import { cn } from "@/lib/utils";
import { BadgeCheck, Copy, Share2 } from "lucide-react";
interface SharePostDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    post: DiscoverPost;
    shareUrl: string;
    onShare: () => Promise<void>;
    shareCopied: boolean;
    actorName: string;
    title: string;
    body: string;
}

export function SharePostDialog({
    open,
    onOpenChange,
    post,
    shareUrl,
    onShare,
    shareCopied,
    actorName,
    title,
    body,
}: SharePostDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[400px] gap-0 p-0 dark:border-white/10 dark:bg-[#0f1a2e] rounded-sm shadow-2xl overflow-hidden">
                <DialogHeader className="border-b border-slate-200/70 p-5 dark:border-white/10">
                    <DialogTitle className="text-base font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
                        <Share2 className="size-4 text-slate-500" />
                        Share Post
                    </DialogTitle>
                </DialogHeader>

                <div className="p-5 space-y-6">
                    {/* Social Share Grid */}
                    <div className="grid grid-cols-3 gap-3">
                        <a
                            href={`https://api.whatsapp.com/send?text=${encodeURIComponent("Check out this post on Tierloom: " + shareUrl)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="group flex flex-col items-center gap-2 rounded-sm border border-slate-200/60 bg-white py-4 transition-all hover:border-[#25D366]/30 hover:bg-[#25D366]/5 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-[#25D366]/30"
                        >
                            <div className="flex size-10 items-center justify-center rounded-full bg-[#25D366]/10 text-[#25D366] transition-transform group-hover:scale-110">
                                <WhatsAppIcon className="size-5" />
                            </div>
                            <span className="text-[0.62rem] font-semibold text-slate-500 uppercase tracking-widest">
                                WhatsApp
                            </span>
                        </a>
                        <a
                            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="group flex flex-col items-center gap-2 rounded-sm border border-slate-200/60 bg-white py-4 transition-all hover:border-[#1877F2]/30 hover:bg-[#1877F2]/5 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-[#1877F2]/30"
                        >
                            <div className="flex size-10 items-center justify-center rounded-full bg-[#1877F2]/10 text-[#1877F2] transition-transform group-hover:scale-110">
                                <FacebookIcon className="size-5" />
                            </div>
                            <span className="text-[0.62rem] font-semibold text-slate-500 uppercase tracking-widest">
                                Facebook
                            </span>
                        </a>
                        <a
                            href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent("Check out this post on Tierloom!")}`}
                            target="_blank"
                            rel="noreferrer"
                            className="group flex flex-col items-center gap-2 rounded-sm border border-slate-200/60 bg-white py-4 transition-all hover:border-slate-400/30 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.08]"
                        >
                            <div className="flex size-10 items-center justify-center rounded-full bg-slate-900/10 text-slate-900 dark:bg-white/10 dark:text-white transition-transform group-hover:scale-110">
                                <TwitterIcon className="size-5" />
                            </div>
                            <span className="text-[0.62rem] font-semibold text-slate-500 uppercase tracking-widest">
                                Twitter
                            </span>
                        </a>
                    </div>

                    {/* Copy Link Section */}
                    <div className="space-y-2">
                        <p className="text-[0.65rem] font-bold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500">
                            Page Link
                        </p>
                        <div className="flex items-center gap-2 rounded-sm border border-slate-200 bg-slate-50 p-1.5 dark:border-white/10 dark:bg-white/[0.02]">
                            <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap pl-2.5 text-[0.7rem] font-medium text-slate-500 dark:text-slate-400">
                                {shareUrl}
                            </span>
                            <Button
                                size="sm"
                                onClick={() => void onShare()}
                                className={cn(
                                    "h-8 shrink-0 rounded-sm px-4 text-[0.7rem] font-bold uppercase tracking-wider transition-all",
                                    shareCopied
                                        ? "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20"
                                        : "bg-slate-950 text-white hover:bg-slate-900 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200",
                                )}
                                variant={shareCopied ? "outline" : "default"}
                            >
                                {shareCopied ? (
                                    <>
                                        <BadgeCheck className="size-3.5 mr-1.5" />
                                        Copied
                                    </>
                                ) : (
                                    <>
                                        <Copy className="size-3.5 mr-1.5" />
                                        Copy
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
