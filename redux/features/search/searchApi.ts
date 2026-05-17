import { createApi } from "@reduxjs/toolkit/query/react";

import { baseQueryWithReauth } from "@/redux/store/api";

export type GlobalSearchType =
  | "posts"
  | "creators"
  | "people"
  | "campaigns"
  | "brands";
export type SearchEntityType = Exclude<GlobalSearchType, "people">;

export type GlobalSearchCounts = Record<SearchEntityType, number>;

type SearchEnvelope<T> = { data?: T; success?: boolean; message?: string };

export type GlobalSearchResult = {
  type: SearchEntityType;
  id: string;
  title: string;
  snippet: string | null;
  score: number;
  entity: Record<string, unknown>;
};

export type GlobalSearchResponse = {
  type: SearchEntityType;
  query: string;
  counts: GlobalSearchCounts;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  results: GlobalSearchResult[];
};

export type GlobalSearchQuery = {
  q: string;
  type?: GlobalSearchType;
  page?: number;
  limit?: number;
};

const emptyCounts: GlobalSearchCounts = {
  posts: 0,
  creators: 0,
  campaigns: 0,
  brands: 0,
};

export const emptyGlobalSearchResponse: GlobalSearchResponse = {
  type: "posts",
  query: "",
  counts: emptyCounts,
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 0,
  results: [],
};

function unwrapSearchResponse(
  response: SearchEnvelope<GlobalSearchResponse> | GlobalSearchResponse,
): GlobalSearchResponse {
  if (
    response &&
    typeof response === "object" &&
    "data" in response &&
    response.data
  ) {
    return response.data;
  }

  return response as GlobalSearchResponse;
}

export const SearchApi = createApi({
  reducerPath: "searchApi",
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    globalSearch: builder.query<GlobalSearchResponse, GlobalSearchQuery>({
      keepUnusedDataFor: 20,
      query: ({ q, type = "posts", page = 1, limit = 20 }) => ({
        url: "/search",
        params: { q, type, page, limit },
      }),
      transformResponse: unwrapSearchResponse,
    }),
  }),
});

export const { useGlobalSearchQuery } = SearchApi;
