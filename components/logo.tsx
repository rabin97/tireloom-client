"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type LogoProps = React.SVGProps<SVGSVGElement> & {
  className?: string;
};

export function Logo({ className, ...props }: LogoProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("size-8 shrink-0 transition-transform duration-300 hover:scale-105", className)}
      {...props}
    >
      {/* Main Canopy Bar (Top Left Horizontal Beam of the 'T') */}
      <rect
        x="14"
        y="18"
        width="46"
        height="24"
        rx="7"
        className="fill-[#0A66C2] dark:fill-[#2563EB]"
      />

      {/* Commerce & Growth Tier (Top Right Vibrant Accent Square) */}
      <rect
        x="68"
        y="18"
        width="24"
        height="24"
        rx="7"
        className="fill-[#06B6D4] dark:fill-[#22D3EE]"
      />

      {/* Trust & Escrow Pillar (Bottom Vertical Stem of the 'T') */}
      <rect
        x="36"
        y="50"
        width="24"
        height="36"
        rx="7"
        className="fill-[#0A66C2] dark:fill-[#2563EB]"
      />
    </svg>
  );
}
