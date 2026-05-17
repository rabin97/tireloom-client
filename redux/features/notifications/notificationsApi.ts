import { createApi } from "@reduxjs/toolkit/query/react";

import type { ApiNotification } from "@/features/notifications/types";
import { baseQueryWithReauth } from "@/redux/store/api";

type Envelope<T> = { data?: T };

const NOTIFICATIONS_TAG = "Notifications" as const;
const UNREAD_COUNT_TAG = "NotificationUnreadCount" as const;

function unwrapEnvelope<T>(res: Envelope<T> | T): T {
  if (res && typeof res === "object" && "data" in res && res.data !== undefined) {
    return res.data;
  }

  return res as T;
}

export const NotificationsApi = createApi({
  reducerPath: "notificationsApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: [NOTIFICATIONS_TAG, UNREAD_COUNT_TAG],
  endpoints: (builder) => ({
    listNotifications: builder.query<ApiNotification[], void>({
      query: () => "/notifications",
      transformResponse: (
        res: Envelope<ApiNotification[]> | ApiNotification[],
      ) => unwrapEnvelope(res),
      providesTags: [NOTIFICATIONS_TAG],
    }),
    getUnreadNotificationCount: builder.query<number, void>({
      query: () => "/notifications/unread-count",
      transformResponse: (res: Envelope<{ count: number }> | { count: number }) =>
        unwrapEnvelope(res).count,
      providesTags: [UNREAD_COUNT_TAG],
    }),
    markNotificationRead: builder.mutation<void, string>({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: "PATCH",
      }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        const now = new Date().toISOString();
        let wasUnread = false;
        const listPatch = dispatch(
          NotificationsApi.util.updateQueryData(
            "listNotifications",
            undefined,
            (draft) => {
              const notification = draft.find((item) => item.id === id);
              if (notification && !notification.isRead) {
                wasUnread = true;
                notification.isRead = true;
                notification.readAt = now;
              }
            },
          ),
        );
        const countPatch = wasUnread
          ? dispatch(
              NotificationsApi.util.updateQueryData(
                "getUnreadNotificationCount",
                undefined,
                (draft) => Math.max(0, draft - 1),
              ),
            )
          : null;

        try {
          await queryFulfilled;
        } catch {
          listPatch.undo();
          countPatch?.undo();
        }
      },
      invalidatesTags: [NOTIFICATIONS_TAG, UNREAD_COUNT_TAG],
    }),
    markAllNotificationsSeen: builder.mutation<void, void>({
      query: () => ({
        url: "/notifications/seen-all",
        method: "PATCH",
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        // Zero the badge count immediately — no need to wait for the server round-trip.
        const countPatch = dispatch(
          NotificationsApi.util.updateQueryData(
            "getUnreadNotificationCount",
            undefined,
            () => 0,
          ),
        );
        try {
          await queryFulfilled;
        } catch {
          countPatch.undo();
        }
      },
      invalidatesTags: [UNREAD_COUNT_TAG],
    }),
    markAllNotificationsRead: builder.mutation<void, void>({
      query: () => ({
        url: "/notifications/read-all",
        method: "PATCH",
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const now = new Date().toISOString();
        const listPatch = dispatch(
          NotificationsApi.util.updateQueryData(
            "listNotifications",
            undefined,
            (draft) => {
              for (const notification of draft) {
                if (!notification.isRead) {
                  notification.isRead = true;
                  notification.readAt = now;
                }
              }
            },
          ),
        );
        const countPatch = dispatch(
          NotificationsApi.util.updateQueryData(
            "getUnreadNotificationCount",
            undefined,
            () => 0,
          ),
        );

        try {
          await queryFulfilled;
        } catch {
          listPatch.undo();
          countPatch.undo();
        }
      },
      invalidatesTags: [NOTIFICATIONS_TAG, UNREAD_COUNT_TAG],
    }),
  }),
});

export const {
  useGetUnreadNotificationCountQuery,
  useListNotificationsQuery,
  useMarkAllNotificationsSeenMutation,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} = NotificationsApi;
