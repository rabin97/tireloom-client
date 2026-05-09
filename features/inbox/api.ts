import { ApiError } from "@/features/auth/api";

// ── Server-shaped types ────────────────────────────────────────

export type ApiUser = {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  createdAt?: string;
  avatarUrl: string | null;
  systemRole: string;
  creatorProfile?: { tagline?: string | null; careerTier?: string | null; city?: string | null; country?: string | null } | null;
  brandProfile?: { companyName?: string | null; tagline?: string | null } | null;
  agencyProfile?: { agencyName?: string | null; tagline?: string | null } | null;
};

export type ApiMessageableUser = ApiUser;

export type ApiMessageSender = Pick<
  ApiUser,
  "id" | "firstName" | "lastName" | "username" | "avatarUrl"
>;

export type MessageType = "TEXT" | "OFFER_CARD" | "DELIVERY_CARD";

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

export type ApiOfferSnapshot = {
  id: string;
  status: OfferStatus;
  initialAmount: string;
  finalAmount: string | null;
  currency: string;
  description: string;
  deliverableScope: string | null;
  negotiationRound: number;
  revisionRound: number;
  deliveryDeadline: string | null;
  reviewDeadline: string | null;
  brandFeeAmount: string | null;
  creatorFeeAmount: string | null;
  brandTotalCost: string | null;
  netPayout: string | null;
  brandId: string;
  creatorId: string;
  conversationId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ApiMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
  mediaUrls: string[];
  messageType: MessageType;
  offerId: string | null;
  offer: ApiOfferSnapshot | null;
  isRead: boolean;
  deliveredAt?: string | null;
  readAt: string | null;
  isDeleted: boolean;
  createdAt: string;
  sender: ApiMessageSender;
};

export type ApiParticipant = {
  id: string;
  conversationId: string;
  userId: string;
  joinedAt: string;
  lastReadAt: string | null;
  isArchived: boolean;
  isMuted: boolean;
  user: ApiUser;
};

export type ApiConversation = {
  id: string;
  lastMessageAt: string | null;
  dealId: string | null;
  campaignId: string | null;
  createdAt: string;
  participants: ApiParticipant[];
  messages: ApiMessage[];
  isArchived: boolean;
  isMuted: boolean;
  lastReadAt: string | null;
  unreadCount: number;
};

export type ApiConversationSummaryItem = {
  id: string;
  unreadCount: number;
  lastMessageAt: string | null;
  lastActivityAt: string;
  lastMessagePreview: string;
  isArchived: boolean;
  isMuted: boolean;
  lastReadAt: string | null;
  lastMessage: Pick<
    ApiMessage,
    | "id"
    | "content"
    | "messageType"
    | "senderId"
    | "receiverId"
    | "isRead"
    | "deliveredAt"
    | "readAt"
    | "createdAt"
  > | null;
};

export type ApiConversationSummary = {
  totalUnread: number;
  conversations: ApiConversationSummaryItem[];
};

// ── Offer payload types ────────────────────────────────────────

export type CreateOfferPayload = {
  creatorId: string;
  initialAmount: number;
  currency: "INR" | "USD";
  description: string;
  deliverableScope?: string;
  deliveryDeadlineDays?: number;
  conversationId?: string;
};

export type NegotiateOfferPayload = {
  amountOffer: number;
  message?: string;
};

export type SubmitDeliverablePayload = {
  contentLink: string;
  proofOfDelivery?: string;
  notes?: string;
};

export type RequestRevisionPayload = {
  revisionNote: string;
};

// ── HTTP client ────────────────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`/api/v1${path}`, {
      ...options,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers as Record<string, string> | undefined),
      },
    });
  } catch {
    throw new ApiError({
      statusCode: 0,
      message: "Network request failed. Please check your connection.",
    });
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError({
      statusCode: response.status,
      message:
        (body as { message?: string } | null)?.message ??
        "Something went wrong.",
    });
  }

  const data = (body as { data?: T } | null)?.data;
  return (data !== undefined ? data : body) as T;
}

// ── Inbox API ──────────────────────────────────────────────────

export async function listConversations(): Promise<ApiConversation[]> {
  return apiFetch<ApiConversation[]>("/conversations");
}

export async function listMessageableUsers(): Promise<ApiMessageableUser[]> {
  return apiFetch<ApiMessageableUser[]>("/conversations/people");
}

export async function createOrGetConversation(
  participantId: string,
): Promise<ApiConversation> {
  return apiFetch<ApiConversation>("/conversations", {
    method: "POST",
    body: JSON.stringify({ participantId }),
  });
}

export async function getMessages(
  conversationId: string,
  /** ID of the oldest message already loaded; pass to fetch the previous page. */
  cursorMessageId?: string,
  limit = 50,
): Promise<ApiMessage[]> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursorMessageId) params.set("cursor", cursorMessageId);
  return apiFetch<ApiMessage[]>(
    `/conversations/${conversationId}/messages?${params}`,
  );
}

export async function sendMessageHttp(
  conversationId: string,
  content: string,
  mediaUrls?: string[],
): Promise<ApiMessage> {
  return apiFetch<ApiMessage>(`/conversations/${conversationId}/messages`, {
    method: "POST",
    body: JSON.stringify({ content, mediaUrls }),
  });
}

export async function archiveConversation(
  conversationId: string,
  archived: boolean,
): Promise<void> {
  await apiFetch<void>(`/conversations/${conversationId}/archive`, {
    method: "PATCH",
    body: JSON.stringify({ archived }),
  });
}

export async function muteConversation(
  conversationId: string,
  muted: boolean,
): Promise<void> {
  await apiFetch<void>(`/conversations/${conversationId}/mute`, {
    method: "PATCH",
    body: JSON.stringify({ muted }),
  });
}

export async function markReadHttp(
  conversationId: string,
): Promise<void> {
  await apiFetch<void>(`/conversations/${conversationId}/read`, {
    method: "PATCH",
  });
}

// ── Offer API (called from inbox) ──────────────────────────────

export async function createOfferFromInbox(
  payload: CreateOfferPayload,
): Promise<ApiOfferSnapshot> {
  return apiFetch<ApiOfferSnapshot>("/offers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getOfferById(
  offerId: string,
): Promise<ApiOfferSnapshot> {
  return apiFetch<ApiOfferSnapshot>(`/offers/${offerId}`);
}

export async function negotiateOffer(
  offerId: string,
  payload: NegotiateOfferPayload,
): Promise<{ offer: ApiOfferSnapshot }> {
  return apiFetch<{ offer: ApiOfferSnapshot }>(`/offers/${offerId}/negotiate`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function acceptOffer(
  offerId: string,
): Promise<{ offer: ApiOfferSnapshot }> {
  return apiFetch<{ offer: ApiOfferSnapshot }>(`/offers/${offerId}/accept`, {
    method: "POST",
  });
}

export async function submitDeliverable(
  offerId: string,
  payload: SubmitDeliverablePayload,
): Promise<unknown> {
  return apiFetch<unknown>(`/offers/${offerId}/deliverables/submit`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function approveDeliverable(
  offerId: string,
): Promise<unknown> {
  return apiFetch<unknown>(`/offers/${offerId}/deliverables/approve`, {
    method: "POST",
  });
}

export async function requestRevision(
  offerId: string,
  payload: RequestRevisionPayload,
): Promise<unknown> {
  return apiFetch<unknown>(`/offers/${offerId}/deliverables/revision`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
