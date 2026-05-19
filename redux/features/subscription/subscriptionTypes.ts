export type SubscriptionTier = "FREE" | "PREMIUM";
export type SubscriptionPlanCode =
  | "free"
  | "creator-early-bird"
  | "business-early-bird";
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

export type SubscriptionInvoice = {
  id: string;
  invoiceNumber?: string | null;
  planLabel?: string | null;
  amount: number;
  currency: string;
  status: string;
  paidAt?: string | null;
  createdAt: string;
  periodStart?: string | null;
  periodEnd?: string | null;
  paymentId?: string | null;
  invoiceUrl?: string | null;
  downloadUrl?: string | null;
};

export type SubscriptionHistoryItem = {
  id: string;
  label: string;
  description?: string | null;
  status: string;
  occurredAt: string;
};

export type SubscriptionBillingHistory = {
  invoices: SubscriptionInvoice[];
  history: SubscriptionHistoryItem[];
};

export type SubscriptionInvoiceDownloadUrl = {
  url: string;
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
