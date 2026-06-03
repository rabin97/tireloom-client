"use client";

import { 
  ChevronDown, 
  Edit2, 
  MoreHorizontal,
  Reply, 
  Send, 
  ThumbsUp, 
  Trash2 
} from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { buildPublicProfileHref } from "@/features/profile/profile-routing";
import { cn } from "@/lib/utils";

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
  DeleteCommentPayload,
  DiscoverCommentDto,
} from "@/redux/features/discover/types";

/** Top-level comments are depth 0; replies can nest through depth 3. */
const MAX_REPLY_DEPTH = 3;
const DISPLAY_DEPTH_CAP = MAX_REPLY_DEPTH;

const toneStyles = {
  cyan: {
    accent: "from-cyan-300 via-sky-500 to-teal-300",
    badge: "border-cyan-300/18 bg-cyan-300/10 text-cyan-700 dark:border-cyan-300/16 dark:bg-cyan-300/12 dark:text-cyan-50",
  },
  amber: {
    accent: "from-amber-300 via-orange-400 to-yellow-300",
    badge: "border-amber-300/18 bg-amber-300/10 text-amber-700 dark:border-amber-300/16 dark:bg-amber-300/12 dark:text-amber-50",
  },
  violet: {
    accent: "from-violet-300 via-fuchsia-400 to-sky-300",
    badge: "border-violet-300/18 bg-violet-300/10 text-violet-700 dark:border-violet-300/16 dark:bg-violet-300/12 dark:text-violet-50",
  },
} as const;

type Props = {
  postId: string;
  currentUserId: string | null;
  currentUserName?: string;
  currentUserAvatarUrl?: string | null;
  currentUserIsPremium?: boolean;
  autoFocusComposer?: boolean;
  initialReplyTargetId?: string | null;
  onComposerAutoFocusHandled?: () => void;
  onReplyTargetConsumed?: () => void;
  onCommentCreated?: () => void;
  onCommentDeleted?: () => void;
};

export function CommentsSection({
  postId,
  currentUserId,
  currentUserName,
  currentUserAvatarUrl,
  currentUserIsPremium = false,
  autoFocusComposer = false,
  initialReplyTargetId = null,
  onComposerAutoFocusHandled,
  onReplyTargetConsumed,
  onCommentCreated,
  onCommentDeleted,
}: Props) {
  const [sort, setSort] = useState<CommentSort>("top");
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const activeReplyTargetId = initialReplyTargetId;
  const composerName = currentUserName?.trim() || "You";

  const { data, isFetching, isLoading } = useListCommentsQuery({
    postId,
    sort,
    cursor,
    limit: 20,
    replyPreview: 2,
  });

  const [createComment, { isLoading: creating }] = useCreateCommentMutation();
  const [composerBody, setComposerBody] = useState("");

  useEffect(() => {
    if (!autoFocusComposer) {
      return;
    }

    composerRef.current?.focus();
    onComposerAutoFocusHandled?.();
  }, [autoFocusComposer, onComposerAutoFocusHandled]);

  const handleComposerSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      const body = composerBody.trim();
      if (!body) return;
      try {
        await createComment({
          postId,
          body,
          sort,
          authorAvatarUrl: currentUserAvatarUrl ?? null,
        }).unwrap();
        setComposerBody("");
        onCommentCreated?.();
      } catch {
        // Error surface handled by consumer toast; we leave body in place.
      }
    },
    [
      composerBody,
      createComment,
      currentUserAvatarUrl,
      onCommentCreated,
      postId,
      sort,
    ],
  );

  const handleReplyTargetChange = useCallback(
    (id: string | null) => {
      if (id === null) {
        onReplyTargetConsumed?.();
      }
    },
    [onReplyTargetConsumed],
  );

  const items = data?.items ?? [];

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 pb-3 dark:border-white/10">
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
      </div>

      {currentUserId ? (
        <form
          onSubmit={handleComposerSubmit}
          className="rounded-xl border border-slate-200/60 p-3 dark:border-white/10"
        >
          <div className="flex items-start gap-2.5">
            <CommentUserAvatar
              name={composerName}
              avatarUrl={currentUserAvatarUrl}
              isPremium={currentUserIsPremium}
            />
            <div className="min-w-0 flex-1">
              <textarea
                ref={composerRef}
                value={composerBody}
                onChange={(e) => setComposerBody(e.target.value)}
                placeholder="Add a comment…"
                rows={1}
                className="min-h-11 w-full resize-none rounded-full border border-slate-300/80 bg-white px-4 py-2.5 text-[0.9rem] leading-6 text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] placeholder:text-slate-400 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/10 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:focus:border-primary/40"
                maxLength={2000}
              />
              <div className="mt-2 flex justify-end">
                <Button
                  type="submit"
                  size="sm"
                  disabled={creating || !composerBody.trim()}
                  className="h-8 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/85 disabled:bg-primary/12 disabled:text-primary/45 dark:disabled:bg-primary/20 dark:disabled:text-primary"
                >
                  <Send className="size-3.5" />
                  Comment
                </Button>
              </div>
            </div>
          </div>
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
                currentUserName={composerName}
                currentUserAvatarUrl={currentUserAvatarUrl}
                currentUserIsPremium={currentUserIsPremium}
                depth={0}
                sort={sort}
                initialReplies={top.replies}
                totalReplyCount={top.replyCount}
                activeReplyTargetId={activeReplyTargetId}
                onReplyTargetChange={handleReplyTargetChange}
                onReplyTargetConsumed={onReplyTargetConsumed}
                onCommentCreated={onCommentCreated}
                onCommentDeleted={onCommentDeleted}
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
          className="self-start rounded-full border-slate-300 px-3 dark:border-white/15"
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
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options: { value: CommentSort; label: string }[] = [
    { value: "top", label: "Most relevant" },
    { value: "new", label: "Newest first" },
    { value: "old", label: "Oldest first" },
  ];

  const currentLabel = options.find((o) => o.value === sort)?.label;

  return (
    <div className="flex items-center gap-1">
      <span className="text-[0.78rem] font-medium text-slate-500 dark:text-slate-400">
        Sort by:
      </span>
      <div className="relative" ref={containerRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="group flex items-center gap-1 rounded-md px-1.5 py-0.5 transition-colors hover:bg-slate-100 dark:hover:bg-white/5"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className="text-[0.78rem] font-bold text-slate-700 dark:text-slate-200">
            {currentLabel}
          </span>
          <ChevronDown className={cn(
            "size-3.5 text-slate-500 transition-all duration-200 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-slate-200",
            isOpen && "rotate-180"
          )} />
        </button>

        {isOpen && (
          <div className="absolute right-0 top-full z-50 mt-1 min-w-[140px] overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg animate-in fade-in zoom-in-95 duration-100 dark:border-white/10 dark:bg-slate-900">
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={cn(
                  "flex w-full items-center px-3 py-2 text-left text-[0.78rem] transition-colors",
                  sort === opt.value
                    ? "bg-slate-50 font-bold text-slate-900 dark:bg-white/5 dark:text-white"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CommentUserAvatar({
  name,
  avatarUrl,
  isPremium = false,
}: {
  name: string;
  avatarUrl?: string | null;
  isPremium?: boolean;
}) {
  return (
    <Avatar
      size="default"
      isPremium={isPremium}
      className="border border-slate-200 dark:border-white/10"
    >
      {avatarUrl ? <AvatarImage src={avatarUrl} alt={name} /> : null}
      <AvatarFallback className={cn(
        "bg-gradient-to-br font-semibold text-slate-950 text-[0.76rem]",
        toneStyles.cyan.accent
      )}>
        {getNameInitials(name) || "?"}
      </AvatarFallback>
    </Avatar>
  );
}



function getNameInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

// ────────────────────────────────────────────────────────────────────

type NodeProps = {
  comment: DiscoverCommentDto;
  postId: string;
  currentUserId: string | null;
  currentUserName?: string;
  currentUserAvatarUrl?: string | null;
  currentUserIsPremium?: boolean;
  depth: number;
  sort: CommentSort;
  /** For top-level nodes, inline replies supplied by the list endpoint. */
  initialReplies?: DiscoverCommentDto[];
  /** True count of direct replies (may exceed `initialReplies.length`). */
  totalReplyCount?: number;
  activeReplyTargetId: string | null;
  onReplyTargetChange: (id: string | null) => void;
  onReplyTargetConsumed?: () => void;
  onCommentCreated?: () => void;
  onCommentDeleted?: () => void;
};

function CommentNode({
  comment,
  postId,
  currentUserId,
  currentUserName,
  currentUserAvatarUrl,
  currentUserIsPremium = false,
  depth,
  sort,
  initialReplies,
  totalReplyCount,
  activeReplyTargetId,
  onReplyTargetChange,
  onReplyTargetConsumed,
  onCommentCreated,
  onCommentDeleted,
}: NodeProps) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [childrenOpen, setChildrenOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [createdReplies, setCreatedReplies] = useState<DiscoverCommentDto[]>([]);
  const rootRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Close menu when clicking outside
  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const [toggleLike] = useToggleCommentLikeMutation();
  const [deleteComment] = useDeleteCommentMutation();

  const isAuthor = currentUserId && comment.authorId === currentUserId;
  const directReplyCount = totalReplyCount ?? comment.replyCount;
  const inlineReplies = useMemo(() => {
    const seen = new Set<string>();
    const merged: DiscoverCommentDto[] = [];
    for (const reply of initialReplies ?? []) {
      seen.add(reply.id);
      merged.push(reply);
    }
    for (const reply of createdReplies) {
      if (!seen.has(reply.id)) {
        merged.push(reply);
      }
    }
    return merged;
  }, [createdReplies, initialReplies]);
  const localReplyCount = inlineReplies.length - (initialReplies?.length ?? 0);
  const visibleReplyCount = Math.max(
    directReplyCount + localReplyCount,
    inlineReplies.length,
  );
  const canReply = Boolean(currentUserId) && depth < MAX_REPLY_DEPTH;
  const hasMoreReplies = visibleReplyCount > inlineReplies.length;
  const targetedReplyOpen = canReply && activeReplyTargetId === comment.id;
  const showReplyComposer = canReply && (replyOpen || targetedReplyOpen);
  const showChildren = childrenOpen || targetedReplyOpen;
  const canNestReplies = depth < DISPLAY_DEPTH_CAP;
  const renderedInlineReplies = canNestReplies ? inlineReplies : [];
  const composerHasFollowingRows = renderedInlineReplies.length > 0 || hasMoreReplies;

  // If this node is already at the display cap and it has further descendants,
  // don't nest visually — surface a "Continue this thread" link instead.
  const atDisplayCap = depth >= DISPLAY_DEPTH_CAP;

  useEffect(() => {
    if (!targetedReplyOpen) {
      return;
    }

    rootRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [targetedReplyOpen]);

  // Inline reply previews always show; showChildren gates the expand-more block
  const hasInlineReplies = renderedInlineReplies.length > 0;
  const hasVisibleChildren = hasInlineReplies || (hasMoreReplies && showChildren);

  return (
    <article
      ref={rootRef}
      className="flex flex-col"
      data-comment-id={comment.id}
      data-depth={depth}
    >
      {/* Main comment row */}
      <div className="flex gap-3">
        <div className="flex w-8 shrink-0 flex-col items-center pt-0.5">
          <Link href={buildPublicProfileHref(comment.authorHandle)}>
            <CommentAvatar comment={comment} />
          </Link>
          {/* Spine below avatar when replies or composer are visible */}
          {hasVisibleChildren || showReplyComposer ? (
            <div className="mt-1 w-px flex-1 bg-slate-200 dark:bg-white/10" />
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <div className="py-0.5">
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={buildPublicProfileHref(comment.authorHandle)}
                    className="text-[0.9rem] font-semibold text-slate-950 hover:underline dark:text-white"
                  >
                    {comment.authorName}
                  </Link>
                  {comment.authorRoleLabel ? (
                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[0.66rem] font-medium text-slate-600 ring-1 ring-slate-200/70 dark:bg-white/[0.08] dark:text-slate-300 dark:ring-white/10">
                      {comment.authorRoleLabel}
                    </span>
                  ) : null}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 pt-0.5 text-[0.74rem] text-slate-500 dark:text-slate-400">
                <time>{formatTimestamp(comment.createdAt)}</time>
                {comment.isEdited ? <span>Edited</span> : null}
              </div>
            </div>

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
              <p className="mt-1 whitespace-pre-wrap text-[0.92rem] leading-[1.55] text-slate-800 dark:text-slate-100">
                {comment.body || (comment.isDeleted ? "[deleted]" : "")}
              </p>
            )}
          </div>

          {!comment.isDeleted ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[0.78rem] font-semibold text-slate-600 dark:text-slate-300">
              <button
                type="button"
                onClick={() =>
                  toggleLike({ commentId: comment.id, postId, sort }).catch(() => {})
                }
                className={
                  "flex items-center gap-1.5 transition " +
                  (comment.viewerHasLiked
                    ? "text-sky-600 dark:text-sky-400"
                    : "hover:text-slate-900 dark:hover:text-white")
                }
                aria-pressed={comment.viewerHasLiked}
                title="Like"
              >
                <ThumbsUp className={cn("size-3.5", comment.viewerHasLiked && "fill-current")} />
                {comment.likeCount ? (
                  <span className="text-[0.74rem] font-medium opacity-80">{comment.likeCount}</span>
                ) : null}
              </button>

              {canReply ? (
                <button
                  type="button"
                  onClick={() => {
                    onReplyTargetChange(null);
                    setReplyOpen((v) => !v);
                  }}
                  className="flex items-center gap-1 transition hover:text-slate-900 dark:hover:text-white"
                  title="Reply"
                >
                  <Reply className="size-3.5" />
                </button>
              ) : null}

              {isAuthor ? (
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((v) => !v)}
                    className="flex items-center gap-1 transition hover:text-slate-900 dark:hover:text-white"
                    title="More"
                  >
                    <MoreHorizontal className="size-3.5" />
                  </button>
                  {menuOpen && (
                    <div className="absolute left-0 bottom-full z-10 mb-1 min-w-[100px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-white/10 dark:bg-slate-900">
                      <button
                        type="button"
                        onClick={() => { setEditing(true); setMenuOpen(false); }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs hover:bg-slate-50 dark:hover:bg-white/5"
                      >
                        <Edit2 className="size-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          setMenuOpen(false);
                          try {
                            const result = await deleteComment({ commentId: comment.id, postId, sort }).unwrap();
                            if (shouldDecrementCommentCount(result)) onCommentDeleted?.();
                          } catch { /* handled */ }
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-rose-500 hover:bg-slate-50 dark:hover:bg-white/5"
                      >
                        <Trash2 className="size-3" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          ) : null}

        </div>
      </div>

      {showReplyComposer ? (
        <ReplyConnectorRow continueBelow={composerHasFollowingRows}>
          <ReplyComposer
            postId={postId}
            parentId={comment.id}
            sort={sort}
            currentUserName={currentUserName}
            currentUserAvatarUrl={currentUserAvatarUrl}
            currentUserIsPremium={currentUserIsPremium}
            onCommentCreated={onCommentCreated}
            onCreated={(reply) => {
              setCreatedReplies((current) => [...current, reply]);
            }}
            onDone={() => {
              setReplyOpen(false);
              setChildrenOpen(true);
              onReplyTargetChange(null);
            }}
          />
        </ReplyConnectorRow>
      ) : null}

      {/* Replies — rendered at article level so connectors align under parent avatar */}
      {renderedInlineReplies.length > 0 ? (
        <>
          {renderedInlineReplies.map((reply, i) => {
            const isLast =
              i === renderedInlineReplies.length - 1 && !hasMoreReplies;
            return (
              <ReplyConnectorRow key={reply.id} continueBelow={!isLast}>
                <div className="min-w-0 flex-1 pt-1">
                  <CommentNode
                    comment={reply}
                    postId={postId}
                    currentUserId={currentUserId}
                    currentUserName={currentUserName}
                    currentUserAvatarUrl={currentUserAvatarUrl}
                    currentUserIsPremium={currentUserIsPremium}
                    depth={depth + 1}
                    sort={sort}
                    activeReplyTargetId={activeReplyTargetId}
                    onReplyTargetChange={onReplyTargetChange}
                    onReplyTargetConsumed={onReplyTargetConsumed}
                    onCommentCreated={onCommentCreated}
                    onCommentDeleted={onCommentDeleted}
                  />
                </div>
              </ReplyConnectorRow>
            );
          })}
        </>
      ) : null}

      {/* Expand-more-replies affordance */}
      {hasMoreReplies ||
      (visibleReplyCount > 0 && renderedInlineReplies.length === 0) ? (
        atDisplayCap ? (
          <ContinueThreadLink commentId={comment.id} />
        ) : (
          <ExpandRepliesBlock
            parentId={comment.id}
            postId={postId}
            currentUserId={currentUserId}
            currentUserName={currentUserName}
            currentUserAvatarUrl={currentUserAvatarUrl}
            currentUserIsPremium={currentUserIsPremium}
            depth={depth + 1}
            sort={sort}
            alreadyShown={renderedInlineReplies.map((r) => r.id)}
            totalReplyCount={visibleReplyCount}
            open={showChildren}
            onOpen={() => setChildrenOpen(true)}
            activeReplyTargetId={activeReplyTargetId}
            onReplyTargetChange={onReplyTargetChange}
            onReplyTargetConsumed={onReplyTargetConsumed}
            onCommentCreated={onCommentCreated}
            onCommentDeleted={onCommentDeleted}
          />
        )
      ) : null}
    </article>
  );
}

// ────────────────────────────────────────────────────────────────────

function ReplyConnectorRow({
  children,
  continueBelow,
}: {
  children: ReactNode;
  continueBelow: boolean;
}) {
  return (
    <div className="flex gap-3">
      <div className="relative w-8 shrink-0 self-stretch">
        <div
          className="absolute left-[15px] top-0 h-5 w-[17px] rounded-bl-lg border-b border-l border-slate-200 dark:border-white/10"
          aria-hidden="true"
        />
        {continueBelow ? (
          <div className="absolute bottom-0 left-[15px] top-5 w-px bg-slate-200 dark:bg-white/10" />
        ) : null}
      </div>
      {children}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────

function ReplyComposer({
  postId,
  parentId,
  sort,
  currentUserName,
  currentUserAvatarUrl,
  currentUserIsPremium = false,
  onCommentCreated,
  onCreated,
  onDone,
}: {
  postId: string;
  parentId: string;
  sort: CommentSort;
  currentUserName?: string;
  currentUserAvatarUrl?: string | null;
  currentUserIsPremium?: boolean;
  onCommentCreated?: () => void;
  onCreated?: (comment: DiscoverCommentDto) => void;
  onDone: () => void;
}) {
  const [body, setBody] = useState("");
  const [createComment, { isLoading }] = useCreateCommentMutation();
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const composerName = currentUserName?.trim() || "You";

  return (
    <form
      className="rounded-xl border border-slate-200/60 p-2.5 dark:border-white/10"
      onSubmit={async (e) => {
        e.preventDefault();
        const trimmed = body.trim();
        if (!trimmed) return;
        try {
          const created = await createComment({
            postId,
            parentId,
            body: trimmed,
            sort,
            authorAvatarUrl: currentUserAvatarUrl ?? null,
          }).unwrap();
          setBody("");
          onCommentCreated?.();
          onCreated?.(created);
          onDone();
        } catch {
          /* keep body */
        }
      }}
    >
      <div className="flex items-start gap-2.5">
        <CommentUserAvatar
          name={composerName}
          avatarUrl={currentUserAvatarUrl}
          isPremium={currentUserIsPremium}
        />
        <div className="min-w-0 flex-1">
          <textarea
            ref={ref}
            autoFocus
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a reply…"
            rows={1}
            maxLength={2000}
            className="min-h-10 w-full resize-none rounded-full border border-slate-300/80 bg-white px-4 py-2 text-[0.88rem] leading-6 text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] placeholder:text-slate-400 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/10 dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
          />
          <div className="mt-2 flex items-center justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-8 rounded-full px-3 text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
              onClick={onDone}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isLoading || !body.trim()}
              className="h-8 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/85 disabled:bg-primary/12 disabled:text-primary/45 dark:disabled:bg-primary/20 dark:disabled:text-primary"
            >
              <Send className="size-3.5" />
              Reply
            </Button>
          </div>
        </div>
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
        className="w-full resize-none rounded-xl border border-slate-300 bg-white p-3 text-[0.92rem] leading-6 text-slate-900 focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/10 dark:border-white/15 dark:bg-white/[0.04] dark:text-white"
      />
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="rounded-full"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={isLoading || !body.trim()}
          className="rounded-full bg-primary text-primary-foreground hover:bg-primary/85 disabled:bg-primary/12 disabled:text-primary/45 dark:disabled:bg-primary/20 dark:disabled:text-primary"
        >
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
  currentUserName,
  currentUserAvatarUrl,
  currentUserIsPremium = false,
  depth,
  sort,
  alreadyShown,
  totalReplyCount,
  open,
  onOpen,
  activeReplyTargetId,
  onReplyTargetChange,
  onReplyTargetConsumed,
  onCommentCreated,
  onCommentDeleted,
}: {
  parentId: string;
  postId: string;
  currentUserId: string | null;
  currentUserName?: string;
  currentUserAvatarUrl?: string | null;
  currentUserIsPremium?: boolean;
  depth: number;
  sort: CommentSort;
  alreadyShown: string[];
  totalReplyCount: number;
  open: boolean;
  onOpen: () => void;
  activeReplyTargetId: string | null;
  onReplyTargetChange: (id: string | null) => void;
  onReplyTargetConsumed?: () => void;
  onCommentCreated?: () => void;
  onCommentDeleted?: () => void;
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
        className="mt-2.5 text-[0.78rem] font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
      >
        View {totalReplyCount - alreadyShown.length} more{" "}
        {totalReplyCount - alreadyShown.length === 1 ? "reply" : "replies"}
      </button>
    );
  }

  return (
    <div className="mt-2">
      {extras.map((reply, index) => {
        const hasFollowingRow =
          index < extras.length - 1 || isFetching || hiddenCount > 0;

        return (
          <ReplyConnectorRow key={reply.id} continueBelow={hasFollowingRow}>
            <div className="min-w-0 flex-1 pt-1">
              <CommentNode
                comment={reply}
                postId={postId}
                currentUserId={currentUserId}
                currentUserName={currentUserName}
                currentUserAvatarUrl={currentUserAvatarUrl}
                currentUserIsPremium={currentUserIsPremium}
                depth={depth}
                sort={sort}
                activeReplyTargetId={activeReplyTargetId}
                onReplyTargetChange={onReplyTargetChange}
                onReplyTargetConsumed={onReplyTargetConsumed}
                onCommentCreated={onCommentCreated}
                onCommentDeleted={onCommentDeleted}
              />
            </div>
          </ReplyConnectorRow>
        );
      })}
      {isFetching ? (
        <ReplyConnectorRow continueBelow={false}>
          <div className="min-w-0 flex-1 py-2 text-xs text-slate-400">
            Loading replies…
          </div>
        </ReplyConnectorRow>
      ) : hiddenCount > 0 ? (
        <ReplyConnectorRow continueBelow={false}>
          <button
            type="button"
            onClick={() => {
              const next = data?.nextCursor ?? undefined;
              setCursor(next);
              if (next) trigger({ parentId, cursor: next });
            }}
            disabled={!data?.hasMore}
            className="self-start py-2 text-[0.78rem] font-semibold text-slate-600 hover:text-slate-900 disabled:opacity-40 dark:text-slate-300 dark:hover:text-white"
          >
            Show {hiddenCount} more
          </button>
        </ReplyConnectorRow>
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
        className="mt-2.5 inline-flex items-center gap-1 text-[0.78rem] font-semibold text-sky-600 hover:text-sky-500"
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
    <div className="mt-3 ml-3 border-l border-slate-200/70 pl-4 dark:border-white/10">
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
    <div className="mt-2.5">
      <div className="text-sm">
        <div className="flex items-center gap-2 text-[0.74rem] text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-950 dark:text-white">
            {row.authorName}
          </span>
          <time>{formatTimestamp(row.createdAt)}</time>
        </div>
        <p className="mt-1 whitespace-pre-wrap text-[0.9rem] leading-[1.55] text-slate-700 dark:text-slate-200">
          {row.body || (row.isDeleted ? "[deleted]" : "")}
        </p>
      </div>
      {children.length > 0 ? (
        <div className="ml-3 border-l border-slate-200/70 pl-4 dark:border-white/10">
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
  const role = (comment.authorRoleLabel || "").toLowerCase();
  const accent = role.includes("brand")
    ? toneStyles.amber.accent
    : role.includes("agency")
      ? toneStyles.violet.accent
      : toneStyles.cyan.accent;

  return (
    <Avatar
      size="default"
      isPremium={comment.authorIsPremium}
      className="border border-slate-200 dark:border-white/10"
    >
      {comment.authorAvatarUrl ? (
        <AvatarImage src={comment.authorAvatarUrl} alt={comment.authorName} />
      ) : null}
      <AvatarFallback className={cn(
        "bg-gradient-to-br font-semibold text-slate-950 text-[0.76rem]",
        accent
      )}>
        {getNameInitials(comment.authorName) || "?"}
      </AvatarFallback>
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
    <div className="rounded-xl border border-dashed border-slate-200/70 bg-slate-50/70 px-4 py-8 text-center text-sm text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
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

function shouldDecrementCommentCount(payload: DeleteCommentPayload) {
  return payload.mode === "soft" || payload.mode === "hard";
}
