import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/redux/store/api";
import type {
  OfferRecord,
  CreateOfferPayload,
  CounterOfferPayload,
  AcceptOfferResponse,
  ConsentResponse,
  InitiatePaymentResponse,
  VerifyPaymentPayload,
  DeliverableRecord,
  SubmitDeliverablePayload,
  RequestRevisionPayload,
  RaiseDisputePayload,
  RequestMutualCancelPayload,
  WalletRecord,
  AdminDisputeListParams,
  AdminDisputeListResponse,
  AdminDisputeDetail,
  ResolveDisputePayload,
  Envelope,
  AuditLogRecord,
} from "./offerTypes";

function unwrap<T>(res: Envelope<T> | T): T {
  if (res && typeof res === "object" && "data" in (res as Envelope<T>) && (res as Envelope<T>).data !== undefined) {
    return (res as Envelope<T>).data as T;
  }
  return res as T;
}

export const OfferApi = createApi({
  reducerPath: "offerApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Offer",
    "OfferList",
    "Deliverable",
    "Wallet",
    "AdminDispute",
    "AuditLog",
  ],
  endpoints: (builder) => ({

    // ── Offer CRUD ─────────────────────────────────────────────────────────

    createOffer: builder.mutation<OfferRecord, CreateOfferPayload>({
      query: (body) => ({ url: "/offers", method: "POST", body }),
      transformResponse: (res: Envelope<OfferRecord> | OfferRecord) => unwrap(res),
      invalidatesTags: [{ type: "OfferList", id: "LIST" }],
    }),

    getOffer: builder.query<OfferRecord, string>({
      query: (offerId) => `/offers/${offerId}`,
      transformResponse: (res: Envelope<OfferRecord> | OfferRecord) => unwrap(res),
      providesTags: (_r, _e, offerId) => [{ type: "Offer", id: offerId }],
    }),

    listMyOffers: builder.query<OfferRecord[], { role?: "brand" | "creator"; status?: string } | void>({
      query: (params) => ({
        url: "/offers",
        params: params ?? undefined,
      }),
      transformResponse: (res: Envelope<OfferRecord[]> | OfferRecord[]) => unwrap(res),
      providesTags: [{ type: "OfferList", id: "LIST" }],
    }),

    // ── Lifecycle actions ──────────────────────────────────────────────────

    sendOffer: builder.mutation<OfferRecord, string>({
      query: (offerId) => ({ url: `/offers/${offerId}/send`, method: "POST" }),
      transformResponse: (res: Envelope<OfferRecord> | OfferRecord) => unwrap(res),
      invalidatesTags: (_r, _e, offerId) => [
        { type: "Offer", id: offerId },
        { type: "OfferList", id: "LIST" },
      ],
    }),

    acceptOffer: builder.mutation<AcceptOfferResponse, string>({
      query: (offerId) => ({ url: `/offers/${offerId}/accept`, method: "POST" }),
      transformResponse: (res: Envelope<AcceptOfferResponse> | AcceptOfferResponse) => unwrap(res),
      invalidatesTags: (_r, _e, offerId) => [{ type: "Offer", id: offerId }],
    }),

    counterOffer: builder.mutation<OfferRecord, { offerId: string; body: CounterOfferPayload }>({
      query: ({ offerId, body }) => ({
        url: `/offers/${offerId}/counter`,
        method: "POST",
        body,
      }),
      transformResponse: (res: Envelope<OfferRecord> | OfferRecord) => unwrap(res),
      invalidatesTags: (_r, _e, { offerId }) => [{ type: "Offer", id: offerId }],
    }),

    // ── Consent ────────────────────────────────────────────────────────────

    consentToOffer: builder.mutation<ConsentResponse, string>({
      query: (offerId) => ({ url: `/offers/${offerId}/consent`, method: "POST" }),
      transformResponse: (res: Envelope<ConsentResponse> | ConsentResponse) => unwrap(res),
      invalidatesTags: (_r, _e, offerId) => [{ type: "Offer", id: offerId }],
    }),

    // ── Payment ────────────────────────────────────────────────────────────

    initiatePayment: builder.mutation<InitiatePaymentResponse, string>({
      query: (offerId) => ({
        url: `/offers/${offerId}/payment/initiate`,
        method: "POST",
      }),
      transformResponse: (res: Envelope<InitiatePaymentResponse> | InitiatePaymentResponse) => unwrap(res),
    }),

    verifyPayment: builder.mutation<OfferRecord, { offerId: string; body: VerifyPaymentPayload }>({
      query: ({ offerId, body }) => ({
        url: `/offers/${offerId}/payment/verify`,
        method: "POST",
        body,
      }),
      transformResponse: (res: Envelope<OfferRecord> | OfferRecord) => unwrap(res),
      invalidatesTags: (_r, _e, { offerId }) => [
        { type: "Offer", id: offerId },
        { type: "Wallet", id: "ME" },
      ],
    }),

    // ── Mutual cancel ──────────────────────────────────────────────────────

    requestMutualCancel: builder.mutation<OfferRecord, { offerId: string; body?: RequestMutualCancelPayload }>({
      query: ({ offerId, body }) => ({
        url: `/offers/${offerId}/mutual-cancel/request`,
        method: "POST",
        body: body ?? {},
      }),
      transformResponse: (res: Envelope<OfferRecord> | OfferRecord) => unwrap(res),
      invalidatesTags: (_r, _e, { offerId }) => [{ type: "Offer", id: offerId }],
    }),

    acceptMutualCancel: builder.mutation<OfferRecord, string>({
      query: (offerId) => ({
        url: `/offers/${offerId}/mutual-cancel/accept`,
        method: "POST",
      }),
      transformResponse: (res: Envelope<OfferRecord> | OfferRecord) => unwrap(res),
      invalidatesTags: (_r, _e, offerId) => [
        { type: "Offer", id: offerId },
        { type: "Wallet", id: "ME" },
      ],
    }),

    rejectMutualCancel: builder.mutation<OfferRecord, string>({
      query: (offerId) => ({
        url: `/offers/${offerId}/mutual-cancel/reject`,
        method: "POST",
      }),
      transformResponse: (res: Envelope<OfferRecord> | OfferRecord) => unwrap(res),
      invalidatesTags: (_r, _e, offerId) => [{ type: "Offer", id: offerId }],
    }),

    extendDeadline: builder.mutation<OfferRecord, { offerId: string; deliveryDeadline: string }>({
      query: ({ offerId, deliveryDeadline }) => ({
        url: `/offers/${offerId}/extend-deadline`,
        method: "PATCH",
        body: { deliveryDeadline },
      }),
      transformResponse: (res: Envelope<OfferRecord> | OfferRecord) => unwrap(res),
      invalidatesTags: (_r, _e, { offerId }) => [{ type: "Offer", id: offerId }],
    }),

    // ── Deliverables ───────────────────────────────────────────────────────

    getDeliverables: builder.query<DeliverableRecord[], string>({
      query: (offerId) => `/offers/${offerId}/deliverables`,
      transformResponse: (res: Envelope<DeliverableRecord[]> | DeliverableRecord[]) => unwrap(res),
      providesTags: (_r, _e, offerId) => [{ type: "Deliverable", id: offerId }],
    }),

    submitDeliverable: builder.mutation<DeliverableRecord, { offerId: string; body: SubmitDeliverablePayload }>({
      query: ({ offerId, body }) => ({
        url: `/offers/${offerId}/deliverables/submit`,
        method: "POST",
        body,
      }),
      transformResponse: (res: Envelope<DeliverableRecord> | DeliverableRecord) => unwrap(res),
      invalidatesTags: (_r, _e, { offerId }) => [
        { type: "Deliverable", id: offerId },
        { type: "Offer", id: offerId },
      ],
    }),

    approveDeliverable: builder.mutation<OfferRecord, string>({
      query: (offerId) => ({
        url: `/offers/${offerId}/deliverables/approve`,
        method: "POST",
      }),
      transformResponse: (res: Envelope<OfferRecord> | OfferRecord) => unwrap(res),
      invalidatesTags: (_r, _e, offerId) => [
        { type: "Offer", id: offerId },
        { type: "Deliverable", id: offerId },
        { type: "Wallet", id: "ME" },
      ],
    }),

    requestRevision: builder.mutation<OfferRecord, { offerId: string; body: RequestRevisionPayload }>({
      query: ({ offerId, body }) => ({
        url: `/offers/${offerId}/deliverables/revision`,
        method: "POST",
        body,
      }),
      transformResponse: (res: Envelope<OfferRecord> | OfferRecord) => unwrap(res),
      invalidatesTags: (_r, _e, { offerId }) => [
        { type: "Offer", id: offerId },
        { type: "Deliverable", id: offerId },
      ],
    }),

    raiseDispute: builder.mutation<OfferRecord, { offerId: string; body: RaiseDisputePayload }>({
      query: ({ offerId, body }) => ({
        url: `/offers/${offerId}/deliverables/dispute`,
        method: "POST",
        body,
      }),
      transformResponse: (res: Envelope<OfferRecord> | OfferRecord) => unwrap(res),
      invalidatesTags: (_r, _e, { offerId }) => [{ type: "Offer", id: offerId }],
    }),

    // ── Audit log ──────────────────────────────────────────────────────────

    getOfferAuditLog: builder.query<AuditLogRecord[], string>({
      query: (offerId) => `/offers/${offerId}/audit`,
      transformResponse: (res: Envelope<AuditLogRecord[]> | AuditLogRecord[]) => unwrap(res),
      providesTags: (_r, _e, offerId) => [{ type: "AuditLog", id: offerId }],
    }),

    // ── Wallet ─────────────────────────────────────────────────────────────

    getMyWallet: builder.query<WalletRecord, void>({
      query: () => "/wallet",
      transformResponse: (res: Envelope<WalletRecord> | WalletRecord) => unwrap(res),
      providesTags: [{ type: "Wallet", id: "ME" }],
    }),

    // ── Admin ──────────────────────────────────────────────────────────────

    adminListDisputes: builder.query<AdminDisputeListResponse, AdminDisputeListParams | void>({
      query: (params) => ({
        url: "/admin/offers/disputes",
        params: params ?? undefined,
      }),
      transformResponse: (res: Envelope<AdminDisputeListResponse> | AdminDisputeListResponse) => unwrap(res),
      providesTags: [{ type: "AdminDispute", id: "LIST" }],
    }),

    adminGetDispute: builder.query<AdminDisputeDetail, string>({
      query: (disputeId) => `/admin/offers/disputes/${disputeId}`,
      transformResponse: (res: Envelope<AdminDisputeDetail> | AdminDisputeDetail) => unwrap(res),
      providesTags: (_r, _e, disputeId) => [{ type: "AdminDispute", id: disputeId }],
    }),

    adminMarkUnderReview: builder.mutation<AdminDisputeDetail, string>({
      query: (disputeId) => ({
        url: `/admin/offers/disputes/${disputeId}/review`,
        method: "POST",
      }),
      transformResponse: (res: Envelope<AdminDisputeDetail> | AdminDisputeDetail) => unwrap(res),
      invalidatesTags: (_r, _e, disputeId) => [
        { type: "AdminDispute", id: disputeId },
        { type: "AdminDispute", id: "LIST" },
      ],
    }),

    adminResolveDispute: builder.mutation<AdminDisputeDetail, { disputeId: string; body: ResolveDisputePayload }>({
      query: ({ disputeId, body }) => ({
        url: `/admin/offers/disputes/${disputeId}/resolve`,
        method: "PATCH",
        body,
      }),
      transformResponse: (res: Envelope<AdminDisputeDetail> | AdminDisputeDetail) => unwrap(res),
      invalidatesTags: (_r, _e, { disputeId }) => [
        { type: "AdminDispute", id: disputeId },
        { type: "AdminDispute", id: "LIST" },
      ],
    }),
  }),
});

export const {
  // Offer CRUD
  useCreateOfferMutation,
  useGetOfferQuery,
  useListMyOffersQuery,
  // Lifecycle
  useSendOfferMutation,
  useAcceptOfferMutation,
  useCounterOfferMutation,
  // Consent
  useConsentToOfferMutation,
  // Payment
  useInitiatePaymentMutation,
  useVerifyPaymentMutation,
  // Mutual cancel
  useRequestMutualCancelMutation,
  useAcceptMutualCancelMutation,
  useRejectMutualCancelMutation,
  useExtendDeadlineMutation,
  // Deliverables
  useGetDeliverablesQuery,
  useSubmitDeliverableMutation,
  useApproveDeliverableMutation,
  useRequestRevisionMutation,
  useRaiseDisputeMutation,
  // Audit
  useGetOfferAuditLogQuery,
  // Wallet
  useGetMyWalletQuery,
  // Admin
  useAdminListDisputesQuery,
  useAdminGetDisputeQuery,
  useAdminMarkUnderReviewMutation,
  useAdminResolveDisputeMutation,
} = OfferApi;
