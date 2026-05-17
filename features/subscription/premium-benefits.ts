import {
  BadgeCheck,
  BarChart3,
  Crown,
  Eye,
  FileBadge,
  Megaphone,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  UsersRound,
  WalletCards,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";

export type PremiumBenefit = {
  title: string;
  body: string;
  icon: LucideIcon;
};

export const creatorPremiumBenefits: PremiumBenefit[] = [
  {
    title: "Advanced media kit",
    body: "Custom styling, stronger proof sections, and a cleaner buyer-ready presentation.",
    icon: FileBadge,
  },
  {
    title: "Profile badge guidance",
    body: "Clear signals that show what to improve next for stronger profile and tier movement.",
    icon: BadgeCheck,
  },
  {
    title: "Brand visibility",
    body: "Better surfacing in brand discovery, profile views, and premium campaign matching.",
    icon: Eye,
  },
  {
    title: "Targeted campaigns",
    body: "Access elite and premium-targeted briefs that match niche, format, and readiness.",
    icon: Target,
  },
  {
    title: "Content engagement lift",
    body: "More distribution opportunities for posts, proof, and campaign-ready content.",
    icon: Megaphone,
  },
  {
    title: "Intent insights",
    body: "Named profile viewers, media-kit activity, search terms, and high-intent brand signals.",
    icon: Search,
  },
  {
    title: "Premium profile finish",
    body: "A more polished premium presentation for brands evaluating trust and fit.",
    icon: Crown,
  },
  {
    title: "Creator fee waiver",
    body: "Active Premium creators receive the full campaign payout without the creator platform fee.",
    icon: WalletCards,
  },
];

export const brandPremiumBenefits: PremiumBenefit[] = [
  {
    title: "Unlimited campaigns",
    body: "Scale briefs without hitting free-plan campaign limits.",
    icon: Megaphone,
  },
  {
    title: "Premium filters",
    body: "Target by location, niche, follower range, audience profile, age, gender, and fit.",
    icon: Target,
  },
  {
    title: "Creator shortlist",
    body: "Generate AI-ranked creator shortlists from campaign briefs and share them with stakeholders.",
    icon: UsersRound,
  },
  {
    title: "Analytics",
    body: "Read campaign performance, creator response, budget clarity, and export-ready reports.",
    icon: BarChart3,
  },
  {
    title: "Team management",
    body: "Multi-seat roles and approvals are shown as upcoming, aligned with workspace growth.",
    icon: ShieldCheck,
  },
  {
    title: "Brand fee waiver",
    body: "Active Premium workspaces pay campaign deal value without the brand platform fee.",
    icon: WalletCards,
  },
];

export const premiumSignals = [
  { label: "Auto-renews", value: "Monthly" },
  { label: "Plan", value: "Premium" },
  { label: "Price", value: "INR 999" },
  { label: "Cancel", value: "Anytime" },
];

export const premiumHeroItems = [
  { label: "Visibility", icon: Eye },
  { label: "Insights", icon: BarChart3 },
  { label: "Targeting", icon: Target },
  { label: "Profile lift", icon: WandSparkles },
  { label: "Revenue", icon: Sparkles },
];
