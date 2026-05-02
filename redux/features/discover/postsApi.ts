import { createApi } from '@reduxjs/toolkit/query/react';
import type { DiscoverPost } from '@/features/discover/data';
import type { DiscoverFeedPage } from '@/features/discover/feed';
import { normalizeServerPost, parseDiscoverFeedPayload } from '@/features/discover/feed';
import { baseQueryWithReauth } from '@/redux/store/api';

type Envelope<T> = { data?: T };
type DiscoverFeedTag = 'DiscoverFeed';

const DISCOVER_FEED_TAG: DiscoverFeedTag = 'DiscoverFeed';
export const DISCOVER_FEED_PAGE_SIZE = 10;

export type DiscoverPostServerDto = Record<string, unknown>;
export type DiscoverFeedQueryArgs = {
  cursor?: string;
  creator?: string;
  limit?: number;
};

export type CreateDiscoverPostInput = {
  title: string;
  body: string;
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

export type RepostKind = 'SIMPLE' | 'QUOTE';

export type RepostPostInput = {
  postId: string;
  kind?: RepostKind;
  body?: string;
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
  tagTypes: [DISCOVER_FEED_TAG],
  endpoints: (builder) => ({
    getDiscoverFeed: builder.query<DiscoverFeedPage, DiscoverFeedQueryArgs | void>({
      query: (args) => {
        const limit = args?.limit ?? DISCOVER_FEED_PAGE_SIZE;

        return {
          url: '/discovery/feed',
          params: {
            limit,
            ...(args?.cursor ? { cursor: args.cursor } : {}),
            ...(args?.creator ? { actorHandle: args.creator, creator: args.creator } : {}),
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
      invalidatesTags: [DISCOVER_FEED_TAG],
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
      invalidatesTags: [DISCOVER_FEED_TAG],
    }),
  }),
});

export const {
  useGetDiscoverFeedQuery,
  useGetDiscoverPostQuery,
  useCreatePostMutation,
  useCreatePresignedUploadMutation,
  useTogglePostLikeMutation,
  useSharePostMutation,
  useRepostPostMutation,
} = DiscoverPostsApi;
