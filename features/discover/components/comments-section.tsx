"use client";

import { Heart, MessageCircle, MoreHorizontal, Send, Trash2 } from "lucide-react";
import Image from "next/image";
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  useCreateCommentMutation,
  useDeleteCommentMutation,
  useEditCommentMutation,
  useGetThreadQuery,
  useLazyListRepliesQuery,
  useListCommentsQuery,
  useToggleCommentLikeMutation,
} from "@/redux/features/discover/commentsApi";
import type {
  CommentSort,
  DiscoverCommentDto,
  TopLevelDiscoverCommentDto,
} from "@/redux/features/discover/types";

/** Above this visual depth we render "Continue this thread" instead of nesting further. */
const DISPLAY_DEPTH_CAP = 5;

type Props = {
  postId: string;
  currentUserId: string | null;
};

export function CommentsSection({ postId, currentUserId }: Props) {
  const [sort, setSort] = useState<CommentSort>("new");
  const [cursor, setCursor] = useState<string | undefined>(undefined);

  const { data, isFetching, isLoading } = useListCommentsQuery({
    postId,
    sort,
    cursor,
    limit: 20,
    replyPreview: 2,
  });

  const [createComment, { isLoading: creating }] = useCreateCommentMutation();
  const [composerBody, setComposerBody] = useState("");

  const handleComposerSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      const body = composerBody.trim();
      if (!body) return;
      try {
        await createComment({ postId, body, sort }).unwrap();
        setComposerBody("");
      } catch {
        // Error surface handled by consumer toast; we leave body in place.
      }
    },
    [composerBody, createComment, postId, sort],
  );

  const items = data?.items ?? [];

  return (
    <section className="flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
          Comments
        </h3>
        <SortToggle
          sort={sort}
          onChange={(next) => {
            setSort(next);
            setCursor(undefined);
          }}
        />
      </header>

      {currentUserId ? (
        <form
          onSubmit={handleComposerSubmit}
          className="flex items-start gap-3 rounded-2xl border border-slate-200/70 bg-white/70 p-3 dark:border-white/10 dark:bg-slate-950/40"
        >
          <textarea
            value={composerBody}
            onChange={(e) => setComposerBody(e.target.value)}
            placeholder="Add a comment…"
            rows={2}
            className="flex-1 resize-none bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
            maxLength={2000}
          />
          <Button
            type="submit"
            size="sm"
            disabled={creating || !composerBody.trim()}
            className="shrink-0"
          >
            <Send className="h-4 w-4" />
            Post
          </Button>
        </form>
      ) : null}

      {isLoading ? (
        <SkeletonList />
      ) : items.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="flex flex-col gap-4">
          {items.map((top) => (
            <li key={top.id}>
              <CommentNode
                comment={top}
                postId={postId}
                currentUserId={currentUserId}
                depth={0}
                sort={sort}
                initialReplies={top.replies}
                totalReplyCount={top.replyCount}
              />
            </li>
          ))}
        </ul>
      )}

      {data?.hasMore ? (
        <Button
          variant="outline"
          size="sm"
          disabled={isFetching}
          onClick={() => setCursor(data.nextCursor ?? undefined)}
          className="self-start"
        >
          {isFetching ? "Loading…" : "Load more comments"}
        </Button>
      ) : null}
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────

function SortToggle({
  sort,
  onChange,
}: {
  sort: CommentSort;
  onChange: (next: CommentSort) => void;
}) {
  const options: { value: CommentSort; label: string }[] = [
    { value: "new", label: "Newest" },
    { value: "top", label: "Top" },
    { value: "old", label: "Oldest" },
  ];
  return (
    <div className="flex items-center gap-1 text-xs">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={
            "rounded-full px-2.5 py-1 transition " +
            (sort === opt.value
              ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
              : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white")
          }
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────

type NodeProps = {
  comment: DiscoverCommentDto;
  postId: string;
  currentUserId: string | null;
  depth: number;
  sort: CommentSort;
  /** For top-level nodes, inline replies supplied by the list endpoint. */
  initialReplies?: DiscoverCommentDto[];
  /** True count of direct replies (may exceed `initialReplies.length`). */
  totalReplyCount?: number;
};

function CommentNode({
  comment,
  postId,
  currentUserId,
  depth,
  sort,
  initialReplies,
  totalReplyCount,
}: NodeProps) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [childrenOpen, setChildrenOpen] = useState(false);
  const [editing, setEditing] = useState(false);

  const [toggleLike] = useToggleCommentLikeMutation();
  const [deleteComment] = useDeleteCommentMutation();

  const isAuthor = currentUserId && comment.authorId === currentUserId;
  const directReplyCount = totalReplyCount ?? comment.replyCount;
  const inlineReplies = initialReplies ?? [];
  const hasMoreReplies = directReplyCount > inlineReplies.length;

  // If this node is already at the display cap and it has further descendants,
  // don't nest visually — surface a "Continue this thread" link instead.
  const atDisplayCap = depth >= DISPLAY_DEPTH_CAP;

  return (
    <article
      className="flex gap-3"
      data-comment-id={comment.id}
      data-depth={depth}
    >
      <div className="flex flex-col items-center">
        <CommentAvatar comment={comment} />
        {/* Thread spine */}
        {(inlineReplies.length > 0 || hasMoreReplies) && childrenOpen ? (
          <div className="mt-2 w-px flex-1 bg-slate-200 dark:bg-white/10" />
        ) : null}
      </div>

      <div className="flex-1 min-w-0">
        <div className="rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3 dark:border-white/10 dark:bg-slate-950/40">
          <header className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-950 dark:text-white">
              {comment.authorName}
            </span>
            {comment.authorRoleLabel ? (
              <span className="rounded-full border border-slate-200/70 px-2 py-0.5 text-[0.65rem] uppercase tracking-widest text-slate-500 dark:border-white/10 dark:text-slate-400">
                {comment.authorRoleLabel}
              </span>
            ) : null}
            <span className="text-slate-400">·</span>
            <time className="text-slate-500 dark:text-slate-400">
              {formatTimestamp(comment.createdAt)}
            </time>
            {comment.isEdited ? (
              <span className="text-slate-400">(edited)</span>
            ) : null}
          </header>

          {editing ? (
            <EditForm
              initial={comment.body}
              onCancel={() => setEditing(false)}
              onSaved={() => setEditing(false)}
              commentId={comment.id}
              postId={postId}
              sort={sort}
            />
          ) : (
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-200">
              {comment.body || (comment.isDeleted ? "[deleted]" : "")}
            </p>
          )}
        </div>

        {!comment.isDeleted ? (
          <div className="mt-2 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={() =>
                toggleLike({ commentId: comment.id, postId, sort }).catch(
                  () => {},
                )
              }
              className={
                "inline-flex items-center gap-1 transition " +
                (comment.viewerHasLiked
                  ? "text-rose-500"
                  : "hover:text-slate-900 dark:hover:text-white")
              }
              aria-pressed={comment.viewerHasLiked}
            >
              <Heart
                className={`h-3.5 w-3.5 ${comment.viewerHasLiked ? "fill-current" : ""}`}
              />
              {comment.likeCount}
            </button>

            {currentUserId ? (
              <button
                type="button"
                onClick={() => setReplyOpen((v) => !v)}
                className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Reply
              </button>
            ) : null}

            {isAuthor ? (
              <>
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    deleteComment({
                      commentId: comment.id,
                      postId,
                      sort,
                    }).catch(() => {})
                  }
                  className="inline-flex items-center gap-1 hover:text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </>
            ) : null}
          </div>
        ) : null}

        {replyOpen ? (
          <div className="mt-3">
            <ReplyComposer
              postId={postId}
              parentId={comment.id}
              sort={sort}
              onDone={() => {
                setReplyOpen(false);
                setChildrenOpen(true);
              }}
            />
          </div>
        ) : null}

        {/* Inline reply previews (for top-level nodes only). */}
        {inlineReplies.length > 0 ? (
          <div className="mt-3 flex flex-col gap-3 pl-2">
            {inlineReplies.map((reply) => (
              <CommentNode
                key={reply.id}
                comment={reply}
                postId={postId}
                currentUserId={currentUserId}
                depth={depth + 1}
                sort={sort}
              />
            ))}
          </div>
        ) : null}

        {/* Expand-more-replies affordance */}
        {hasMoreReplies || (directReplyCount > 0 && inlineReplies.length === 0) ? (
          atDisplayCap ? (
            <ContinueThreadLink commentId={comment.id} />
          ) : (
            <ExpandRepliesBlock
              parentId={comment.id}
              postId={postId}
              currentUserId={currentUserId}
              depth={depth + 1}
              sort={sort}
              alreadyShown={inlineReplies.map((r) => r.id)}
              totalReplyCount={directReplyCount}
              open={childrenOpen}
              onOpen={() => setChildrenOpen(true)}
            />
          )
        ) : null}
      </div>
    </article>
  );
}

// ────────────────────────────────────────────────────────────────────

function ReplyComposer({
  postId,
  parentId,
  sort,
  onDone,
}: {
  postId: string;
  parentId: string;
  sort: CommentSort;
  onDone: () => void;
}) {
  const [body, setBody] = useState("");
  const [createComment, { isLoading }] = useCreateCommentMutation();
  const ref = useRef<HTMLTextAreaElement | null>(null);

  return (
    <form
      className="flex items-start gap-2 rounded-2xl border border-slate-200/70 bg-slate-50/80 p-2 dark:border-white/10 dark:bg-slate-950/40"
      onSubmit={async (e) => {
        e.preventDefault();
        const trimmed = body.trim();
        if (!trimmed) return;
        try {
          await createComment({ postId, parentId, body: trimmed, sort }).unwrap();
          setBody("");
          onDone();
        } catch {
          /* keep body */
        }
      }}
    >
      <textarea
        ref={ref}
        autoFocus
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Write a reply…"
        rows={2}
        maxLength={2000}
        className="flex-1 resize-none bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
      />
      <div className="flex flex-col gap-1">
        <Button type="submit" size="sm" disabled={isLoading || !body.trim()}>
          Reply
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

// ────────────────────────────────────────────────────────────────────

function EditForm({
  initial,
  onCancel,
  onSaved,
  commentId,
  postId,
  sort,
}: {
  initial: string;
  onCancel: () => void;
  onSaved: () => void;
  commentId: string;
  postId: string;
  sort: CommentSort;
}) {
  const [body, setBody] = useState(initial);
  const [editComment, { isLoading }] = useEditCommentMutation();

  return (
    <form
      className="mt-2 flex flex-col gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const trimmed = body.trim();
        if (!trimmed || trimmed === initial) {
          onCancel();
          return;
        }
        try {
          await editComment({ commentId, body: trimmed, postId, sort }).unwrap();
          onSaved();
        } catch {
          /* stay in edit mode */
        }
      }}
    >
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={3}
        maxLength={2000}
        autoFocus
        className="w-full resize-none rounded-xl border border-slate-200/70 bg-transparent p-2 text-sm text-slate-900 focus:outline-none dark:border-white/10 dark:text-white"
      />
      <div className="flex justify-end gap-2">
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isLoading || !body.trim()}>
          Save
        </Button>
      </div>
    </form>
  );
}

// ────────────────────────────────────────────────────────────────────

/**
 * Expands hidden replies under a parent. On first open, fetches via the
 * replies endpoint (cursor-paginated). The initial inline preview rows are
 * kept separately by the parent node; this block only shows rows we loaded
 * in addition.
 */
function ExpandRepliesBlock({
  parentId,
  postId,
  currentUserId,
  depth,
  sort,
  alreadyShown,
  totalReplyCount,
  open,
  onOpen,
}: {
  parentId: string;
  postId: string;
  currentUserId: string | null;
  depth: number;
  sort: CommentSort;
  alreadyShown: string[];
  totalReplyCount: number;
  open: boolean;
  onOpen: () => void;
}) {
  const [trigger, { data, isFetching }] = useLazyListRepliesQuery();
  const [cursor, setCursor] = useState<string | undefined>(undefined);

  const extras = useMemo(() => {
    const shown = new Set(alreadyShown);
    return (data?.items ?? []).filter((r) => !shown.has(r.id));
  }, [data, alreadyShown]);

  const hiddenCount = Math.max(
    0,
    totalReplyCount - alreadyShown.length - extras.length,
  );

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          onOpen();
          trigger({ parentId });
        }}
        className="mt-2 text-xs font-medium text-slate-600 underline underline-offset-4 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
      >
        View {totalReplyCount - alreadyShown.length} more{" "}
        {totalReplyCount - alreadyShown.length === 1 ? "reply" : "replies"}
      </button>
    );
  }

  return (
    <div className="mt-3 flex flex-col gap-3 pl-2">
      {extras.map((reply) => (
        <CommentNode
          key={reply.id}
          comment={reply}
          postId={postId}
          currentUserId={currentUserId}
          depth={depth}
          sort={sort}
        />
      ))}
      {isFetching ? (
        <div className="text-xs text-slate-400">Loading replies…</div>
      ) : hiddenCount > 0 ? (
        <button
          type="button"
          onClick={() => {
            const next = data?.nextCursor ?? undefined;
            setCursor(next);
            if (next) trigger({ parentId, cursor: next });
          }}
          disabled={!data?.hasMore}
          className="self-start text-xs font-medium text-slate-600 underline underline-offset-4 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white disabled:opacity-40"
        >
          Show {hiddenCount} more
        </button>
      ) : null}
      {/* `cursor` is reserved for future "load next page" if we change the trigger pattern */}
      {cursor ? null : null}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────

/**
 * When we've hit the visual depth cap, stop nesting and render a
 * "Continue this thread" affordance that pops a drawer-like expanded view.
 * Here we inline the fetched subtree below; a full-screen route is a small
 * enhancement on top.
 */
function ContinueThreadLink({ commentId }: { commentId: string }) {
  const [open, setOpen] = useState(false);
  const { data, isFetching } = useGetThreadQuery(
    { commentId },
    { skip: !open },
  );

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-500"
      >
        Continue this thread →
      </button>
    );
  }

  if (isFetching || !data) {
    return (
      <div className="mt-2 text-xs text-slate-400">Loading thread…</div>
    );
  }

  // Rebuild a small tree rooted at `commentId` (exclude root itself — the caller already rendered it).
  const byParent = new Map<string, DiscoverCommentDto[]>();
  for (const row of data.items) {
    if (row.id === commentId) continue;
    const key = row.parentId ?? "__ROOT__";
    const arr = byParent.get(key) ?? [];
    arr.push(row);
    byParent.set(key, arr);
  }

  const firstTier = byParent.get(commentId) ?? [];

  return (
    <div className="mt-3 border-l border-dashed border-slate-300 pl-3 dark:border-white/20">
      {firstTier.map((row) => (
        <ExpandedBranch
          key={row.id}
          row={row}
          byParent={byParent}
        />
      ))}
    </div>
  );
}

function ExpandedBranch({
  row,
  byParent,
}: {
  row: DiscoverCommentDto;
  byParent: Map<string, DiscoverCommentDto[]>;
}) {
  const children = byParent.get(row.id) ?? [];
  return (
    <div className="mt-3">
      <div className="rounded-2xl border border-slate-200/70 bg-white/70 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-950/40">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-950 dark:text-white">
            {row.authorName}
          </span>
          <time>{formatTimestamp(row.createdAt)}</time>
        </div>
        <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
          {row.body || (row.isDeleted ? "[deleted]" : "")}
        </p>
      </div>
      {children.length > 0 ? (
        <div className="ml-3 border-l border-dashed border-slate-300 pl-3 dark:border-white/20">
          {children.map((c) => (
            <ExpandedBranch key={c.id} row={c} byParent={byParent} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────

function CommentAvatar({ comment }: { comment: DiscoverCommentDto }) {
  const initials = comment.authorName
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <Avatar size="sm">
      {comment.authorAvatarUrl ? (
        <AvatarImage asChild>
          <Image
            src={comment.authorAvatarUrl}
            alt={comment.authorName}
            width={32}
            height={32}
          />
        </AvatarImage>
      ) : null}
      <AvatarFallback>{initials || "?"}</AvatarFallback>
    </Avatar>
  );
}

function SkeletonList() {
  return (
    <div className="flex flex-col gap-4">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex gap-3 animate-pulse"
          aria-hidden
        >
          <div className="size-8 rounded-full bg-slate-200 dark:bg-white/10" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-32 rounded bg-slate-200 dark:bg-white/10" />
            <div className="h-12 w-full rounded-2xl bg-slate-200 dark:bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200/70 bg-white/50 px-4 py-8 text-center text-sm text-slate-500 dark:border-white/10 dark:bg-slate-950/30 dark:text-slate-400">
      Be the first to comment.
    </div>
  );
}

function formatTimestamp(iso: string) {
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return d.toLocaleDateString();
}
