// ─────────────────────────────────────────────────────────────────────────────
// Offer feature — shared TypeScript types
// Mirrors the Prisma schema and backend DTOs exactly.
// ─────────────────────────────────────────────────────────────────────────────

export type OfferStatus =
  | "DRAFT"
  | "SENT"
  | "NEGOTIATING"
  | "ARCHIVED_STALEMATE"
  | "ACCEPTED"
  | "CONSENT_PENDING"
  | "PAYMENT_PENDING"
  | "FUNDS_HELD"
  | "UNDER_REVIEW"
  | "REVISION_REQUESTED"
  | "COMPLETED"
  | "DISPUTED"
  | "MUTUAL_CANCEL_REQUESTED"
  | "CANCELLED"
  | "REFUNDED"
  | "EXPIRED";

export type DiscussionAction =
  | "INITIAL_OFFER"
  | "COUNTER"
  | "ACCEPT"
  | "WITHDRAW"
  | "SYSTEM_NOTE";

export type DiscussionAuthorRole = "BRAND" | "CREATOR" | "ADMIN";

export type DeliverableStatus =
  | "PENDING"
  | "SUBMITTED"
  | "ACCEPTED"
  | "REVISION_REQUESTED"
  | "REJECTED";

export type DisputeStatus =
  | "OPEN"
  | "UNDER_REVIEW"
  | "RESOLVED_BRAND_FAVOUR"
  | "RESOLVED_CREATOR_FAVOUR"
  | "RESOLVED_SPLIT";

export type DisputeOutcome =
  | "RESOLVED_BRAND_FAVOUR"
  | "RESOLVED_CREATOR_FAVOUR"
  | "RESOLVED_SPLIT";

// ── Discussion (negotiation thread entry) ─────────────────────────────────────

export interface DiscussionRecord {
  id: string;
  offerId: string;
  authorId: string;
  authorRole: DiscussionAuthorRole;
  message?: string | null;
  amountOffer?: number | null;
  action: DiscussionAction;
  round: number;
  createdAt: string;
  author?: {
    id: string;
    name?: string | null;
    avatarUrl?: string | null;
  };
}

// ── Deliverable ───────────────────────────────────────────────────────────────

export interface DeliverableRecord {
  id: string;
  offerId: string;
  creatorId: string;
  contentLink: string;
  proofOfDelivery?: string | null;
  notes?: string | null;
  status: DeliverableStatus;
  revisionNumber: number;
  revisionNote?: string | null;
  deliveredAt?: string | null;
  reviewedAt?: string | null;
  reviewDeadline?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── Dispute ───────────────────────────────────────────────────────────────────

export interface DisputeRecord {
  id: string;
  offerId: string;
  raisedById: string;
  reason: string;
  evidence?: Array<{ type: string; url?: string; content?: string }>;
  status: DisputeStatus;
  resolution?: string | null;
  resolvedById?: string | null;
  resolvedAt?: string | null;
  creatorSharePct?: number | null;
  createdAt: string;
  updatedAt: string;
}

// ── Payment ───────────────────────────────────────────────────────────────────

export interface PaymentRecord {
  id: string;
  offerId: string;
  fromUserId: string;
  toUserId?: string | null;
  grossAmount: number;
  brandFeeAmount: number;
  creatorFeeAmount: number;
  gatewayFeeAmount?: number | null;
  brandTotalCost: number;
  netPayout: number;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  type: string;
  status: string;
  createdAt: string;
}

// ── Audit log ────────────────────────────────────────────────────────────────

export interface AuditLogRecord {
  id: string;
  action: string;
  targetType: string;
  targetId: string;
  userId: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  user?: {
    id: string;
    name?: string | null;
    avatarUrl?: string | null;
    systemRole?: string;
  };
}

// ── Mutual cancel ─────────────────────────────────────────────────────────────

export interface MutualCancelRecord {
  id: string;
  offerId: string;
  requestedById: string;
  status: "REQUESTED" | "ACCEPTED" | "REJECTED";
  createdAt: string;
}

// ── User snapshot (embedded in offer) ─────────────────────────────────────────

export interface OfferUserSnapshot {
  id: string;
  name?: string | null;
  avatarUrl?: string | null;
  email?: string | null;
}

// ── Offer (main record) ───────────────────────────────────────────────────────

export interface OfferRecord {
  id: string;

  brandId: string;
  creatorId: string;
  brand?: OfferUserSnapshot;
  creator?: OfferUserSnapshot;

  initialAmount: number;
  finalAmount?: number | null;
  currency: string;

  brandFeeRate: number;
  creatorFeeRate: number;
  brandFeeAmount?: number | null;
  creatorFeeAmount?: number | null;
  gatewayFeeAmount?: number | null;
  brandTotalCost?: number | null;
  netPayout?: number | null;

  description: string;
  deliverableScope?: string | null;

  status: OfferStatus;
  negotiationRound: number;
  revisionRound: number;

  deliveryDeadline?: string | null;
  reviewDeadline?: string | null;

  acceptedAt?: string | null;
  paidAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  refundedAt?: string | null;

  createdAt: string;
  updatedAt: string;

  discussions?: DiscussionRecord[];
  deliverables?: DeliverableRecord[];
  payments?: PaymentRecord[];
  auditLogs?: AuditLogRecord[];
  dispute?: DisputeRecord | null;
  mutualCancel?: MutualCancelRecord | null;
}

// ── Wallet ────────────────────────────────────────────────────────────────────

export interface HoldRecord {
  id: string;
  walletId: string;
  offerId: string;
  amount: number;
  currency: string;
  status: "ACTIVE" | "RELEASED" | "REFUNDED" | "EXPIRED";
  heldAt: string;
  releasedAt?: string | null;
  offer?: Pick<OfferRecord, "id" | "description" | "status" | "brandId" | "creatorId" | "brand" | "creator">;
}

export type WithdrawalStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";

export interface WithdrawalRecord {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  accountHolderName: string;
  accountNumber: string;
  ifsc: string;
  razorpayPayoutId?: string | null;
  status: WithdrawalStatus;
  failureReason?: string | null;
  createdAt: string;
  processedAt?: string | null;
}

export interface InitiateWithdrawalPayload {
  amount: number;
  accountHolderName: string;
  accountNumber: string;
  ifsc: string;
}

export interface WalletRecord {
  id: string;
  userId: string;
  balance: number;
  heldAmount: number;
  currency: string;
  holds?: HoldRecord[];
  recentPayments?: PaymentRecord[];
  recentWithdrawals?: WithdrawalRecord[];
}

// ── Request / response payloads ───────────────────────────────────────────────

export interface CreateOfferPayload {
  creatorId: string;
  initialAmount: number;
  currency?: string;
  description: string;
  deliverableScope?: string;
  deliveryDeadline?: string;
  conversationId?: string;
}

export interface CounterOfferPayload {
  amountOffer: number;
  message?: string;
}

export interface AcceptOfferResponse {
  offerId: string;
  status: OfferStatus;
}

export interface ConsentResponse {
  offerId: string;
  status: OfferStatus;
  brandTotalCost: number;
  netPayout: number;
  brandFeeAmount: number;
  creatorFeeAmount: number;
}

export interface InitiatePaymentResponse {
  razorpayOrderId: string;
  brandTotalCost: number;
  grossAmount: number;
  brandFeeAmount: number;
  netPayout: number;
  currency: string;
  keyId: string;
  paymentId: string;
  alreadyInitiated?: boolean;
}

export interface VerifyPaymentPayload {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface SubmitDeliverablePayload {
  contentLink: string;
  proofOfDelivery?: string;
  notes?: string;
}

export interface RequestRevisionPayload {
  revisionNote: string;
}

export interface RaiseDisputePayload {
  reason: string;
  evidence?: Array<{ type: string; url?: string; content?: string }>;
}

export interface RequestMutualCancelPayload {
  reason?: string;
}

// ── Admin ─────────────────────────────────────────────────────────────────────

export interface AdminDisputeListParams {
  status?: DisputeStatus;
  page?: number;
  limit?: number;
}

export interface AdminDisputeListResponse {
  data: DisputeRecord[];
  meta: { total: number; page: number; limit: number };
}

export interface AdminDisputeDetail extends DisputeRecord {
  offer?: OfferRecord;
}

export interface ResolveDisputePayload {
  outcome: DisputeOutcome;
  resolution: string;
  creatorSharePct?: number;
}

// ── Workspace payout feed ─────────────────────────────────────────────────────

/**
 * Aggregated payout status as seen from the brand workspace.
 * Maps multiple Offer statuses into four user-facing buckets:
 *
 *   SCHEDULED     → ACCEPTED | CONSENT_PENDING | PAYMENT_PENDING
 *   HELD_IN_ESCROW → FUNDS_HELD
 *   AWAITING_REVIEW → UNDER_REVIEW | REVISION_REQUESTED | DISPUTED
 *   PAID          → COMPLETED
 */
export type WorkspacePayoutStatus =
  | "ALL"
  | "SCHEDULED"
  | "HELD_IN_ESCROW"
  | "AWAITING_REVIEW"
  | "PAID";

/**
 * Direction of money movement from the brand's point of view:
 *   HOLD     — funds locked in escrow (active or under review)
 *   OUTBOUND — funds released to creator (completed payout)
 */
export type WorkspacePayoutDirection = "OUTBOUND" | "HOLD";

export interface WorkspacePayoutRecord {
  id: string;
  offerId: string;
  /** First line of the offer description, capped at 70 chars. */
  title: string;
  creatorName: string;
  creatorHandle: string | null;
  creatorAvatarUrl: string | null;
  status: Exclude<WorkspacePayoutStatus, "ALL">;
  direction: WorkspacePayoutDirection;
  /** finalAmount if post-consent, else initialAmount. Always a number. */
  dealValue: number;
  /** brandTotalCost at payment time (0 before payment). */
  brandTotalCost: number;
  /** netPayout at payment time (0 before payment). */
  netPayout: number;
  currency: string;
  dueDate: string | null;
  lastUpdatedAt: string;
  nextAction: string;
  isDisputed: boolean;
  offerUrl: string;
}

export interface WorkspacePayoutsSummary {
  /** Sum of all active OfferHold.amount for this brand. */
  totalEscrowAmount: number;
  scheduledCount: number;
  heldCount: number;
  reviewCount: number;
  paidCount: number;
}

export interface WorkspacePayoutsResponse {
  summary: WorkspacePayoutsSummary;
  payouts: WorkspacePayoutRecord[];
  /** ISO timestamp of the last record — pass as `cursor` to fetch the next page. */
  nextCursor: string | null;
  hasMore: boolean;
}

export interface WorkspacePayoutsParams {
  status?: WorkspacePayoutStatus;
  /** ISO timestamp cursor from a previous response. */
  cursor?: string;
  limit?: number;
  q?: string;
}

// ── Generic envelope ──────────────────────────────────────────────────────────

export type Envelope<T> = {
  data?: T;
  success?: boolean;
  message?: string;
};
