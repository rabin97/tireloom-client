import type { CreatorTier } from "@/features/profile-new/types";

type TierConfig = {
  label: string;
  abbr: string;
  from: string;
  to: string;
  accent: string;
  textColor: string;
  dots: number;
};

const TIER_CONFIG: Record<CreatorTier, TierConfig> = {
  NANO: {
    label: "Nano Creator",
    abbr: "N",
    from: "#94a3b8",
    to: "#64748b",
    accent: "#cbd5e1",
    textColor: "#f8fafc",
    dots: 1,
  },
  MICRO: {
    label: "Micro Creator",
    abbr: "Mi",
    from: "#22d3ee",
    to: "#0891b2",
    accent: "#67e8f9",
    textColor: "#f0fdff",
    dots: 2,
  },
  MID: {
    label: "Mid-Tier Creator",
    abbr: "M",
    from: "#3b82f6",
    to: "#1d4ed8",
    accent: "#60a5fa",
    textColor: "#eff6ff",
    dots: 3,
  },
  MACRO: {
    label: "Macro Creator",
    abbr: "Ma",
    from: "#8b5cf6",
    to: "#6d28d9",
    accent: "#a78bfa",
    textColor: "#f5f3ff",
    dots: 4,
  },
  MEGA: {
    label: "Mega Creator",
    abbr: "★",
    from: "#f59e0b",
    to: "#b45309",
    accent: "#fcd34d",
    textColor: "#fffbeb",
    dots: 5,
  },
};

type TierBadgeProps = {
  tier: CreatorTier;
  size?: number;
  showLabel?: boolean;
  className?: string;
};

export function TierBadge({ tier, size = 28, showLabel = false, className }: TierBadgeProps) {
  const cfg = TIER_CONFIG[tier];
  const id = `tb-${tier.toLowerCase()}`;
  const dotRadius = 1.2;
  const dotSpacing = 3.2;
  const totalDotWidth = cfg.dots * dotSpacing - (dotSpacing - dotRadius * 2);
  const dotStartX = 16 - totalDotWidth / 2 + dotRadius;

  return (
    <span className={`inline-flex items-center gap-1.5 ${className ?? ""}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={cfg.label}
        role="img"
      >
        <defs>
          <linearGradient id={`${id}-g`} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={cfg.from} />
            <stop offset="100%" stopColor={cfg.to} />
          </linearGradient>
          <linearGradient id={`${id}-face`} x1="16" y1="2" x2="16" y2="17" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <filter id={`${id}-shadow`} x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor={cfg.from} floodOpacity="0.5" />
          </filter>
        </defs>

        {/* Gem/crystal main body — elongated hexagon with top facet */}
        <path
          d="M16 2 L26 8 L26 20 L16 30 L6 20 L6 8 Z"
          fill={`url(#${id}-g)`}
          filter={`url(#${id}-shadow)`}
        />

        {/* Top facet (lighter) */}
        <path
          d="M16 2 L26 8 L16 12 L6 8 Z"
          fill={`url(#${id}-face)`}
        />

        {/* Right facet (slightly darker) */}
        <path
          d="M26 8 L26 20 L16 30 L16 12 Z"
          fill="rgba(0,0,0,0.12)"
        />

        {/* Inner accent line at top facet base */}
        <path
          d="M6 8 L16 12 L26 8"
          stroke={cfg.accent}
          strokeWidth="0.6"
          strokeOpacity="0.6"
        />

        {/* Tier dots — show tier level */}
        {Array.from({ length: cfg.dots }).map((_, i) => (
          <circle
            key={i}
            cx={dotStartX + i * dotSpacing}
            cy="22"
            r={dotRadius}
            fill={cfg.textColor}
            opacity="0.85"
          />
        ))}

        {/* Abbr label */}
        <text
          x="16"
          y="16"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={cfg.abbr.length > 1 ? "6" : "7"}
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
          fill={cfg.textColor}
          letterSpacing="0.5"
        >
          {cfg.abbr}
        </text>
      </svg>

      {showLabel && (
        <span className="text-sm font-semibold" style={{ color: cfg.from }}>
          {cfg.label}
        </span>
      )}
    </span>
  );
}
