import { createApi } from "@reduxjs/toolkit/query/react";

import type { ApiConversation } from "@/features/inbox/api";
import type { ProfileSummaryApiResponse } from "@/features/profile-unified/types";
import { baseQueryWithReauth } from "@/redux/store/api";

type Envelope<T> = { data?: T };

const INBOX_CONVERSATIONS_TAG = "InboxConversations" as const;

function unwrapEnvelope<T>(res: Envelope<T> | T): T {
  if (res && typeof res === "object" && "data" in res && res.data !== undefined) {
    return res.data;
  }

  return res as T;
}

export const InboxApi = createApi({
  reducerPath: "inboxApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: [INBOX_CONVERSATIONS_TAG],
  endpoints: (builder) => ({
    getInboxConversations: builder.query<ApiConversation[], void>({
      query: () => "/conversations",
      transformResponse: (res: Envelope<ApiConversation[]> | ApiConversation[]) =>
        unwrapEnvelope(res),
      providesTags: [INBOX_CONVERSATIONS_TAG],
    }),
    createInboxConversation: builder.mutation<
      ApiConversation,
      { participantId: string }
    >({
      query: (body) => ({
        url: "/conversations",
        method: "POST",
        body,
      }),
      transformResponse: (res: Envelope<ApiConversation> | ApiConversation) =>
        unwrapEnvelope(res),
      invalidatesTags: [INBOX_CONVERSATIONS_TAG],
    }),
    getInboxRecipientProfile: builder.query<ProfileSummaryApiResponse, string>({
      query: (username) => `/profiles/${encodeURIComponent(username)}/summary`,
      transformResponse: (
        res: Envelope<ProfileSummaryApiResponse> | ProfileSummaryApiResponse,
      ) => unwrapEnvelope(res),
    }),
  }),
});

export const {
  useGetInboxConversationsQuery,
  useCreateInboxConversationMutation,
  useGetInboxRecipientProfileQuery,
} = InboxApi;
