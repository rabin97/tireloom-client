/**
 * Notification tier constants — must stay in sync with SubscriptionTier
 * enum in the Prisma schema (server/prisma/schema.prisma).
 */
export type NotificationTier = 'FREE' | 'PREMIUM';

/**
 * ApiNotification — shape returned by GET /notifications.
 *
 * Key fields for tier-aware rendering:
 *   requiredTier  — which plan is needed to see the full content.
 *   locked        — true when the current user's plan is below requiredTier.
 *                   When true, title/body already contain the anonymised
 *                   teaser text; metadata is null.
 */
export type ApiNotification = {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string | null;
  actionUrl: string | null;
  metadata: Record<string, unknown> | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;

  /** Minimum subscription tier required to see the full (deanonymized) content. */
  requiredTier: NotificationTier;

  /**
   * true  → user is on a lower plan; title/body are the teaser version and
   *          actionUrl points to /subscription/plans.
   * false → user can see the full notification.
   */
  locked: boolean;
};
