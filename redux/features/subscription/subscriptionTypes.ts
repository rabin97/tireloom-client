export type SubscriptionTier = "FREE" | "PREMIUM";
export type SubscriptionPlanCode = "free" | "creator-early-bird" | "business-early-bird";
export type SubscriptionPlanAudience = "all" | "creator" | "business";

export type PlanFeatures = {
  basicActivityAlerts: boolean;
  aggregatedAnalytics: boolean;
  milestoneAlerts: boolean;
  deanonymizedViews: boolean;
  deepAnalytics: boolean;
  intentSignals: boolean;
  profileSeoInsights: boolean;
  maxSavedProfiles: number | null;
  maxCampaigns: number | null;
  maxApplications: number | null;
  maxTeamMembers: number | null;
  canAccessAnalytics: boolean;
  canInviteCreators: boolean;
  canAccessEliteCampaigns: boolean;
  canExportData: boolean;
  canCustomizeMediaKit: boolean;
  canAccessCreatorMatchlist: boolean;
};

export type SubscriptionPlan = {
  code: SubscriptionPlanCode;
  tier: SubscriptionTier;
  label: string;
  description: string;
  audience: SubscriptionPlanAudience;
  priceInr: number;
  features: PlanFeatures;
};

export type PlanListResponse = {
  plans: SubscriptionPlan[];
};

export type MySubscription = {
  tier: SubscriptionTier;
  tierLabel: string;
  status: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  features: PlanFeatures;
};

export type SubscriptionCheckoutResponse = {
  keyId: string;
  subscriptionId: string;
  targetTier: SubscriptionTier;
  planCode: SubscriptionPlanCode;
  planLabel: string;
  amount: number;
  currency: string;
  message: string;
};

export type ConfirmSubscriptionCheckoutPayload = {
  razorpayPaymentId: string;
  razorpaySubscriptionId: string;
  razorpaySignature: string;
};
