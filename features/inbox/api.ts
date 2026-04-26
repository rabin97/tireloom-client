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

export type ApiMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
  mediaUrls: string[];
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
  // Augmented per-user fields (from the caller's ConversationParticipant row)
  isArchived: boolean;
  isMuted: boolean;
  lastReadAt: string | null;
  unreadCount: number;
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

  // Unwrap NestJS global response envelope { data, ... } if present
  const data = (body as { data?: T } | null)?.data;
  return (data !== undefined ? data : body) as T;
}

// ── Inbox API ──────────────────────────────────────────────────

export async function listConversations(
  token: string,
): Promise<ApiConversation[]> {
  return apiFetch<ApiConversation[]>("/conversations", token);
}

export async function listMessageableUsers(
  token: string,
): Promise<ApiMessageableUser[]> {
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
  return apiFetch<ApiMessage>(
    `/conversations/${conversationId}/messages`,
    token,
    {
      method: "POST",
      body: JSON.stringify({ content, mediaUrls }),
    },
  );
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
