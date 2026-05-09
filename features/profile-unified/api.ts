import { ApiError } from "@/features/auth/api";
import { API_BASE_URL } from "@/features/auth/constants";
import type { ApiEnvelope } from "@/features/auth/types";
import type {
  ProfileApiResponse,
  ProfileSummaryApiResponse,
} from "@/features/profile-unified/types";

export type ProfileViewQuery = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  postId?: string;
};

function buildProfileQuery(query?: ProfileViewQuery) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query ?? {})) {
    if (typeof value === "string" && value.trim()) {
      params.set(key, value.trim());
    }
  }

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}

function getApiBaseUrl() {
  if (typeof window !== "undefined") {
    return API_BASE_URL;
  }

  const upstream =
    process.env.NODE_ENV === "production"
      ? process.env.API_URL
      : process.env.DEV_API_URL || process.env.API_URL;

  return upstream ? `${upstream}/api/v1` : API_BASE_URL;
}

async function request<T>(
  path: string,
  token?: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...options,
      cache: "no-store",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(token && typeof window === "undefined"
          ? { Authorization: `Bearer ${token}` }
          : {}),
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError({
      statusCode: 0,
      message: "We could not reach the profile service. Please try again.",
    });
  }

  const payload = (await response.json().catch(() => null)) as
    | ApiEnvelope<T>
    | null;

  if (!response.ok) {
    throw new ApiError({
      statusCode: response.status,
      message:
        payload?.message ??
        response.statusText ??
        "We could not load this profile right now.",
      fieldErrors: payload?.errors ?? undefined,
    });
  }

  return payload?.data as T;
}

export function getUnifiedProfile(
  token: string,
  username: string,
  query?: ProfileViewQuery,
) {
  const encodedUsername = encodeURIComponent(username);
  return request<ProfileApiResponse>(
    `/profiles/${encodedUsername}${buildProfileQuery(query)}`,
    token,
  );
}

export function getUnifiedProfileSummary(token: string, username: string) {
  return request<ProfileSummaryApiResponse>(
    `/profiles/${encodeURIComponent(username)}/summary`,
    token,
  );
}
