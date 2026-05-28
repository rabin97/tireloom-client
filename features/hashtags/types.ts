export type HashtagSuggestion = {
  tag: string;
  postCount?: number;
  trendingScore?: number;
};

export type TrendingHashtag = {
  tag: string;
  postCount?: number;
  trendingScore?: number;
  velocityLabel?: string;
  impressions?: number;
  clicks?: number;
  engagementRate?: number;
};

export type HashtagFeedPage = {
  tag: string;
  posts: HashtagFeedPost[];
  nextCursor: string | null;
  hasMore: boolean;
  totalPosts: number;
  trendingScore?: number;
};

export type HashtagFeedPost = {
  id: string;
  slug?: string;
  actorId?: string;
  actorName: string;
  actorHandle: string;
  actorAvatarUrl?: string | null;
  actorIsPremium?: boolean;
  actorRoleLabel: string;
  body: string;
  mediaKind?: string;
  mediaUrl?: string | null;
  previewImageUrl?: string | null;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  repostCount: number;
  timestampLabel: string;
  tags: string[];
};

export type HashtagAnalyticsEvent = {
  tag: string;
  action: 'impression' | 'click' | 'search';
  source: 'feed' | 'post' | 'comment' | 'trending' | 'autocomplete' | 'bio';
};

export type ParsedHashtag = {
  tag: string;
  start: number;
  end: number;
  raw: string;
};
