import { API_BASE_URL } from "@/features/auth/constants";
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
  token: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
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

export async function listConversations(token: string): Promise<ApiConversation[]> {
  return apiFetch<ApiConversation[]>("/conversations", token);
}

export async function listMessageableUsers(token: string): Promise<ApiMessageableUser[]> {
  return apiFetch<ApiMessageableUser[]>("/conversations/people", token);
}

export async function createOrGetConversation(
  token: string,
  participantId: string,
): Promise<ApiConversation> {
  return apiFetch<ApiConversation>("/conversations", token, {
    method: "POST",
    body: JSON.stringify({ participantId }),
  });
}

export async function getMessages(
  token: string,
  conversationId: string,
  cursor?: string,
  limit = 50,
): Promise<ApiMessage[]> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set("cursor", cursor);
  return apiFetch<ApiMessage[]>(
    `/conversations/${conversationId}/messages?${params}`,
    token,
  );
}

export async function sendMessageHttp(
  token: string,
  conversationId: string,
  content: string,
  mediaUrls?: string[],
): Promise<ApiMessage> {
  return apiFetch<ApiMessage>(`/conversations/${conversationId}/messages`, token, {
    method: "POST",
    body: JSON.stringify({ content, mediaUrls }),
  });
}

export async function archiveConversation(
  token: string,
  conversationId: string,
  archived: boolean,
): Promise<void> {
  await apiFetch<void>(`/conversations/${conversationId}/archive`, token, {
    method: "PATCH",
    body: JSON.stringify({ archived }),
  });
}

export async function muteConversation(
  token: string,
  conversationId: string,
  muted: boolean,
): Promise<void> {
  await apiFetch<void>(`/conversations/${conversationId}/mute`, token, {
    method: "PATCH",
    body: JSON.stringify({ muted }),
  });
}

export async function markReadHttp(
  token: string,
  conversationId: string,
): Promise<void> {
  await apiFetch<void>(`/conversations/${conversationId}/read`, token, {
    method: "PATCH",
  });
}

// ── Offer API (called from inbox) ──────────────────────────────

export async function createOfferFromInbox(
  token: string,
  payload: CreateOfferPayload,
): Promise<ApiOfferSnapshot> {
  return apiFetch<ApiOfferSnapshot>("/offers", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getOfferById(
  token: string,
  offerId: string,
): Promise<ApiOfferSnapshot> {
  return apiFetch<ApiOfferSnapshot>(`/offers/${offerId}`, token);
}

export async function negotiateOffer(
  token: string,
  offerId: string,
  payload: NegotiateOfferPayload,
): Promise<{ offer: ApiOfferSnapshot }> {
  return apiFetch<{ offer: ApiOfferSnapshot }>(`/offers/${offerId}/negotiate`, token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function acceptOffer(
  token: string,
  offerId: string,
): Promise<{ offer: ApiOfferSnapshot }> {
  return apiFetch<{ offer: ApiOfferSnapshot }>(`/offers/${offerId}/accept`, token, {
    method: "POST",
  });
}

export async function submitDeliverable(
  token: string,
  offerId: string,
  payload: SubmitDeliverablePayload,
): Promise<unknown> {
  return apiFetch<unknown>(`/offers/${offerId}/deliverables`, token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function approveDeliverable(
  token: string,
  offerId: string,
): Promise<unknown> {
  return apiFetch<unknown>(`/offers/${offerId}/deliverables/approve`, token, {
    method: "POST",
  });
}

export async function requestRevision(
  token: string,
  offerId: string,
  payload: RequestRevisionPayload,
): Promise<unknown> {
  return apiFetch<unknown>(`/offers/${offerId}/deliverables/revision`, token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
