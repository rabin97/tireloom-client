import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '@/redux/store/api';

export type SocialPlatformSlug =
  | 'youtube'
  | 'instagram'
  | 'facebook'
  | 'twitter';

export type SocialPlatform =
  | 'YOUTUBE'
  | 'INSTAGRAM'
  | 'FACEBOOK'
  | 'TWITTER_X'
  | 'LINKEDIN'
  | 'TIKTOK'
  | string;

export type SyncStatus =
  | 'PENDING'
  | 'SUCCESS'
  | 'ERROR'
  | 'RATE_LIMITED'
  | 'TOKEN_EXPIRED';

export type VerificationStatus =
  | 'UNVERIFIED'
  | 'PENDING'
  | 'VERIFIED'
  | 'REJECTED'
  | 'EXPIRED';

export interface SocialConnection {
  id: string;
  platform: SocialPlatform;
  handle: string;
  profileUrl: string | null;
  isOAuthConnected: boolean;
  isPrimary: boolean;
  isActive: boolean;
  verificationStatus: VerificationStatus;
  verifiedAt: string | null;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  avgLikes: number | null;
  avgComments: number | null;
  avgShares: number | null;
  avgViews: number | null;
  engagementRate: number | null;
  reachEstimate: number | null;
  impressionsAvg: number | null;
  lastSyncedAt: string | null;
  syncStatus: SyncStatus | null;
  tokenScopes: string[];
}

export interface RecentItem {
  externalId: string;
  url?: string;
  caption?: string | null;
  mediaType?: string;
  thumbnailUrl?: string | null;
  publishedAt?: string;
  likes?: number;
  comments?: number;
  shares?: number;
  views?: number;
  impressions?: number;
  reach?: number;
  engagement?: number;
}

export interface SyncResult {
  profile: SocialConnection;
  recent: RecentItem[];
}

export interface FollowState {
  targetUserId: string;
  isFollowing: boolean;
  followerCount: number;
  followingCount: number;
}

export interface SocialFollower {
  id: string;
  username: string | null;
  displayName: string;
  avatarUrl: string | null;
  country: string | null;
  systemRole: string | null;
  isFollowing: boolean | null;
}

type Envelope<T> = {
  data: T;
};

type RawFollowerUser = Partial<SocialFollower> & {
  firstName?: string | null;
  lastName?: string | null;
  name?: string | null;
  brandProfile?: { companyName?: string | null; headquarters?: string | null } | null;
  creatorProfile?: { city?: string | null; country?: string | null } | null;
  agencyProfile?: { agencyName?: string | null; city?: string | null; country?: string | null } | null;
};

type RawFollowerEntry = RawFollowerUser & {
  follower?: RawFollowerUser | null;
  isFollowing?: boolean | null;
};

type NumericInput = number | string | null | undefined;

function normalizeNumericValue(value: NumericInput): number | null {
  if (value == null) return null;
  if (typeof value === 'number') return value;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeSocialConnection(connection: SocialConnection): SocialConnection {
  return {
    ...connection,
    followersCount: normalizeNumericValue(connection.followersCount) ?? 0,
    followingCount: normalizeNumericValue(connection.followingCount) ?? 0,
    postsCount: normalizeNumericValue(connection.postsCount) ?? 0,
    avgLikes: normalizeNumericValue(connection.avgLikes),
    avgComments: normalizeNumericValue(connection.avgComments),
    avgShares: normalizeNumericValue(connection.avgShares),
    avgViews: normalizeNumericValue(connection.avgViews),
    engagementRate: normalizeNumericValue(connection.engagementRate),
    reachEstimate: normalizeNumericValue(connection.reachEstimate),
    impressionsAvg: normalizeNumericValue(connection.impressionsAvg),
  };
}

function normalizeRecentItem(item: RecentItem): RecentItem {
  return {
    ...item,
    likes: normalizeNumericValue(item.likes) ?? undefined,
    comments: normalizeNumericValue(item.comments) ?? undefined,
    shares: normalizeNumericValue(item.shares) ?? undefined,
    views: normalizeNumericValue(item.views) ?? undefined,
    impressions: normalizeNumericValue(item.impressions) ?? undefined,
    reach: normalizeNumericValue(item.reach) ?? undefined,
    engagement: normalizeNumericValue(item.engagement) ?? undefined,
  };
}

function unwrapEnvelope<T>(res: Envelope<T> | T): T {
  return typeof res === 'object' && res !== null && 'data' in res
    ? (res as Envelope<T>).data
    : (res as T);
}

function normalizeFollowerEntry(entry: RawFollowerEntry): SocialFollower {
  const user = entry.follower ?? entry;
  const nameParts = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
  const creatorLocation = [user.creatorProfile?.city, user.creatorProfile?.country]
    .filter(Boolean)
    .join(', ');
  const agencyLocation = [user.agencyProfile?.city, user.agencyProfile?.country]
    .filter(Boolean)
    .join(', ');
  const displayName =
    user.displayName ||
    user.brandProfile?.companyName ||
    user.agencyProfile?.agencyName ||
    user.name ||
    nameParts ||
    user.username ||
    'Tierloom user';

  return {
    id: String(user.id ?? ''),
    username: user.username ?? null,
    displayName,
    avatarUrl: user.avatarUrl ?? null,
    country: user.country || user.brandProfile?.headquarters || creatorLocation || agencyLocation || null,
    systemRole: user.systemRole ?? null,
    isFollowing: entry.isFollowing ?? user.isFollowing ?? null,
  };
}

export const SocialApi = createApi({
  reducerPath: 'socialApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['SocialConnections', 'Followers'],
  endpoints: (builder) => ({
    getConnections: builder.query<SocialConnection[], void>({
      query: () => '/social/connections',
      transformResponse: (res: SocialConnection[]) =>
        res.map((connection) => normalizeSocialConnection(connection)),
      providesTags: ['SocialConnections'],
    }),

    // Returns { url } — caller should redirect the browser to it.
    beginConnect: builder.mutation<{ url: string }, SocialPlatformSlug>({
      query: (platform) => ({
        url: `/social/${platform}/connect`,
        method: 'GET',
      }),
    }),

    syncConnection: builder.mutation<SyncResult, string>({
      query: (id) => ({
        url: `/social/${id}/sync`,
        method: 'POST',
      }),
      transformResponse: (res: SyncResult) => ({
        profile: normalizeSocialConnection(res.profile),
        recent: res.recent.map((item) => normalizeRecentItem(item)),
      }),
      invalidatesTags: ['SocialConnections'],
    }),

    disconnectConnection: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/social/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['SocialConnections'],
    }),

    followUser: builder.mutation<FollowState, string>({
      query: (targetUserId) => ({
        url: `/users/${targetUserId}/follow`,
        method: 'POST',
      }),
      transformResponse: (res: Envelope<FollowState> | FollowState) => unwrapEnvelope(res),
      invalidatesTags: (_result, _err, targetUserId) => [{ type: 'Followers', id: targetUserId }],
    }),

    unfollowUser: builder.mutation<FollowState, string>({
      query: (targetUserId) => ({
        url: `/users/${targetUserId}/follow`,
        method: 'DELETE',
      }),
      transformResponse: (res: Envelope<FollowState> | FollowState) => unwrapEnvelope(res),
      invalidatesTags: (_result, _err, targetUserId) => [{ type: 'Followers', id: targetUserId }],
    }),

    listFollowers: builder.query<SocialFollower[], string>({
      query: (userId) => `/users/${userId}/followers`,
      transformResponse: (res: Envelope<RawFollowerEntry[]> | RawFollowerEntry[]) =>
        unwrapEnvelope(res).map(normalizeFollowerEntry).filter((item) => item.id),
      providesTags: (_result, _err, userId) => [{ type: 'Followers', id: userId }],
    }),
  }),
});

export const {
  useGetConnectionsQuery,
  useBeginConnectMutation,
  useSyncConnectionMutation,
  useDisconnectConnectionMutation,
  useFollowUserMutation,
  useUnfollowUserMutation,
  useListFollowersQuery,
} = SocialApi;
