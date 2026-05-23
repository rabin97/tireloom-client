import { createApi } from '@reduxjs/toolkit/query/react';
import type { JSONContent } from '@tiptap/core';
import type { DiscoverPost } from '@/features/discover/data';
import type { DiscoverFeedPage } from '@/features/discover/feed';
import { normalizeServerPost, parseDiscoverFeedPayload } from '@/features/discover/feed';
import { baseQueryWithReauth } from '@/redux/store/api';

type Envelope<T> = { data?: T };
type DiscoverFeedTag = 'DiscoverFeed' | 'DiscoverInsights';

const DISCOVER_FEED_TAG: DiscoverFeedTag = 'DiscoverFeed';
const DISCOVER_INSIGHTS_TAG: DiscoverFeedTag = 'DiscoverInsights';
export const DISCOVER_FEED_PAGE_SIZE = 10;

export type DiscoverPostServerDto = Record<string, unknown>;
export type DiscoverFeedQueryArgs = {
  cursor?: string;
  creator?: string;
  limit?: number;
};

export type DiscoverInsightsQueryArgs = {
  postLimit?: number;
  peopleLimit?: number;
};

export type DiscoverTrendingPost = {
  id: string;
  slug?: string;
  title: string;
  description: string;
  body: string | null;
  mediaKind: DiscoverPost['mediaKind'];
  mediaTitle: string | null;
  mediaUrl: string | null;
  actorId: string;
  actorHandle: string;
  actorName: string;
  role: DiscoverPost['role'];
  actorIsPremium?: boolean;
  authorIsPremium?: boolean;
  isPremium?: boolean;
  authorAvatarUrl: string | null;
  avatarUrl: string | null;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  repostCount: number;
  trendingScore: number;
};

export type DiscoverSuggestedPerson = {
  actorId: string;
  handle: string;
  name: string;
  tagline: string;
  role: Extract<DiscoverPost['role'], 'CREATOR' | 'BRAND' | 'AGENCY'>;
  avatarUrl: string | null;
  actorIsPremium?: boolean;
  authorIsPremium?: boolean;
  isPremium?: boolean;
  metricLabel: string;
  metricValue: string;
  trendingScore: number;
  isFollowing: boolean;
};

export type DiscoverInsightsPayload = {
  trendingPosts: DiscoverTrendingPost[];
  peopleToFollow: DiscoverSuggestedPerson[];
  lastRefreshedAt: string | null;
  cacheTtlSeconds: number;
  windowDays: number;
};

export type CreateDiscoverPostInput = {
  title?: string;
  body: string;
  bodyJson?: JSONContent;
  formatLabel: string;
  format?: string;
  typeLabel?: string;
  tone?: string;
  location?: string;
  signalActionLabel?: string;
  mediaKind?: string;
  mediaTitle?: string;
  mediaMeta?: string;
  mediaMetric?: string;
  mediaAspectRatio?: string;
  mediaKey?: string;
  mediaUrl?: string;
  highlights?: string[];
  tags?: string[];
  modes?: string[];
};

export type CreatePresignedUploadInput = {
  fileName: string;
  contentType: string;
  contentLength: number;
  mediaKind?: string;
};

export type TogglePostEngagementPayload = {
  id?: string;
  active: boolean;
  count: number;
};

export type SharePostPayload = {
  id: string;
  shareCount: number;
  alreadyShared?: boolean;
};

export type DeletePostPayload = {
  id: string;
};

export type RepostKind = 'SIMPLE' | 'QUOTE';

export type RepostPostInput = {
  postId: string;
  kind?: RepostKind;
  body?: string;
};

export type DiscoverPostImpressionSource =
  | 'feed'
  | 'single_post'
  | 'creator_filter';

export type DiscoverPostImpressionEvent = {
  eventId: string;
  postId: string;
  source: DiscoverPostImpressionSource;
  visibleMs: number;
  seenAt: string;
};

export type TrackPostImpressionsInput = {
  events: DiscoverPostImpressionEvent[];
};

export type TrackPostImpressionsPayload = {
  acceptedCount?: number;
};

export type PresignedUploadResponse = {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  method: 'PUT';
  headers: Record<string, string>;
  expiresIn: number;
  maxBytes: number;
  contentType: string;
};

function unwrapEnvelope<T>(res: Envelope<T> | T): T {
  if (res && typeof res === 'object' && 'data' in res && res.data !== undefined) {
    return res.data;
  }

  return res as T;
}

export const DiscoverPostsApi = createApi({
  reducerPath: 'discoverPostsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: [DISCOVER_FEED_TAG, DISCOVER_INSIGHTS_TAG],
  endpoints: (builder) => ({
    getDiscoverFeed: builder.query<DiscoverFeedPage, DiscoverFeedQueryArgs | void>({
      query: (args) => {
        const limit = args?.limit ?? DISCOVER_FEED_PAGE_SIZE;

        return {
          url: '/discovery/feed',
          params: {
            limit,
            ...(args?.cursor ? { cursor: args.cursor } : {}),
            ...(args?.creator ? { actorHandle: args.creator } : {}),
          },
        };
      },
      transformResponse: (response: unknown) => parseDiscoverFeedPayload(response),
      providesTags: [DISCOVER_FEED_TAG],
      serializeQueryArgs: ({ endpointName, queryArgs }) =>
        `${endpointName}:${queryArgs?.limit ?? DISCOVER_FEED_PAGE_SIZE}:${queryArgs?.creator ?? "all"}`,
      merge: (current, incoming, { arg }) => {
        if (!arg?.cursor) {
          return incoming;
        }

        const seen = new Set(current.posts.map((post) => post.id));

        return {
          ...incoming,
          posts: [
            ...current.posts,
            ...incoming.posts.filter((post) => !seen.has(post.id)),
          ],
          message: incoming.message || current.message,
        };
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.cursor !== previousArg?.cursor ||
        currentArg?.limit !== previousArg?.limit ||
        currentArg?.creator !== previousArg?.creator,
    }),
    getDiscoverInsights: builder.query<
      DiscoverInsightsPayload,
      DiscoverInsightsQueryArgs | void
    >({
      query: (args) => ({
        url: '/discovery/insights',
        params: {
          postLimit: args?.postLimit ?? 5,
          peopleLimit: args?.peopleLimit ?? 6,
        },
      }),
      transformResponse: (
        res: Envelope<DiscoverInsightsPayload> | DiscoverInsightsPayload,
      ) => unwrapEnvelope(res),
      keepUnusedDataFor: 15 * 60,
      providesTags: [DISCOVER_INSIGHTS_TAG],
    }),
    createPresignedUpload: builder.mutation<
      PresignedUploadResponse,
      CreatePresignedUploadInput
    >({
      query: (body) => ({
        url: '/discovery/uploads/presign',
        method: 'POST',
        body,
      }),
      transformResponse: (res: Envelope<PresignedUploadResponse> | PresignedUploadResponse) =>
        unwrapEnvelope(res),
    }),
    createPost: builder.mutation<DiscoverPostServerDto, CreateDiscoverPostInput>({
      query: (body) => ({
        url: '/discovery/posts',
        method: 'POST',
        body,
      }),
      transformResponse: (res: Envelope<DiscoverPostServerDto> | DiscoverPostServerDto) =>
        unwrapEnvelope(res),
      invalidatesTags: [DISCOVER_FEED_TAG, DISCOVER_INSIGHTS_TAG],
    }),
    getDiscoverPost: builder.query<DiscoverPost, string>({
      query: (postId) => ({
        url: `/discovery/posts/${postId}`,
        method: 'GET',
      }),
      transformResponse: (res: Envelope<DiscoverPostServerDto> | DiscoverPostServerDto) => {
        const normalized = normalizeServerPost(unwrapEnvelope(res), 0);

        if (!normalized) {
          throw new Error('Discover post response could not be normalized.');
        }

        return normalized;
      },
      providesTags: [DISCOVER_FEED_TAG],
    }),
    togglePostLike: builder.mutation<TogglePostEngagementPayload, string>({
      query: (postId) => ({
        url: `/discovery/posts/${postId}/like`,
        method: 'POST',
      }),
      transformResponse: (
        res: Envelope<TogglePostEngagementPayload> | TogglePostEngagementPayload,
      ) => unwrapEnvelope(res),
    }),
    sharePost: builder.mutation<SharePostPayload, string>({
      query: (postId) => ({
        url: `/discovery/posts/${postId}/share`,
        method: 'POST',
      }),
      transformResponse: (res: Envelope<SharePostPayload> | SharePostPayload) =>
        unwrapEnvelope(res),
    }),
    deletePost: builder.mutation<DeletePostPayload, string>({
      query: (postId) => ({
        url: `/discovery/posts/${postId}`,
        method: 'DELETE',
      }),
      transformResponse: (res: Envelope<DeletePostPayload> | DeletePostPayload) =>
        unwrapEnvelope(res),
      invalidatesTags: [DISCOVER_FEED_TAG, DISCOVER_INSIGHTS_TAG],
    }),
    repostPost: builder.mutation<DiscoverPostServerDto, RepostPostInput>({
      query: ({ postId, kind = 'SIMPLE', body }) => ({
        url: `/discovery/posts/${postId}/repost`,
        method: 'POST',
        body: {
          kind,
          ...(body?.trim() ? { body: body.trim() } : {}),
        },
      }),
      transformResponse: (res: Envelope<DiscoverPostServerDto> | DiscoverPostServerDto) =>
        unwrapEnvelope(res),
      invalidatesTags: [DISCOVER_FEED_TAG, DISCOVER_INSIGHTS_TAG],
    }),
    trackPostImpressions: builder.mutation<
      TrackPostImpressionsPayload,
      TrackPostImpressionsInput
    >({
      query: (body) => ({
        url: '/discovery/impressions/batch',
        method: 'POST',
        body,
      }),
      transformResponse: (
        res: Envelope<TrackPostImpressionsPayload> | TrackPostImpressionsPayload,
      ) => unwrapEnvelope(res),
    }),
  }),
});

export const {
  useGetDiscoverFeedQuery,
  useGetDiscoverInsightsQuery,
  useGetDiscoverPostQuery,
  useCreatePostMutation,
  useCreatePresignedUploadMutation,
  useTogglePostLikeMutation,
  useSharePostMutation,
  useDeletePostMutation,
  useRepostPostMutation,
  useTrackPostImpressionsMutation,
} = DiscoverPostsApi;
