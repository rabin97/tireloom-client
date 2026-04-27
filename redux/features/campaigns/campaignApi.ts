import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '@/redux/store/api';
import type {
  CampaignRecord,
  PaginatedCampaignResult,
  CampaignStatus,
  CreateCampaignPayload,
  UpdateCampaignPayload,
} from './campaignTypes';

type Envelope<T> = { data?: T; success?: boolean; message?: string };

export const CampaignApi = createApi({
  reducerPath: 'campaignApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Campaign', 'WorkspaceCampaigns'],
  endpoints: (builder) => ({
    // ── GET single campaign ────────────────────────────────────────────────
    getCampaign: builder.query<CampaignRecord, string>({
      query: (id) => `/campaigns/${id}`,
      transformResponse: (res: Envelope<CampaignRecord> | CampaignRecord) => {
        if (res && typeof res === 'object' && 'data' in res && res.data) {
          return res.data;
        }
        return res as CampaignRecord;
      },
      providesTags: (_result, _err, id) => [{ type: 'Campaign', id }],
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
        if (res && typeof res === 'object' && 'data' in res && res.data) {
          return res.data;
        }
        return res as CampaignRecord[];
      },
      providesTags: (_result, _err, { workspaceId }) => [
        { type: 'WorkspaceCampaigns', id: workspaceId },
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
        url: '/search/campaigns',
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
        url: '/campaigns',
        method: 'POST',
        body,
      }),
      transformResponse: (res: Envelope<CampaignRecord> | CampaignRecord) => {
        if (res && typeof res === 'object' && 'data' in res && res.data) {
          return res.data;
        }
        return res as CampaignRecord;
      },
      invalidatesTags: ['WorkspaceCampaigns'],
    }),

    // ── UPDATE campaign ────────────────────────────────────────────────────
    updateCampaign: builder.mutation<
      CampaignRecord,
      { id: string; body: UpdateCampaignPayload }
    >({
      query: ({ id, body }) => ({
        url: `/campaigns/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: Envelope<CampaignRecord> | CampaignRecord) => {
        if (res && typeof res === 'object' && 'data' in res && res.data) {
          return res.data;
        }
        return res as CampaignRecord;
      },
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Campaign', id },
        'WorkspaceCampaigns',
      ],
    }),

    // ── PUBLISH campaign ───────────────────────────────────────────────────
    publishCampaign: builder.mutation<CampaignRecord, string>({
      query: (id) => ({
        url: `/campaigns/${id}/publish`,
        method: 'PATCH',
      }),
      transformResponse: (res: Envelope<CampaignRecord> | CampaignRecord) => {
        if (res && typeof res === 'object' && 'data' in res && res.data) {
          return res.data;
        }
        return res as CampaignRecord;
      },
      invalidatesTags: (_result, _err, id) => [
        { type: 'Campaign', id },
        'WorkspaceCampaigns',
      ],
    }),

    // ── ARCHIVE (soft-delete) campaign ─────────────────────────────────────
    archiveCampaign: builder.mutation<void, string>({
      query: (id) => ({
        url: `/campaigns/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _err, id) => [
        { type: 'Campaign', id },
        'WorkspaceCampaigns',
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
} = CampaignApi;
