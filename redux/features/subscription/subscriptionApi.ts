import { createApi } from "@reduxjs/toolkit/query/react";

import { baseQueryWithReauth, publicBaseQuery } from "@/redux/store/api";
import type {
  MySubscription,
  ConfirmSubscriptionCheckoutPayload,
  PlanListResponse,
  SubscriptionCheckoutResponse,
  SubscriptionTier,
} from "./subscriptionTypes";

type Envelope<T> = { data?: T };

function unwrap<T>(res: Envelope<T> | T): T {
  if (res && typeof res === "object" && "data" in (res as Envelope<T>) && (res as Envelope<T>).data !== undefined) {
    return (res as Envelope<T>).data as T;
  }
  return res as T;
}

export const SubscriptionPlansApi = createApi({
  reducerPath: "subscriptionPlansApi",
  baseQuery: publicBaseQuery,
  endpoints: (builder) => ({
    listPlans: builder.query<PlanListResponse, void>({
      query: () => "/subscription/plans",
      transformResponse: (res: Envelope<PlanListResponse> | PlanListResponse) => unwrap(res),
    }),
  }),
});

export const SubscriptionApi = createApi({
  reducerPath: "subscriptionApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Subscription"],
  endpoints: (builder) => ({
    getMySubscription: builder.query<MySubscription, void>({
      query: () => "/subscription/me",
      transformResponse: (res: Envelope<MySubscription> | MySubscription) => unwrap(res),
      providesTags: ["Subscription"],
    }),
    initiateSubscriptionCheckout: builder.mutation<
      SubscriptionCheckoutResponse,
      { tier: SubscriptionTier }
    >({
      query: (body) => ({
        url: "/subscription/checkout",
        method: "POST",
        body,
      }),
      transformResponse: (
        res: Envelope<SubscriptionCheckoutResponse> | SubscriptionCheckoutResponse,
      ) => unwrap(res),
    }),
    cancelSubscription: builder.mutation<MySubscription, void>({
      query: () => ({
        url: "/subscription/cancel",
        method: "POST",
      }),
      transformResponse: (res: Envelope<MySubscription> | MySubscription) => unwrap(res),
      invalidatesTags: ["Subscription"],
    }),
    confirmSubscriptionCheckout: builder.mutation<
      MySubscription,
      ConfirmSubscriptionCheckoutPayload
    >({
      query: (body) => ({
        url: "/subscription/checkout/confirm",
        method: "POST",
        body,
      }),
      transformResponse: (res: Envelope<MySubscription> | MySubscription) => unwrap(res),
      invalidatesTags: ["Subscription"],
    }),
  }),
});

export const { useListPlansQuery } = SubscriptionPlansApi;

export const {
  useConfirmSubscriptionCheckoutMutation,
  useCancelSubscriptionMutation,
  useGetMySubscriptionQuery,
  useInitiateSubscriptionCheckoutMutation,
} = SubscriptionApi;
