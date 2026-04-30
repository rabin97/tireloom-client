import { API_BASE_URL } from "@/features/auth/constants";
import { ApiError } from "@/features/auth/api";
import type { ApiNotification } from "./types";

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
        (body as { message?: string } | null)?.message ?? "Something went wrong.",
    });
  }

  const data = (body as { data?: T } | null)?.data;
  return (data !== undefined ? data : body) as T;
}

export async function listNotifications(
  token: string,
): Promise<ApiNotification[]> {
  return apiFetch<ApiNotification[]>("/notifications", token);
}

export async function getUnreadCount(
  token: string,
): Promise<number> {
  const res = await apiFetch<{ count: number }>("/notifications/unread-count", token);
  return res.count;
}

export async function markNotificationRead(
  token: string,
  id: string,
): Promise<void> {
  await apiFetch<void>(`/notifications/${id}/read`, token, { method: "PATCH" });
}

export async function markAllNotificationsRead(token: string): Promise<void> {
  await apiFetch<void>("/notifications/read-all", token, { method: "PATCH" });
}
