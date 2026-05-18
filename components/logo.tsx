import * as React from "react";
import { cn } from "@/lib/utils";

type LogoProps = React.SVGProps<SVGSVGElement> & {
  className?: string;
};

export function Logo({ className, ...props }: LogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn(
        "size-8 shrink-0 transition-transform duration-300 hover:scale-105",
        className,
      )}
      {...props}
    >
      <defs>
        <linearGradient
          id="tierloom-mark-gradient"
          x1="10"
          x2="53"
          y1="8"
          y2="56"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#a98bff" />
          <stop offset="0.46" stopColor="#7c55ff" />
          <stop offset="1" stopColor="#9b6cff" />
        </linearGradient>
        <linearGradient
          id="tierloom-mark-highlight"
          x1="19"
          x2="49"
          y1="12"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#c9b7ff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#7d54ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M8.35 10.15H39.4c1.42 0 2.76.67 3.6 1.81l7.18 9.69c1.54 2.08.06 5.03-2.53 5.03H19.54c-3.18 0-6.16-1.55-7.98-4.16l-5.3-7.58c-1.37-1.95.03-4.79 2.09-4.79Z"
        fill="url(#tierloom-mark-gradient)"
      />
      <path
        d="M24.08 31.02h22.76c2.69 0 4.05 3.25 2.16 5.17L40.9 44.4a5.43 5.43 0 0 1-3.87 1.62h-6.08v9.55c0 1.57-.89 3.01-2.3 3.72l-8.7 4.37c-2.13 1.07-4.63-.48-4.63-2.87V39.78c0-4.84 3.92-8.76 8.76-8.76Z"
        fill="url(#tierloom-mark-gradient)"
      />
      <path
        d="M10.46 12.72h28.62c1.1 0 2.14.52 2.8 1.4l3.75 5.07H18.9c-2.18 0-4.24-1.06-5.5-2.84l-2.94-3.63Z"
        fill="url(#tierloom-mark-highlight)"
        opacity="0.72"
      />
    </svg>
  );
}
