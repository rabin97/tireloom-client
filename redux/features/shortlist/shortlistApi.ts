import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/redux/store/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type CreatorShortlistStatus =
  | "PRIORITY"
  | "NEGOTIATING"
  | "AWAITING_BRIEF"
  | "BACKUP";

export type ShortlistFitLevel = "HIGH" | "STRONG" | "WATCH";

export type ShortlistStatus = "ACTIVE" | "ARCHIVED";

export interface CriteriaWeights {
  nicheMatch?: number;
  formatMatch?: number;
  audienceMatch?: number;
  locationFit?: number;
  budgetFit?: number;
  engagementRate?: number;
  followerRange?: number;
  proofScore?: number;
  responseSignal?: number;
  platformMatch?: number;
}

export interface SignalBreakdown {
  nicheMatch: number;
  formatMatch: number;
  audienceMatch: number;
  locationFit: number;
  budgetFit: number;
  engagementRate: number;
  followerRange: number;
  proofScore: number;
  responseSignal: number;
  platformMatch: number;
}

export interface ShortlistCreatorProfile {
  id: string;
  avatarUrl?: string | null;
  coverImageUrl?: string | null;
  country?: string | null;
  niches: string[];
  avgEngagementRate?: number | null;
  totalFollowers?: number | null;
  minRate?: number | null;
  maxRate?: number | null;
  responseRate?: number | null;
  primaryPlatform?: string | null;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    avatarUrl?: string | null;
    coverImageUrl?: string | null;
  };
  socialProfiles: {
    platform: string;
    handle: string;
    followersCount?: number | null;
  }[];
}

export interface ShortlistEntry {
  id: string;
  shortlistId: string;
  influencerId: string;
  matchScore: number;
  audienceMatch: number;
  fitLevel: ShortlistFitLevel;
  matchReason: string | null;
  shortlistStatus: CreatorShortlistStatus;
  notes: string | null;
  lastContactAt: string | null;
  signalBreakdown: SignalBreakdown | null;
  creatorProfile: ShortlistCreatorProfile;
  createdAt: string;
  updatedAt: string;
}

export interface ShortlistCampaign {
  id: string;
  title: string;
  slug: string;
  categories: string[];
}

export interface CreatorShortlist {
  id: string;
  workspaceId: string;
  campaignId: string;
  campaign: ShortlistCampaign;
  status: ShortlistStatus;
  generatedAt: string;
  criteriaWeights: CriteriaWeights | null;
  shareToken?: string | null;
  shareTokenExpiresAt?: string | null;
  entries: ShortlistEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface ShortlistSummary {
  id: string;
  workspaceId: string;
  campaignId: string;
  campaign: { id: string; title: string; slug: string };
  status: ShortlistStatus;
  generatedAt: string;
  _count: { entries: number };
}

// ─── Request payloads ─────────────────────────────────────────────────────────

export interface GenerateShortlistPayload {
  campaignId: string;
  criteriaWeights?: CriteriaWeights;
  maxResults?: number;
}

export interface UpdateEntryStatusPayload {
  shortlistId: string;
  entryId: string;
  shortlistStatus: CreatorShortlistStatus;
  notes?: string;
}

export interface ShareShortlistPayload {
  shortlistId: string;
}

export interface ShareShortlistResponse {
  shareToken: string;
  expiresAt: string;
}

// ─── API slice ────────────────────────────────────────────────────────────────

export const ShortlistApi = createApi({
  reducerPath: "shortlistApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Shortlist", "ShortlistEntry"],
  endpoints: (builder) => ({

    // POST /shortlists/generate
    generateShortlist: builder.mutation<CreatorShortlist, GenerateShortlistPayload>({
      query: (body) => ({
        url: "/shortlists/generate",
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _err, { campaignId }) => [
        { type: "Shortlist", id: campaignId },
        "Shortlist",
      ],
    }),

    // GET /shortlists/:id
    getShortlist: builder.query<CreatorShortlist, string>({
      query: (id) => `/shortlists/${id}`,
      providesTags: (_result, _err, id) => [{ type: "Shortlist", id }],
    }),

    // GET /shortlists?workspaceId=&campaignId=
    listShortlists: builder.query<
      ShortlistSummary[],
      { workspaceId: string; campaignId?: string }
    >({
      query: ({ workspaceId, campaignId }) => ({
        url: "/shortlists",
        params: { workspaceId, ...(campaignId ? { campaignId } : {}) },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Shortlist" as const, id })),
              { type: "Shortlist", id: "LIST" },
            ]
          : [{ type: "Shortlist", id: "LIST" }],
    }),

    // PATCH /shortlists/:id/entries/:entryId
    updateCreatorStatus: builder.mutation<ShortlistEntry, UpdateEntryStatusPayload>({
      query: ({ shortlistId, entryId, ...body }) => ({
        url: `/shortlists/${shortlistId}/entries/${entryId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _err, { shortlistId }) => [
        { type: "Shortlist", id: shortlistId },
      ],
    }),

    // POST /shortlists/:id/share
    shareShortlist: builder.mutation<ShareShortlistResponse, ShareShortlistPayload>({
      query: ({ shortlistId }) => ({
        url: `/shortlists/${shortlistId}/share`,
        method: "POST",
      }),
      invalidatesTags: (_result, _err, { shortlistId }) => [
        { type: "Shortlist", id: shortlistId },
      ],
    }),

    // GET /shortlists/shared/:token (public, no auth)
    getSharedShortlist: builder.query<CreatorShortlist, string>({
      query: (token) => `/shortlists/shared/${token}`,
    }),
  }),
});

export const {
  useGenerateShortlistMutation,
  useGetShortlistQuery,
  useListShortlistsQuery,
  useUpdateCreatorStatusMutation,
  useShareShortlistMutation,
  useGetSharedShortlistQuery,
} = ShortlistApi;
