type VerifiedBadgeProps = {
  size?: number;
  className?: string;
};

export function VerifiedBadge({ size = 22, className }: VerifiedBadgeProps) {
  const id = "vb";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Verified creator"
      role="img"
    >
      <defs>
        <linearGradient id={`${id}-outer`} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="55%" stopColor="#0891b2" />
          <stop offset="100%" stopColor="#0e7490" />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="0" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Outer 12-pointed star badge (two overlapping squares, rotated) */}
      <path
        d="M16 2
          L18.6 7.2 L24.4 5.1 L22.3 10.9 L28 13.6
          L22.3 16.3 L24.4 22.1 L18.6 20
          L16 25.2 L13.4 20 L7.6 22.1
          L9.7 16.3 L4 13.6 L9.7 10.9
          L7.6 5.1 L13.4 7.2 Z"
        fill={`url(#${id}-outer)`}
        filter={`url(#${id}-glow)`}
      />

      {/* Shine highlight on top half */}
      <path
        d="M16 2
          L18.6 7.2 L24.4 5.1 L22.3 10.9 L28 13.6
          L16 13.6 L4 13.6 L9.7 10.9
          L7.6 5.1 L13.4 7.2 Z"
        fill={`url(#${id}-shine)`}
      />

      {/* Small inner sparkle dots — creator personality */}
      <circle cx="10.5" cy="9.5" r="1.1" fill="white" opacity="0.55" />
      <circle cx="21.5" cy="18" r="0.8" fill="white" opacity="0.4" />
      <circle cx="19" cy="8" r="0.65" fill="white" opacity="0.45" />

      {/* Checkmark — slightly heavier, centered */}
      <path
        d="M11.5 14L14.5 17L20.5 11"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
