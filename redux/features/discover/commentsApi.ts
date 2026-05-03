import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '@/redux/store/api';
import type {
  CommentSort,
  CommentsPage,
  CreateCommentInput,
  DeleteCommentPayload,
  DiscoverCommentDto,
  EditCommentInput,
  RepliesPage,
  ThreadPayload,
  ToggleLikePayload,
  TopLevelDiscoverCommentDto,
} from './types';

type Envelope<T> = { data: T };

type ListArgs = {
  postId: string;
  sort?: CommentSort;
  cursor?: string;
  limit?: number;
  replyPreview?: number;
};

type RepliesArgs = {
  parentId: string;
  cursor?: string;
  limit?: number;
};

/**
 * Comments are cached with two strategies:
 *
 * 1. Top-level list per `(postId, sort)` — pages merged via `serializeQueryArgs`/`merge`
 *    so infinite scroll stays on one cache entry. `cursor` is excluded from the cache key.
 *
 * 2. Replies per `parentId` — same merge pattern for paginated "Show more replies".
 *
 * Mutations do optimistic updates into these caches so the UI feels instant, and roll
 * back on error. The server remains the source of truth for counters via responses.
 */
export const DiscoverCommentsApi = createApi({
  reducerPath: 'discoverCommentsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['CommentsList', 'Replies', 'Thread'],
  endpoints: (builder) => ({
    // ── Queries ────────────────────────────────────────────────
    listComments: builder.query<CommentsPage, ListArgs>({
      query: ({ postId, sort = 'new', cursor, limit = 20, replyPreview = 2 }) => ({
        url: `/discovery/posts/${postId}/comments`,
        params: {
          sort,
          limit,
          replyPreview,
          ...(cursor ? { cursor } : {}),
        },
      }),
      transformResponse: (res: Envelope<CommentsPage>) => res.data,
      providesTags: (_result, _err, arg) => [
        { type: 'CommentsList', id: `${arg.postId}:${arg.sort ?? 'new'}` },
      ],
      serializeQueryArgs: ({ queryArgs }) =>
        `${queryArgs.postId}:${queryArgs.sort ?? 'new'}`,
      merge: (current, incoming, { arg }) => {
        if (!arg.cursor) {
          // Fresh first page — replace entirely.
          return incoming;
        }
        // Subsequent pages — append while dropping duplicates.
        const seen = new Set(current.items.map((i) => i.id));
        return {
          ...incoming,
          items: [
            ...current.items,
            ...incoming.items.filter((i) => !seen.has(i.id)),
          ],
        };
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.cursor !== previousArg?.cursor ||
        currentArg?.sort !== previousArg?.sort,
    }),

    listReplies: builder.query<RepliesPage, RepliesArgs>({
      query: ({ parentId, cursor, limit = 10 }) => ({
        url: `/discovery/comments/${parentId}/replies`,
        params: { limit, ...(cursor ? { cursor } : {}) },
      }),
      transformResponse: (res: Envelope<RepliesPage>) => res.data,
      providesTags: (_r, _e, arg) => [{ type: 'Replies', id: arg.parentId }],
      serializeQueryArgs: ({ queryArgs }) => queryArgs.parentId,
      merge: (current, incoming, { arg }) => {
        if (!arg.cursor) return incoming;
        const seen = new Set(current.items.map((i) => i.id));
        return {
          ...incoming,
          items: [...current.items, ...incoming.items.filter((i) => !seen.has(i.id))],
        };
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.cursor !== previousArg?.cursor,
    }),

    getThread: builder.query<ThreadPayload, { commentId: string }>({
      query: ({ commentId }) => `/discovery/comments/${commentId}/thread`,
      transformResponse: (res: Envelope<ThreadPayload>) => res.data,
      providesTags: (_r, _e, arg) => [{ type: 'Thread', id: arg.commentId }],
    }),

    // ── Mutations ──────────────────────────────────────────────
    createComment: builder.mutation<DiscoverCommentDto, CreateCommentInput & { sort?: CommentSort }>({
      query: ({ postId, body, parentId }) => ({
        url: `/discovery/posts/${postId}/comments`,
        method: 'POST',
        body: { body, ...(parentId ? { parentId } : {}) },
      }),
      transformResponse: (res: Envelope<DiscoverCommentDto>) => res.data,
      // Optimistic: prepend or nest without waiting for server.
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        const tempId = `__optimistic_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        const optimistic: DiscoverCommentDto = {
          id: tempId,
          postId: arg.postId,
          parentId: arg.parentId ?? null,
          rootId: arg.parentId ?? tempId,
          depth: arg.parentId ? 1 : 0, // will be overwritten when server response comes back
          authorId: '',
          authorName: 'You',
          authorHandle: '',
          authorAvatarUrl: arg.authorAvatarUrl ?? null,
          authorRoleLabel: '',
          body: arg.body,
          isEdited: false,
          isDeleted: false,
          likeCount: 0,
          replyCount: 0,
          viewerHasLiked: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        const sort = arg.sort ?? 'new';

        const patches: { undo: () => void }[] = [];

        if (!arg.parentId) {
          // Top-level — prepend to list
          patches.push(
            dispatch(
              DiscoverCommentsApi.util.updateQueryData(
                'listComments',
                { postId: arg.postId, sort },
                (draft) => {
                  draft.items.unshift({ ...optimistic, replies: [] });
                },
              ),
            ),
          );
        } else {
          // Reply — try to add into the inline preview under the top-level parent,
          // OR into the paginated replies cache for that parent if it's open.
          patches.push(
            dispatch(
              DiscoverCommentsApi.util.updateQueryData(
                'listComments',
                { postId: arg.postId, sort },
                (draft) => {
                  const parent = draft.items.find((i) => i.id === arg.parentId);
                  if (parent) {
                    parent.replies.push(optimistic);
                    parent.replyCount += 1;
                  }
                },
              ),
            ),
          );
          patches.push(
            dispatch(
              DiscoverCommentsApi.util.updateQueryData(
                'listReplies',
                { parentId: arg.parentId },
                (draft) => {
                  draft.items.push(optimistic);
                },
              ),
            ),
          );
        }

        try {
          const { data } = await queryFulfilled;
          // Reconcile the optimistic row with the server row.
          dispatch(
            DiscoverCommentsApi.util.updateQueryData(
              'listComments',
              { postId: arg.postId, sort },
              (draft) => {
                if (!data.parentId) {
                  const idx = draft.items.findIndex((i) => i.id === tempId);
                  if (idx >= 0) draft.items[idx] = { ...data, replies: [] };
                } else {
                  const parent = draft.items.find((i) => i.id === data.parentId);
                  if (parent) {
                    const idx = parent.replies.findIndex((r) => r.id === tempId);
                    if (idx >= 0) parent.replies[idx] = data;
                  }
                }
              },
            ),
          );
          if (arg.parentId) {
            dispatch(
              DiscoverCommentsApi.util.updateQueryData(
                'listReplies',
                { parentId: arg.parentId },
                (draft) => {
                  const idx = draft.items.findIndex((i) => i.id === tempId);
                  if (idx >= 0) draft.items[idx] = data;
                },
              ),
            );
          }
        } catch {
          patches.forEach((p) => p.undo());
        }
      },
    }),

    editComment: builder.mutation<DiscoverCommentDto, EditCommentInput & { postId: string; sort?: CommentSort }>({
      query: ({ commentId, body }) => ({
        url: `/discovery/comments/${commentId}`,
        method: 'PATCH',
        body: { body },
      }),
      transformResponse: (res: Envelope<DiscoverCommentDto>) => res.data,
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        const sort = arg.sort ?? 'new';
        const patch = dispatch(
          DiscoverCommentsApi.util.updateQueryData(
            'listComments',
            { postId: arg.postId, sort },
            (draft) => {
              walkAndPatch(draft.items, arg.commentId, (row) => {
                row.body = arg.body;
                row.isEdited = true;
                row.updatedAt = new Date().toISOString();
              });
            },
          ),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),

    toggleCommentLike: builder.mutation<
      ToggleLikePayload,
      { commentId: string; postId: string; sort?: CommentSort }
    >({
      query: ({ commentId }) => ({
        url: `/discovery/comments/${commentId}/like`,
        method: 'POST',
      }),
      transformResponse: (res: Envelope<ToggleLikePayload>) => res.data,
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        const sort = arg.sort ?? 'new';
        const patchList = dispatch(
          DiscoverCommentsApi.util.updateQueryData(
            'listComments',
            { postId: arg.postId, sort },
            (draft) => {
              walkAndPatch(draft.items, arg.commentId, (row) => {
                row.viewerHasLiked = !row.viewerHasLiked;
                row.likeCount += row.viewerHasLiked ? 1 : -1;
              });
            },
          ),
        );
        try {
          const { data } = await queryFulfilled;
          dispatch(
            DiscoverCommentsApi.util.updateQueryData(
              'listComments',
              { postId: arg.postId, sort },
              (draft) => {
                walkAndPatch(draft.items, arg.commentId, (row) => {
                  row.viewerHasLiked = data.liked;
                  row.likeCount = data.likeCount;
                });
              },
            ),
          );
        } catch {
          patchList.undo();
        }
      },
    }),

    deleteComment: builder.mutation<
      DeleteCommentPayload,
      { commentId: string; postId: string; sort?: CommentSort }
    >({
      query: ({ commentId }) => ({
        url: `/discovery/comments/${commentId}`,
        method: 'DELETE',
      }),
      transformResponse: (res: Envelope<DeleteCommentPayload>) => res.data,
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        const sort = arg.sort ?? 'new';
        // We don't know ahead of time whether the server will hard- or soft-delete,
        // so apply a soft-delete look optimistically and correct on the server response.
        const patch = dispatch(
          DiscoverCommentsApi.util.updateQueryData(
            'listComments',
            { postId: arg.postId, sort },
            (draft) => {
              walkAndPatch(draft.items, arg.commentId, (row) => {
                row.isDeleted = true;
                row.body = '';
                row.authorName = '[deleted]';
                row.authorHandle = '';
                row.authorRoleLabel = '';
              });
            },
          ),
        );
        try {
          const { data } = await queryFulfilled;
          if (data.mode === 'hard') {
            dispatch(
              DiscoverCommentsApi.util.updateQueryData(
                'listComments',
                { postId: arg.postId, sort },
                (draft) => {
                  // Remove from top-level
                  const topIdx = draft.items.findIndex((i) => i.id === arg.commentId);
                  if (topIdx >= 0) {
                    draft.items.splice(topIdx, 1);
                    return;
                  }
                  // Otherwise remove from an inline reply preview and decrement parent counter
                  for (const parent of draft.items) {
                    const idx = parent.replies.findIndex((r) => r.id === arg.commentId);
                    if (idx >= 0) {
                      parent.replies.splice(idx, 1);
                      parent.replyCount = Math.max(0, parent.replyCount - 1);
                      return;
                    }
                  }
                },
              ),
            );
          }
        } catch {
          patch.undo();
        }
      },
    }),
  }),
});

/** Walk top-level items + their preview replies, apply a mutation when we find the id. */
function walkAndPatch(
  items: TopLevelDiscoverCommentDto[],
  id: string,
  patch: (row: DiscoverCommentDto) => void,
) {
  for (const top of items) {
    if (top.id === id) {
      patch(top);
      return true;
    }
    for (const reply of top.replies) {
      if (reply.id === id) {
        patch(reply);
        return true;
      }
    }
  }
  return false;
}

export const {
  useListCommentsQuery,
  useLazyListRepliesQuery,
  useListRepliesQuery,
  useGetThreadQuery,
  useCreateCommentMutation,
  useEditCommentMutation,
  useToggleCommentLikeMutation,
  useDeleteCommentMutation,
} = DiscoverCommentsApi;
