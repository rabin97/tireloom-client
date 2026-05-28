import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '@/redux/store/api';
import type {
  HashtagSuggestion,
  TrendingHashtag,
  HashtagFeedPage,
  HashtagAnalyticsEvent,
} from '@/features/hashtags/types';

type Envelope<T> = { data?: T };
type ServerHashtagList = { hashtags?: string[] };

function unwrap<T>(res: Envelope<T> | T): T {
  if (res && typeof res === 'object' && 'data' in res && (res as Envelope<T>).data !== undefined) {
    return (res as Envelope<T>).data as T;
  }
  return res as T;
}

function toHashtagSuggestions(res: Envelope<ServerHashtagList> | ServerHashtagList | string[]): HashtagSuggestion[] {
  const payload = unwrap<ServerHashtagList | string[]>(res);
  const hashtags = Array.isArray(payload) ? payload : payload?.hashtags ?? [];
  return hashtags.map((tag) => ({ tag }));
}

function toTrendingHashtags(res: Envelope<ServerHashtagList> | ServerHashtagList | string[]): TrendingHashtag[] {
  return toHashtagSuggestions(res);
}

export type HashtagSuggestionsArgs = {
  q: string;
  limit?: number;
};

export type HashtagFeedArgs = {
  tag: string;
  cursor?: string;
  limit?: number;
};

export type HashtagTrendingArgs = {
  limit?: number;
  windowDays?: number;
};

export const HashtagsApi = createApi({
  reducerPath: 'hashtagsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['HashtagFeed', 'HashtagTrending', 'HashtagSuggestions'],
  endpoints: (builder) => ({
    getHashtagSuggestions: builder.query<HashtagSuggestion[], HashtagSuggestionsArgs>({
      query: ({ q, limit = 8 }) => ({
        url: '/discovery/hashtags/suggest',
        params: { q: q.toLowerCase().trim(), limit },
      }),
      transformResponse: toHashtagSuggestions,
      keepUnusedDataFor: 60,
      providesTags: (_, __, arg) => [{ type: 'HashtagSuggestions', id: arg.q }],
    }),

    getTrendingHashtags: builder.query<TrendingHashtag[], HashtagTrendingArgs | void>({
      query: (args) => ({
        url: '/discovery/hashtags/trending',
        params: {
          limit: args?.limit ?? 15,
          windowDays: args?.windowDays ?? 7,
        },
      }),
      transformResponse: toTrendingHashtags,
      keepUnusedDataFor: 15 * 60,
      providesTags: ['HashtagTrending'],
    }),

    getHashtagFeed: builder.query<HashtagFeedPage, HashtagFeedArgs>({
      query: ({ tag, cursor, limit = 10 }) => ({
        url: `/discovery/hashtags/${encodeURIComponent(tag)}/feed`,
        params: {
          limit,
          ...(cursor ? { cursor } : {}),
        },
      }),
      transformResponse: (res: Envelope<HashtagFeedPage> | HashtagFeedPage) => unwrap(res),
      providesTags: (_, __, arg) => [{ type: 'HashtagFeed', id: arg.tag }],
      serializeQueryArgs: ({ queryArgs }) => `hashtagFeed:${queryArgs.tag}:${queryArgs.limit ?? 10}`,
      merge: (current, incoming, { arg }) => {
        if (!arg.cursor) return incoming;
        const seen = new Set(current.posts.map((p) => p.id));
        return {
          ...incoming,
          posts: [...current.posts, ...incoming.posts.filter((p) => !seen.has(p.id))],
        };
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        !currentArg || currentArg.tag !== previousArg?.tag || currentArg.cursor !== previousArg?.cursor,
    }),

    trackHashtagEvent: builder.mutation<void, HashtagAnalyticsEvent>({
      query: (body) => ({
        url: '/discovery/hashtags/events',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const {
  useGetHashtagSuggestionsQuery,
  useGetTrendingHashtagsQuery,
  useGetHashtagFeedQuery,
  useTrackHashtagEventMutation,
} = HashtagsApi;
