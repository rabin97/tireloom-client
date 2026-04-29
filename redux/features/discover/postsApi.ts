import { createApi } from '@reduxjs/toolkit/query/react';
import type { DiscoverFeedPage } from '@/features/discover/feed';
import { parseDiscoverFeedPayload } from '@/features/discover/feed';
import { baseQueryWithReauth } from '@/redux/store/api';

type Envelope<T> = { data: T };
type DiscoverFeedTag = 'DiscoverFeed';

const DISCOVER_FEED_TAG: DiscoverFeedTag = 'DiscoverFeed';
export const DISCOVER_FEED_PAGE_SIZE = 10;

export type DiscoverPostServerDto = Record<string, unknown>;
export type DiscoverFeedQueryArgs = {
  cursor?: string;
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
          },
        };
      },
      transformResponse: (response: unknown) => parseDiscoverFeedPayload(response),
      providesTags: [DISCOVER_FEED_TAG],
      serializeQueryArgs: ({ endpointName, queryArgs }) =>
        `${endpointName}:${queryArgs?.limit ?? DISCOVER_FEED_PAGE_SIZE}`,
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
        currentArg?.limit !== previousArg?.limit,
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
      transformResponse: (res: Envelope<PresignedUploadResponse>) => res.data,
    }),
    createPost: builder.mutation<DiscoverPostServerDto, CreateDiscoverPostInput>({
      query: (body) => ({
        url: '/discovery/posts',
        method: 'POST',
        body,
      }),
      transformResponse: (res: Envelope<DiscoverPostServerDto>) => res.data,
      invalidatesTags: [DISCOVER_FEED_TAG],
    }),
  }),
});

export const {
  useGetDiscoverFeedQuery,
  useCreatePostMutation,
  useCreatePresignedUploadMutation,
} = DiscoverPostsApi;
