import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/redux/store/api";
import type {
  CampaignRecord,
  PaginatedCampaignResult,
  CampaignStatus,
  CreateCampaignPayload,
  UpdateCampaignPayload,
  CampaignApplicationRecord,
} from "./campaignTypes";

type Envelope<T> = { data?: T; success?: boolean; message?: string };

export type CampaignEngagementTogglePayload = {
  id?: string;
  active: boolean;
  count: number;
};

export type CampaignSharePayload = {
  id: string;
  shareCount: number;
};

export type CampaignRepostPayload = Record<string, unknown>;

function unwrapEnvelope<T>(res: Envelope<T> | T): T {
  if (res && typeof res === "object" && "data" in res && res.data !== undefined) {
    return res.data;
  }

  return res as T;
}

export const CampaignApi = createApi({
  reducerPath: "campaignApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Campaign", "WorkspaceCampaigns", "CampaignApplications"],
  endpoints: (builder) => ({
    // ── GET single campaign ────────────────────────────────────────────────
    getCampaign: builder.query<CampaignRecord, string>({
      query: (id) => `/campaigns/${id}`,
      transformResponse: (res: Envelope<CampaignRecord> | CampaignRecord) => {
        if (res && typeof res === "object" && "data" in res && res.data) {
          return res.data;
        }
        return res as CampaignRecord;
      },
      providesTags: (_result, _err, id) => [{ type: "Campaign", id }],
    }),

    // ── GET campaigns for workspace ────────────────────────────────────────
    listWorkspaceCampaigns: builder.query<
      CampaignRecord[],
      { workspaceId: string; status?: CampaignStatus }
    >({
      query: ({ workspaceId, status }) => ({
        url: `/campaigns/workspace/${workspaceId}`,
        params: status ? { status } : undefined,
      }),
      transformResponse: (
        res: Envelope<CampaignRecord[]> | CampaignRecord[],
      ) => {
        if (res && typeof res === "object" && "data" in res && res.data) {
          return res.data;
        }
        return res as CampaignRecord[];
      },
      providesTags: (_result, _err, { workspaceId }) => [
        { type: "WorkspaceCampaigns", id: workspaceId },
      ],
    }),

    searchCampaigns: builder.query<
      PaginatedCampaignResult,
      {
        page?: number;
        limit?: number;
        status?: CampaignStatus;
      }
    >({
      query: ({ page, limit, status }) => ({
        url: "/search/campaigns",
        params: {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(status ? { status } : {}),
        },
      }),
    }),

    // ── CREATE campaign ────────────────────────────────────────────────────
    createCampaign: builder.mutation<CampaignRecord, CreateCampaignPayload>({
      query: (body) => ({
        url: "/campaigns",
        method: "POST",
        body,
      }),
      transformResponse: (res: Envelope<CampaignRecord> | CampaignRecord) => {
        if (res && typeof res === "object" && "data" in res && res.data) {
          return res.data;
        }
        return res as CampaignRecord;
      },
      invalidatesTags: ["WorkspaceCampaigns"],
    }),

    // ── UPDATE campaign ────────────────────────────────────────────────────
    updateCampaign: builder.mutation<
      CampaignRecord,
      { id: string; body: UpdateCampaignPayload }
    >({
      query: ({ id, body }) => ({
        url: `/campaigns/${id}`,
        method: "PATCH",
        body,
      }),
      transformResponse: (res: Envelope<CampaignRecord> | CampaignRecord) => {
        if (res && typeof res === "object" && "data" in res && res.data) {
          return res.data;
        }
        return res as CampaignRecord;
      },
      invalidatesTags: (_result, _err, { id }) => [
        { type: "Campaign", id },
        "WorkspaceCampaigns",
      ],
    }),

    // ── PUBLISH campaign ───────────────────────────────────────────────────
    publishCampaign: builder.mutation<CampaignRecord, string>({
      query: (id) => ({
        url: `/campaigns/${id}/publish`,
        method: "PATCH",
      }),
      transformResponse: (res: Envelope<CampaignRecord> | CampaignRecord) => {
        if (res && typeof res === "object" && "data" in res && res.data) {
          return res.data;
        }
        return res as CampaignRecord;
      },
      invalidatesTags: (_result, _err, id) => [
        { type: "Campaign", id },
        "WorkspaceCampaigns",
      ],
    }),

    // ── ARCHIVE (soft-delete) campaign ─────────────────────────────────────
    archiveCampaign: builder.mutation<void, string>({
      query: (id) => ({
        url: `/campaigns/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _err, id) => [
        { type: "Campaign", id },
        "WorkspaceCampaigns",
      ],
    }),

    toggleCampaignLike: builder.mutation<CampaignEngagementTogglePayload, string>({
      query: (id) => ({
        url: `/campaigns/${id}/like`,
        method: "POST",
      }),
      transformResponse: (
        res:
          | Envelope<CampaignEngagementTogglePayload>
          | CampaignEngagementTogglePayload,
      ) => unwrapEnvelope(res),
      invalidatesTags: (_result, _err, id) => [{ type: "Campaign", id }],
    }),

    shareCampaign: builder.mutation<CampaignSharePayload, string>({
      query: (id) => ({
        url: `/campaigns/${id}/share`,
        method: "POST",
      }),
      transformResponse: (
        res: Envelope<CampaignSharePayload> | CampaignSharePayload,
      ) => unwrapEnvelope(res),
      invalidatesTags: (_result, _err, id) => [{ type: "Campaign", id }],
    }),

    repostCampaign: builder.mutation<CampaignRepostPayload, string>({
      query: (id) => ({
        url: `/campaigns/${id}/repost`,
        method: "POST",
      }),
      transformResponse: (
        res: Envelope<CampaignRepostPayload> | CampaignRepostPayload,
      ) => unwrapEnvelope(res),
      invalidatesTags: (_result, _err, id) => [
        { type: "Campaign", id },
        "WorkspaceCampaigns",
      ],
    }),

    applyToCampaign: builder.mutation<
      CampaignApplicationRecord,
      { campaignId: string; body?: Record<string, unknown> }
    >({
      query: ({ campaignId, body }) => ({
        url: `/campaigns/${campaignId}/applications`,
        method: "POST",
        body: body ?? {},
      }),
      transformResponse: (
        res: Envelope<CampaignApplicationRecord> | CampaignApplicationRecord,
      ) => {
        if (res && typeof res === "object" && "data" in res && res.data) {
          return res.data;
        }
        return res as CampaignApplicationRecord;
      },
      invalidatesTags: (_result, _err, { campaignId }) => [
        { type: "Campaign", id: campaignId },
        { type: "CampaignApplications", id: campaignId },
      ],
    }),

    listCampaignApplications: builder.query<
      CampaignApplicationRecord[],
      string
    >({
      query: (campaignId) => `/campaigns/${campaignId}/applications`,
      transformResponse: (
        res:
          | Envelope<CampaignApplicationRecord[]>
          | CampaignApplicationRecord[],
      ) => {
        if (res && typeof res === "object" && "data" in res && res.data) {
          return res.data;
        }
        return res as CampaignApplicationRecord[];
      },
      providesTags: (_result, _err, campaignId) => [
        { type: "CampaignApplications", id: campaignId },
      ],
    }),

    acceptCampaignApplication: builder.mutation<
      CampaignApplicationRecord,
      { campaignId: string; applicationId: string }
    >({
      query: ({ campaignId, applicationId }) => ({
        url: `/campaigns/${campaignId}/applications/${applicationId}/accept`,
        method: "PATCH",
      }),
      transformResponse: (
        res: Envelope<CampaignApplicationRecord> | CampaignApplicationRecord,
      ) => {
        if (res && typeof res === "object" && "data" in res && res.data) {
          return res.data;
        }
        return res as CampaignApplicationRecord;
      },
      invalidatesTags: (_result, _err, { campaignId }) => [
        { type: "Campaign", id: campaignId },
        { type: "CampaignApplications", id: campaignId },
        "WorkspaceCampaigns",
      ],
    }),

    rejectCampaignApplication: builder.mutation<
      CampaignApplicationRecord,
      { campaignId: string; applicationId: string; notes?: string }
    >({
      query: ({ campaignId, applicationId, notes }) => ({
        url: `/campaigns/${campaignId}/applications/${applicationId}/reject`,
        method: "PATCH",
        body: notes ? { notes } : {},
      }),
      transformResponse: (
        res: Envelope<CampaignApplicationRecord> | CampaignApplicationRecord,
      ) => {
        if (res && typeof res === "object" && "data" in res && res.data) {
          return res.data;
        }
        return res as CampaignApplicationRecord;
      },
      invalidatesTags: (_result, _err, { campaignId }) => [
        { type: "CampaignApplications", id: campaignId },
      ],
    }),
  }),
});

export const {
  useGetCampaignQuery,
  useListWorkspaceCampaignsQuery,
  useSearchCampaignsQuery,
  useCreateCampaignMutation,
  useUpdateCampaignMutation,
  usePublishCampaignMutation,
  useArchiveCampaignMutation,
  useToggleCampaignLikeMutation,
  useShareCampaignMutation,
  useRepostCampaignMutation,
  useApplyToCampaignMutation,
  useListCampaignApplicationsQuery,
  useAcceptCampaignApplicationMutation,
  useRejectCampaignApplicationMutation,
} = CampaignApi;
