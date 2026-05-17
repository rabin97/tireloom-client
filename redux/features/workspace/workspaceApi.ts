import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/redux/store/api";
import type {
  WorkspaceOverviewResponse,
  WorkspaceActivityResponse,
  CampaignPerformanceResponse,
  WorkspaceNotificationPreferences,
  WorkspaceSettingsResponse,
  Envelope,
} from "./workspaceTypes";
import type { AgencyBrandOnboardingInput } from "@/features/workspace/agency-brand-store";
import type { SystemRole, WorkspaceSummary } from "@/features/auth/types";

/** Auto-refresh interval for the workspace overview (5 minutes in ms). */
const OVERVIEW_POLL_INTERVAL = 5 * 60 * 1000;

function unwrap<T>(res: Envelope<T> | T): T {
  if (res && typeof res === "object" && "data" in (res as Envelope<T>)) {
    return (res as Envelope<T>).data as T;
  }
  return res as T;
}

function parseBudget(value?: string) {
  if (!value?.trim()) return undefined;
  const numeric = Number(value.replace(/[^0-9.]/g, ""));
  return Number.isFinite(numeric) ? numeric : undefined;
}

export type AgencyBrandRelationRecord = {
  id: string;
  agencyProfileId: string;
  brandProfileId: string;
  contractUrl?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  isActive: boolean;
  retainerFee?: number | null;
  commissionPct?: number | null;
  createdAt: string;
  updatedAt: string;
  brandProfile: {
    id: string;
    companyName: string;
    logoUrl?: string | null;
    industry: string[];
    country?: string | null;
  };
};

export type UpdateWorkspaceIdentityInput = {
  role: Extract<SystemRole, "BRAND" | "AGENCY">;
  organizationName: string;
  workspaceName: string;
  workspaceSlug: string;
  workspaceNote?: string;
};

export type UpdateWorkspaceIdentityResponse = {
  id: string;
  workspace?: WorkspaceSummary;
};

export const WorkspaceApi = createApi({
  reducerPath: "workspaceApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "WorkspaceOverview",
    "WorkspaceActivity",
    "CampaignPerformance",
    "AgencyBrands",
    "WorkspaceIdentity",
    "WorkspaceSettings",
  ],
  endpoints: (builder) => ({
    /**
     * Aggregated workspace overview — campaign stats, application totals,
     * and the three health sub-scores (brief quality, budget clarity, approval speed).
     *
     * Polls every 5 minutes automatically while the component is mounted.
     */
    getWorkspaceOverview: builder.query<WorkspaceOverviewResponse, string>({
      query: (workspaceId) => `/workspace/${workspaceId}/overview`,
      transformResponse: (
        res: Envelope<WorkspaceOverviewResponse> | WorkspaceOverviewResponse,
      ) => unwrap(res),
      providesTags: (_r, _e, workspaceId) => [
        { type: "WorkspaceOverview", id: workspaceId },
      ],
      keepUnusedDataFor: OVERVIEW_POLL_INTERVAL / 1000,
    }),

    /**
     * Last 20 workspace activity entries (campaign lifecycle + application events).
     * Polled every 5 minutes while mounted.
     */
    getWorkspaceActivity: builder.query<WorkspaceActivityResponse, string>({
      query: (workspaceId) => `/workspace/${workspaceId}/activity`,
      transformResponse: (
        res: Envelope<WorkspaceActivityResponse> | WorkspaceActivityResponse,
      ) => unwrap(res),
      providesTags: (_r, _e, workspaceId) => [
        { type: "WorkspaceActivity", id: workspaceId },
      ],
      keepUnusedDataFor: OVERVIEW_POLL_INTERVAL / 1000,
    }),

    /**
     * Campaign performance chart data:
     * - Daily application time-series for the last `days` days
     * - Per-campaign summary (top 10 by volume)
     */
    getCampaignPerformance: builder.query<
      CampaignPerformanceResponse,
      { workspaceId: string; days?: number }
    >({
      query: ({ workspaceId, days = 30 }) => ({
        url: `/workspace/${workspaceId}/campaign-performance`,
        params: { days },
      }),
      transformResponse: (
        res:
          | Envelope<CampaignPerformanceResponse>
          | CampaignPerformanceResponse,
      ) => unwrap(res),
      providesTags: (_r, _e, { workspaceId }) => [
        { type: "CampaignPerformance", id: workspaceId },
      ],
      keepUnusedDataFor: OVERVIEW_POLL_INTERVAL / 1000,
    }),

    onboardAgencyBrand: builder.mutation<
      AgencyBrandRelationRecord,
      AgencyBrandOnboardingInput
    >({
      query: (payload) => ({
        url: "/agency/me/brands",
        method: "POST",
        body: {
          companyName: payload.companyName,
          websiteUrl: payload.websiteUrl || undefined,
          industry: payload.industry,
          country: payload.country || undefined,
          operatingIn: payload.operatingIn,
          targetNiches: payload.targetNiches,
          preferredPlatforms: payload.preferredPlatforms,
          avgCampaignBudget: parseBudget(payload.avgCampaignBudget),
        },
      }),
      transformResponse: (
        res: Envelope<AgencyBrandRelationRecord> | AgencyBrandRelationRecord,
      ) => unwrap(res),
      invalidatesTags: ["AgencyBrands"],
    }),

    updateWorkspaceIdentity: builder.mutation<
      UpdateWorkspaceIdentityResponse,
      UpdateWorkspaceIdentityInput
    >({
      query: ({
        role,
        organizationName,
        workspaceName,
        workspaceSlug,
        workspaceNote,
      }) => ({
        url: role === "AGENCY" ? "/user/onboard/agency" : "/user/onboard/brand",
        method: "PUT",
        body: {
          ...(role === "AGENCY"
            ? { agencyName: organizationName }
            : { companyName: organizationName }),
          description: workspaceNote?.trim() || undefined,
          workspaceName: workspaceName.trim(),
          workspaceSlug,
        },
      }),
      transformResponse: (
        res:
          | Envelope<UpdateWorkspaceIdentityResponse>
          | UpdateWorkspaceIdentityResponse,
      ) => unwrap(res),
      invalidatesTags: ["WorkspaceIdentity", "WorkspaceOverview"],
    }),

    getWorkspaceSettings: builder.query<WorkspaceSettingsResponse, string>({
      query: (workspaceId) => `/workspace/${workspaceId}/settings`,
      transformResponse: (
        res: Envelope<WorkspaceSettingsResponse> | WorkspaceSettingsResponse,
      ) => unwrap(res),
      providesTags: (_r, _e, workspaceId) => [
        { type: "WorkspaceSettings", id: workspaceId },
      ],
    }),

    updateWorkspaceSettings: builder.mutation<
      WorkspaceSettingsResponse,
      {
        workspaceId: string;
        notificationPreferences: WorkspaceNotificationPreferences;
      }
    >({
      query: ({ workspaceId, notificationPreferences }) => ({
        url: `/workspace/${workspaceId}/settings`,
        method: "PATCH",
        body: { notificationPreferences },
      }),
      transformResponse: (
        res: Envelope<WorkspaceSettingsResponse> | WorkspaceSettingsResponse,
      ) => unwrap(res),
      invalidatesTags: (_r, _e, { workspaceId }) => [
        { type: "WorkspaceSettings", id: workspaceId },
      ],
    }),
  }),
});

export const {
  useGetWorkspaceOverviewQuery,
  useGetWorkspaceActivityQuery,
  useGetCampaignPerformanceQuery,
  useOnboardAgencyBrandMutation,
  useUpdateWorkspaceIdentityMutation,
  useGetWorkspaceSettingsQuery,
  useUpdateWorkspaceSettingsMutation,
} = WorkspaceApi;

export { OVERVIEW_POLL_INTERVAL };
