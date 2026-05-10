export type SubscriptionTier = "FREE" | "PREMIUM";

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
  tier: SubscriptionTier;
  label: string;
  description: string;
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
  amount: number;
  currency: string;
  message: string;
};

export type ConfirmSubscriptionCheckoutPayload = {
  razorpayPaymentId: string;
  razorpaySubscriptionId: string;
  razorpaySignature: string;
};
