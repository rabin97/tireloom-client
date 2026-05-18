export type CommentSort = 'new' | 'old' | 'top';

export type DiscoverCommentDto = {
  id: string;
  postId: string;
  parentId: string | null;
  rootId: string;
  depth: number;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatarUrl: string | null;
  authorIsPremium?: boolean;
  authorRoleLabel: string;
  body: string;
  isEdited: boolean;
  isDeleted: boolean;
  likeCount: number;
  replyCount: number;
  viewerHasLiked: boolean;
  createdAt: string;
  updatedAt: string;
};

/** Top-level comments come back with a small reply preview inline. */
export type TopLevelDiscoverCommentDto = DiscoverCommentDto & {
  replies: DiscoverCommentDto[];
};

export type CommentsPage = {
  items: TopLevelDiscoverCommentDto[];
  nextCursor: string | null;
  hasMore: boolean;
  sort: CommentSort;
};

export type RepliesPage = {
  items: DiscoverCommentDto[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type ThreadPayload = {
  items: DiscoverCommentDto[];
  rootCommentId: string;
};

export type CreateCommentInput = {
  postId: string;
  body: string;
  parentId?: string;
  authorAvatarUrl?: string | null;
};

export type EditCommentInput = {
  commentId: string;
  body: string;
};

export type ToggleLikePayload = {
  id: string;
  liked: boolean;
  likeCount: number;
};

export type DeleteCommentPayload = {
  id: string;
  mode: 'soft' | 'hard' | 'already-soft';
};
