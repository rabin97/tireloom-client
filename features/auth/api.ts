import {
  API_BASE_URL,
  SIGNUP_DISABLED_ROLE_MESSAGE,
  isSignupRoleAllowed,
} from "@/features/auth/constants";
import type {
  ApiEnvelope,
  ApiErrorShape,
  AuthSession,
  CurrentUser,
  CreatorOnboardingResult,
  OrganizationOnboardingResult,
  RegisterResult,
  RegistrationMagicLinkVerificationResult,
} from "@/features/auth/types";

type RequestOptions = RequestInit & {
  token?: string;
  unwrapEnvelope?: boolean;
};

function getApiBaseUrl() {
  if (typeof window !== "undefined") {
    return API_BASE_URL;
  }

  const upstream =
    process.env.NODE_ENV === "production"
      ? process.env.API_URL
      : process.env.DEV_API_URL || process.env.API_URL;

  if (upstream) return `${upstream}/api/v1`;

  const appBaseUrl = process.env.NEXT_PUBLIC_APP_URL
    ? process.env.NEXT_PUBLIC_APP_URL
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.NODE_ENV !== "production"
        ? "http://localhost:3000"
        : undefined;

  return appBaseUrl ? `${appBaseUrl}/api/v1` : API_BASE_URL;
}

export class ApiError extends Error {
  statusCode: number;
  fieldErrors?: Record<string, string>;

  constructor({ message, statusCode, fieldErrors }: ApiErrorShape) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(path: string, options: RequestOptions = {}) {
  const { token, unwrapEnvelope = true, headers, ...rest } = options;

  let response: Response;

  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...rest,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(token && typeof window === "undefined"
          ? { Authorization: `Bearer ${token}` }
          : {}),
        ...headers,
      },
    });
  } catch {
    throw new ApiError({
      statusCode: 0,
      message:
        "We could not complete your request right now. Please try again.",
    });
  }

  const payload = (await response.json().catch(() => null)) as
    | ApiEnvelope<T>
    | T
    | null;

  if (!response.ok) {
    const envelope = payload as ApiEnvelope<unknown> | null;
    const genericMessage =
      response.status >= 500
        ? "We could not complete your request right now. Please try again."
        : undefined;

    throw new ApiError({
      statusCode: response.status,
      message:
        genericMessage ||
        envelope?.message ||
        response.statusText ||
        "Something went wrong while talking to the server.",
      fieldErrors: envelope?.errors ?? undefined,
    });
  }

  if (!unwrapEnvelope) {
    return payload as T;
  }

  return (payload as ApiEnvelope<T>).data as T;
}

export function registerUser(payload: {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
  systemRole: string;
  acceptTermsAndConditions: boolean;
}) {
  if (!isSignupRoleAllowed(payload.systemRole)) {
    throw new ApiError({
      statusCode: 403,
      message: SIGNUP_DISABLED_ROLE_MESSAGE,
      fieldErrors: {
        systemRole: SIGNUP_DISABLED_ROLE_MESSAGE,
      },
    });
  }

  return request<RegisterResult>("/user/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function signIn(payload: { email: string; password: string }) {
  return request<AuthSession>("/auth/sign-in", {
    method: "POST",
    body: JSON.stringify(payload),
    unwrapEnvelope: false,
  });
}

export function verifyRegistrationMagicLink(payload: { token: string }) {
  return request<RegistrationMagicLinkVerificationResult>(
    "/auth/registration-magic-link/verify",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function requestForgotPasswordLink(payload: { email: string }) {
  return request<{ message: string }>("/auth/forgot-password/request", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function confirmForgotPassword(payload: {
  token: string;
  newPassword: string;
}) {
  return request<{ updated: boolean }>("/auth/forgot-password/confirm", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchCurrentUser(token: string) {
  return request<CurrentUser>("/user/me", {
    method: "GET",
    token,
  });
}

export function updateCurrentUser(
  token: string,
  payload: {
    firstName?: string;
    lastName?: string;
  },
) {
  return request<Pick<CurrentUser, "id" | "firstName" | "lastName">>(
    "/user/me",
    {
      method: "PATCH",
      token,
      body: JSON.stringify(payload),
    },
  );
}

export function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
}) {
  return request<{ changed: boolean }>("/auth/password", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function closeCurrentUserAccount() {
  return request<{ id: string; isTrash: boolean; deletedAt: string | null }>(
    "/user/me",
    {
      method: "DELETE",
    },
  );
}

export function onboardCreator(
  token: string,
  payload: Record<string, unknown>,
) {
  return request<CreatorOnboardingResult>("/user/onboard/creator", {
    method: "PUT",
    token,
    body: JSON.stringify(payload),
  });
}

export function onboardBrand(token: string, payload: Record<string, unknown>) {
  return request<OrganizationOnboardingResult>("/user/onboard/brand", {
    method: "PUT",
    token,
    body: JSON.stringify(payload),
  });
}

export function onboardAgency(token: string, payload: Record<string, unknown>) {
  return request<OrganizationOnboardingResult>("/user/onboard/agency", {
    method: "PUT",
    token,
    body: JSON.stringify(payload),
  });
}
