// ─────────────────────────────────────────────────────────────────────────────
// Workspace overview — shared TypeScript types
// Mirrors the server WorkspaceOverviewService response shapes exactly.
// ─────────────────────────────────────────────────────────────────────────────

// ── Campaign stats ─────────────────────────────────────────────────────────────

export interface WorkspaceCampaignStats {
  live: number;
  draft: number;
  paused: number;
  closed: number;
  totalCreatorSlots: number;
  reservedBudgetMin: number;
  reservedBudgetMax: number;
  currency: string;
}

// ── Application stats ──────────────────────────────────────────────────────────

export interface WorkspaceApplicationStats {
  pending: number;
  accepted: number;
  rejected: number;
  total: number;
}

// ── Workspace health ───────────────────────────────────────────────────────────

export interface WorkspaceHealthScore {
  /** Weighted composite of all three sub-scores (0–100). */
  overallScore: number;
  /**
   * How complete and compelling campaign briefs are (0–100).
   * Penalised for missing descriptions, deliverables, deadlines.
   */
  briefQuality: number;
  /**
   * How well live campaigns have budget and payment method defined (0–100).
   * Drops to 0 for each live campaign with no budget range.
   */
  budgetClarity: number;
  /**
   * How quickly the brand reviews applications (0–100).
   * Computed from avg review time + stale pending application penalty.
   */
  approvalSpeed: number;
  /** Human-readable explanation for briefQuality score. */
  briefQualityReason: string;
  /** Human-readable explanation for budgetClarity score. */
  budgetClarityReason: string;
  /** Human-readable explanation for approvalSpeed score. */
  approvalSpeedReason: string;
}

// ── Overview response ──────────────────────────────────────────────────────────

export interface WorkspaceOverviewResponse {
  campaigns: WorkspaceCampaignStats;
  applications: WorkspaceApplicationStats;
  health: WorkspaceHealthScore;
}

// ── Activity log ───────────────────────────────────────────────────────────────

export type CampaignActivityEvent =
  | "CAMPAIGN_CREATED"
  | "CAMPAIGN_PUBLISHED"
  | "CAMPAIGN_ARCHIVED"
  | "CREATOR_APPLIED"
  | "APPLICATION_ACCEPTED"
  | "APPLICATION_REJECTED";

export interface WorkspaceActivityEntry {
  id: string;
  event: CampaignActivityEvent;
  campaignId: string | null;
  campaignTitle: string | null;
  actorName: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  /** Pre-built human-readable label, e.g. "Anya Rao applied to GlowLab serum launch" */
  label: string;
}

export interface WorkspaceActivityResponse {
  activities: WorkspaceActivityEntry[];
}

// ── Campaign performance chart ─────────────────────────────────────────────────

export interface DailyApplicationPoint {
  date: string; // "2025-04-08"
  count: number;
}

export interface CampaignPerformanceSummary {
  campaignId: string;
  title: string;
  status: string;
  applicationsInPeriod: number;
  totalApplications: number;
  pendingApplications: number;
  acceptedApplications: number;
}

export interface CampaignPerformanceResponse {
  days: number;
  dailyApplications: DailyApplicationPoint[];
  perCampaign: CampaignPerformanceSummary[];
  summary: {
    totalApplications: number;
    avgPerDay: number;
    peakDay: string | null;
    peakCount: number;
  };
}

// ── Workspace settings ───────────────────────────────────────────────────────

export type WorkspaceNotificationPreferences = {
  creatorApprovalAlerts: boolean;
  messageMentions: boolean;
  offerContractUpdates: boolean;
  deliverableReview: boolean;
  paymentRiskAlerts: boolean;
  premiumIntentTeasers: boolean;
  weeklyBrandDigest: boolean;
};

export interface WorkspaceSettingsResponse {
  workspaceId: string;
  notificationPreferences: WorkspaceNotificationPreferences;
  updatedAt?: string;
}

// ── Generic envelope ───────────────────────────────────────────────────────────

export type Envelope<T> = {
  data?: T;
  success?: boolean;
  message?: string;
};
