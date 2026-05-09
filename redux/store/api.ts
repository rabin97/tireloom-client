import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { getClientId, getCsrfToken } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Base query — routes through the Next.js /api/v1 proxy so the GCP
// Cloud Run URL is NEVER exposed in the client bundle.
// ---------------------------------------------------------------------------
const baseApiQuery = fetchBaseQuery({
  baseUrl: "/api/v1",
  credentials: "include",
  prepareHeaders: async (headers) => {
    headers.set("Content-Type", "application/json");
    headers.set("X-Requested-With", "XMLHttpRequest");
    headers.set("X-Client-ID", getClientId());

    // CSRF protection
    const csrfToken = getCsrfToken();
    if (csrfToken) {
      headers.set("X-CSRF-Token", csrfToken);
    }

    return headers;
  },
});

// ---------------------------------------------------------------------------
// Public query — also routed through the Next.js proxy.
// Do NOT use NEXT_PUBLIC_API_BASE_URL here; that leaks your GCP URL into
// the client bundle. Let the proxy handle the upstream routing instead.
// ---------------------------------------------------------------------------
export const publicBaseQuery = fetchBaseQuery({
  baseUrl: "/api/v1",
});

// ---------------------------------------------------------------------------
// Authenticated query with automatic token refresh
// ---------------------------------------------------------------------------
export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => baseApiQuery(args, api, extraOptions);
