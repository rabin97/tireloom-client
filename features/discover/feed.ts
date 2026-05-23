import { formatDistanceToNowStrict } from "date-fns";
import type { JSONContent } from "@tiptap/core";

import { ApiError } from "@/features/auth/api";
import { API_BASE_URL } from "@/features/auth/constants";
import type { SystemRole } from "@/features/auth/types";
import type {
  DiscoverComment,
  DiscoverMode,
  DiscoverPost,
  DiscoverRepostContext,
} from "@/features/discover/data";

const DISCOVER_MEDIA_BASE_URL =
  process.env.NEXT_PUBLIC_DISCOVER_MEDIA_BASE_URL?.trim().replace(/\/+$/, "");

export type DiscoverFeedPage = {
  posts: DiscoverPost[];
  message: string;
  nextCursor: string | null;
  hasMore: boolean;
};

type Envelope<T> = {
  data?: T;
  items?: T extends Array<unknown> ? T : never;
  posts?: T extends Array<unknown> ? T : never;
};

function getApiBaseUrl() {
  if (typeof window !== "undefined") {
    return API_BASE_URL;
  }

  const upstream =
    process.env.NODE_ENV === "production"
      ? process.env.API_URL
      : process.env.DEV_API_URL || process.env.API_URL;

  return upstream ? `${upstream}/api/v1` : API_BASE_URL;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function asNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  return undefined;
}

function asBoolean(value: unknown) {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();

    if (normalized === "true") {
      return true;
    }

    if (normalized === "false") {
      return false;
    }
  }

  return undefined;
}

function resolveIsPremium(
  input: Record<string, unknown>,
  author?: Record<string, unknown> | null,
) {
  const direct =
    asBoolean(input.actorIsPremium) ??
    asBoolean(input.authorIsPremium) ??
    asBoolean(input.isPremium) ??
    asBoolean(author?.isPremium);

  if (typeof direct === "boolean") {
    return direct;
  }

  const subscription = isRecord(author?.subscription)
    ? author.subscription
    : isRecord(input.subscription)
      ? input.subscription
      : null;
  const status = asString(subscription?.status)?.toLowerCase();
  const tier = asString(subscription?.tier)?.toUpperCase();

  return tier === "PREMIUM" && ["active", "trialing"].includes(status ?? "");
}

function asArray(value: unknown) {
  return Array.isArray(value) ? value : [];
}

function asStringArray(value: unknown) {
  return asArray(value)
    .map((item) => asString(item))
    .filter((item): item is string => Boolean(item));
}

function asRichTextJson(value: unknown): JSONContent | undefined {
  if (typeof value === "string" && value.trim()) {
    try {
      return asRichTextJson(JSON.parse(value));
    } catch {
      return undefined;
    }
  }

  if (!isRecord(value) || typeof value.type !== "string") {
    return undefined;
  }

  return value as JSONContent;
}

function resolveRichTextJson(...values: unknown[]) {
  for (const value of values) {
    const content = asRichTextJson(value);

    if (content) {
      return content;
    }
  }

  return undefined;
}

function richTextJsonToPlainText(value?: JSONContent): string {
  if (!value) {
    return "";
  }

  if (typeof value.text === "string") {
    return value.text;
  }

  const children = Array.isArray(value.content)
    ? value.content.map(richTextJsonToPlainText).join("")
    : "";

  if (value.type === "paragraph" || value.type === "heading") {
    return `${children}\n`;
  }

  if (value.type === "hardBreak") {
    return "\n";
  }

  return children;
}

function trimRichTextJson(value?: JSONContent) {
  return richTextJsonToPlainText(value).replace(/\s+/g, " ").trim();
}

function stripAwsSignature(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return undefined;
  }

  if (!/^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/[?#].*$/, "");
  }

  try {
    const url = new URL(trimmed);
    const searchKeys = [...url.searchParams.keys()].map((key) =>
      key.toLowerCase(),
    );
    const hasAwsSignature = searchKeys.some(
      (key) =>
        key === "x-amz-algorithm" ||
        key === "x-amz-signature" ||
        key === "x-amz-credential" ||
        key === "x-amz-date" ||
        key === "x-amz-expires" ||
        key === "awsaccesskeyid" ||
        key === "signature" ||
        key === "expires",
    );

    if (hasAwsSignature) {
      url.search = "";
      url.hash = "";
    }

    return url.toString();
  } catch {
    return trimmed.replace(/[?#].*$/, "");
  }
}

function buildPublicMediaUrlFromKey(value: unknown) {
  const key = asString(value)?.replace(/^\/+/, "");

  if (!key || !DISCOVER_MEDIA_BASE_URL) {
    return undefined;
  }

  return `${DISCOVER_MEDIA_BASE_URL}/${key}`;
}

function isDisplayMediaUrl(value: string) {
  return /^(https?:\/\/|\/|blob:|data:)/i.test(value);
}

function resolveDisplayMediaUrl(...values: unknown[]) {
  for (const value of values) {
    const text = asString(value);

    if (!text) {
      continue;
    }

    if (isDisplayMediaUrl(text)) {
      const direct = stripAwsSignature(text);

      if (direct) {
        return direct;
      }
    }

    const fromKey = buildPublicMediaUrlFromKey(text);

    if (fromKey) {
      return fromKey;
    }
  }

  return undefined;
}

function normalizeMediaUrls(values: unknown[]) {
  return values
    .map((value) => resolveDisplayMediaUrl(value))
    .filter(
      (value, index, array): value is string =>
        Boolean(value) && array.indexOf(value) === index,
    );
}

function buildTimestampLabel(value?: string) {
  if (!value) {
    return "Just now";
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return "Just now";
  }

  return formatDistanceToNowStrict(parsed, { addSuffix: true });
}

function resolveRole(value: unknown): SystemRole {
  const normalized = asString(value)?.toUpperCase();

  if (
    normalized === "BRAND" ||
    normalized === "AGENCY" ||
    normalized === "CREATOR"
  ) {
    return normalized;
  }

  return "CREATOR";
}

function resolveToneForRole(role: SystemRole): DiscoverPost["tone"] {
  if (role === "BRAND") {
    return "amber";
  }

  if (role === "AGENCY") {
    return "violet";
  }

  return "cyan";
}

function resolveTone(value: unknown, role: SystemRole): DiscoverPost["tone"] {
  const normalized = asString(value)?.toLowerCase();

  if (
    normalized === "cyan" ||
    normalized === "amber" ||
    normalized === "emerald" ||
    normalized === "violet" ||
    normalized === "rose"
  ) {
    return normalized;
  }

  return resolveToneForRole(role);
}

function resolveRoleLabel(role: SystemRole) {
  if (role === "BRAND") {
    return "Brand team";
  }

  if (role === "AGENCY") {
    return "Agency team";
  }

  return "Creator";
}

function resolveMediaKind(input: Record<string, unknown>) {
  const media = isRecord(input.media) ? input.media : null;
  const rawKind = (
    asString(input.mediaKind) ??
    asString(input.type) ??
    asString(input.postType) ??
    asString(input.contentType) ??
    asString(media?.kind) ??
    asString(media?.type)
  )?.toLowerCase();

  if (!rawKind) {
    const imageUrl =
      asString(input.imageUrl) ??
      asString(input.previewImageUrl) ??
      asString(media?.imageUrl);

    if (imageUrl) {
      return "photo" as const;
    }

    return "text" as const;
  }

  if (
    rawKind.includes("ugc") ||
    rawKind.includes("video") ||
    rawKind.includes("reel")
  ) {
    return "video" as const;
  }

  if (
    rawKind.includes("image") ||
    rawKind.includes("photo") ||
    rawKind.includes("carousel")
  ) {
    return "photo" as const;
  }

  if (rawKind.includes("doc") || rawKind.includes("pdf")) {
    return "document" as const;
  }

  if (rawKind.includes("announce") || rawKind.includes("opportun")) {
    return "announcement" as const;
  }

  if (rawKind.includes("research") || rawKind.includes("insight")) {
    return "research" as const;
  }

  if (
    rawKind.includes("text") ||
    rawKind.includes("note") ||
    rawKind.includes("thread")
  ) {
    return "text" as const;
  }

  return "text" as const;
}

function resolveModes(mediaKind: DiscoverPost["mediaKind"]): DiscoverMode[] {
  if (mediaKind === "video") {
    return ["ALL", "VIDEO", "MOMENTUM"];
  }

  if (mediaKind === "research" || mediaKind === "text") {
    return ["ALL", "RESEARCH"];
  }

  if (mediaKind === "announcement") {
    return ["ALL", "OPPORTUNITIES", "MOMENTUM"];
  }

  return ["ALL", "MOMENTUM"];
}

function resolveMode(value: unknown): DiscoverMode | null {
  const normalized = asString(value)?.toUpperCase();

  if (
    normalized === "ALL" ||
    normalized === "VIDEO" ||
    normalized === "OPPORTUNITIES" ||
    normalized === "RESEARCH" ||
    normalized === "MOMENTUM" ||
    normalized === "SAVED"
  ) {
    return normalized;
  }

  return null;
}

function resolvePostModes(
  input: Record<string, unknown>,
  mediaKind: DiscoverPost["mediaKind"],
): DiscoverMode[] {
  const rawModes = asArray(input.modes)
    .map((mode) => resolveMode(mode))
    .filter((mode): mode is DiscoverMode => Boolean(mode));

  if (!rawModes.length) {
    return resolveModes(mediaKind);
  }

  return rawModes.includes("ALL") ? rawModes : ["ALL", ...rawModes];
}

function resolveVisualSource(
  input: Record<string, unknown>,
  mediaKind: DiscoverPost["mediaKind"],
) {
  const media = isRecord(input.media) ? input.media : null;
  const mediaUrl = resolveDisplayMediaUrl(
    input.mediaUrl,
    input.videoUrl,
    input.imageUrl,
    input.assetUrl,
    input.url,
    input.mediaKey,
    media?.url,
    media?.src,
    media?.key,
  );
  const previewImageUrl = resolveDisplayMediaUrl(
    input.previewImageUrl,
    input.posterUrl,
    input.thumbnailUrl,
    input.coverImageUrl,
    input.previewImageKey,
    input.posterKey,
    input.thumbnailKey,
    media?.previewImageUrl,
    media?.posterUrl,
    media?.thumbnailUrl,
    media?.previewImageKey,
    media?.posterKey,
    media?.thumbnailKey,
    mediaKind === "photo" ? mediaUrl : undefined,
  );
  const durationLabel =
    asString(input.durationLabel) ??
    asString(input.duration) ??
    asString(media?.durationLabel) ??
    asString(media?.duration);
  const mediaAspectRatio =
    asString(input.mediaAspectRatio) ??
    asString(input.aspectRatio) ??
    asString(media?.aspectRatio);

  return {
    mediaUrl,
    previewImageUrl,
    durationLabel,
    mediaAspectRatio,
  };
}

function resolveActorAvatarUrl(
  input: Record<string, unknown>,
  author: Record<string, unknown> | null,
) {
  const creatorProfile = isRecord(author?.creatorProfile)
    ? author.creatorProfile
    : isRecord(input.creatorProfile)
      ? input.creatorProfile
      : null;
  const brandProfile = isRecord(author?.brandProfile)
    ? author.brandProfile
    : isRecord(input.brandProfile)
      ? input.brandProfile
      : null;
  const agencyProfile = isRecord(author?.agencyProfile)
    ? author.agencyProfile
    : isRecord(input.agencyProfile)
      ? input.agencyProfile
      : null;

  return resolveDisplayMediaUrl(
    input.actorAvatarUrl,
    input.authorAvatarUrl,
    input.avatarUrl,
    input.logoUrl,
    author?.avatarUrl,
    author?.imageUrl,
    author?.profileImageUrl,
    author?.logoUrl,
    creatorProfile?.avatarUrl,
    brandProfile?.logoUrl,
    agencyProfile?.logoUrl,
  );
}

function resolveActorCoverImageUrl(
  input: Record<string, unknown>,
  author: Record<string, unknown> | null,
) {
  const creatorProfile = isRecord(author?.creatorProfile)
    ? author.creatorProfile
    : null;
  const brandProfile = isRecord(author?.brandProfile)
    ? author.brandProfile
    : null;
  const agencyProfile = isRecord(author?.agencyProfile)
    ? author.agencyProfile
    : null;

  return resolveDisplayMediaUrl(
    input.actorCoverImageUrl,
    input.authorCoverImageUrl,
    input.profileCoverImageUrl,
    input.backgroundImageUrl,
    author?.coverImageUrl,
    creatorProfile?.coverImageUrl,
    brandProfile?.coverImageUrl,
    agencyProfile?.coverImageUrl,
  );
}

function resolveEngagement(input: Record<string, unknown>) {
  const engagement = isRecord(input.engagement) ? input.engagement : null;
  const count = (...values: unknown[]) => {
    for (const value of values) {
      const parsed = asNumber(value);

      if (typeof parsed === "number") {
        return Math.max(0, Math.trunc(parsed));
      }
    }

    return 0;
  };

  return {
    likes: count(
      engagement?.likes,
      engagement?.backs,
      input.likeCount,
      input.backCount,
    ),
    comments: count(engagement?.comments, input.commentCount, input.comments),
    reposts: count(
      engagement?.reposts,
      engagement?.echoes,
      input.repostCount,
      input.echoCount,
    ),
    shares: count(engagement?.shares, input.shareCount),
    signals: count(engagement?.signals, input.saveCount, input.signalCount),
  };
}

function resolveViewerState(
  input: Record<string, unknown>,
): DiscoverPost["viewerState"] {
  const viewerState = isRecord(input.viewerState) ? input.viewerState : null;
  const viewer = isRecord(input.viewer) ? input.viewer : null;

  return {
    liked:
      asBoolean(viewerState?.liked) ??
      asBoolean(viewerState?.backed) ??
      asBoolean(viewer?.liked) ??
      asBoolean(viewer?.backed) ??
      asBoolean(input.viewerHasLiked) ??
      asBoolean(input.viewerHasBacked) ??
      asBoolean(input.liked) ??
      false,
    reposted:
      asBoolean(viewerState?.reposted) ??
      asBoolean(viewerState?.echoed) ??
      asBoolean(viewer?.reposted) ??
      asBoolean(viewer?.echoed) ??
      asBoolean(input.viewerHasReposted) ??
      asBoolean(input.viewerHasEchoed) ??
      asBoolean(input.reposted) ??
      false,
    following:
      asBoolean(viewerState?.following) ??
      asBoolean(viewerState?.isFollowing) ??
      asBoolean(viewer?.following) ??
      asBoolean(viewer?.isFollowing) ??
      asBoolean(input.viewerIsFollowing) ??
      asBoolean(input.isFollowing) ??
      false,
    signaled:
      asBoolean(viewerState?.signaled) ??
      asBoolean(viewer?.signaled) ??
      asBoolean(input.viewerHasSignaled) ??
      false,
    saved:
      asBoolean(viewerState?.saved) ??
      asBoolean(viewer?.saved) ??
      asBoolean(input.viewerHasSaved) ??
      asBoolean(input.saved) ??
      false,
    commentsOpen: false,
  };
}

function normalizeComment(
  input: unknown,
  index: number,
): DiscoverComment | null {
  if (!isRecord(input)) {
    return null;
  }

  const author = isRecord(input.author) ? input.author : null;
  const authorName =
    asString(input.authorName) ?? asString(input.name) ?? "Tierloom member";
  const bodyJson = resolveRichTextJson(
    input.bodyJson,
    input.contentJson,
    input.jsonContent,
    input.bodyContent,
    input.content,
  );
  const body =
    asString(input.body) ?? asString(input.content) ?? asString(input.text);
  const bodyFallback = body ?? trimRichTextJson(bodyJson);

  if (!bodyFallback) {
    return null;
  }

  const authorAvatarUrl = resolveDisplayMediaUrl(
    input.authorAvatarUrl,
    input.avatarUrl,
    author?.avatarUrl,
    author?.imageUrl,
    author?.profileImageUrl,
    isRecord(author?.creatorProfile)
      ? author.creatorProfile.avatarUrl
      : undefined,
    isRecord(author?.brandProfile) ? author.brandProfile.logoUrl : undefined,
    isRecord(author?.agencyProfile) ? author.agencyProfile.logoUrl : undefined,
  );

  return {
    id: asString(input.id) ?? `server-comment-${index}`,
    authorId: asString(input.authorId) ?? asString(author?.id) ?? "unknown",
    authorName,
    authorHandle: asString(input.authorHandle) ?? asString(author?.handle) ?? "@tierloom",
    authorAvatarUrl,
    authorIsPremium: resolveIsPremium(input, author),
    authorRoleLabel:
      asString(input.authorRoleLabel) ??
      resolveRoleLabel(resolveRole(input.authorRole ?? input.role)),
    body: bodyFallback,
    bodyJson,
    timestampLabel: buildTimestampLabel(
      asString(input.createdAt) ?? asString(input.timestamp),
    ),
    liked: asBoolean(input.viewerHasLiked) ?? asBoolean(input.liked) ?? false,
    likeCount: asNumber(input.likeCount) ?? asNumber(input.likes) ?? 0,
  };
}

function normalizeMetrics(input: Record<string, unknown>) {
  const rawMetrics = asArray(input.metrics);

  return rawMetrics
    .map((metric, index) => {
      if (isRecord(metric)) {
        const label = asString(metric.label) ?? `Metric ${index + 1}`;
        const value = asString(metric.value) ?? asString(metric.detail);

        if (!value) {
          return null;
        }

        return { label, value };
      }

      if (typeof metric === "string" && metric.trim()) {
        return { label: `Metric ${index + 1}`, value: metric.trim() };
      }

      return null;
    })
    .filter((metric): metric is NonNullable<typeof metric> => Boolean(metric))
    .slice(0, 4);
}

function normalizeRepostOriginal(
  input: unknown,
): DiscoverRepostContext["original"] {
  if (!isRecord(input)) {
    return null;
  }

  const author = isRecord(input.author) ? input.author : null;
  const brand = isRecord(input.brand) ? input.brand : null;
  const brandProfile = isRecord(input.brandProfile) ? input.brandProfile : null;
  const explicitType = asString(input.type)?.toLowerCase();
  const mediaKind = resolveMediaKind(input);
  const media = isRecord(input.media) ? input.media : null;
  const visual = resolveVisualSource(input, mediaKind);
  const bodyJson = resolveRichTextJson(
    input.bodyJson,
    input.contentJson,
    input.jsonContent,
    input.bodyContent,
    input.content,
  );
  const bodyText = trimRichTextJson(bodyJson);
  const title =
    asString(input.title) ??
    asString(input.campaignName) ??
    asString(input.name) ??
    asString(input.body) ??
    (bodyText || "Original post");

  return {
    id: asString(input.id) ?? title,
    slug: asString(input.slug),
    type:
      explicitType === "campaign" ||
      Boolean(brand || brandProfile || asString(input.brandProfileId))
        ? "campaign"
        : "post",
    title,
    actorName:
      asString(input.actorName) ??
      asString(input.authorName) ??
      asString(author?.name) ??
      asString(author?.displayName) ??
      asString(input.brandName) ??
      asString(brand?.companyName) ??
      asString(brandProfile?.companyName),
    actorHandle:
      asString(input.actorHandle) ??
      asString(input.authorHandle) ??
      asString(author?.handle) ??
      (asString(author?.username)
        ? `@${asString(author?.username)}`
        : undefined),
    actorIsPremium: resolveIsPremium(input, author),
    body:
      asString(input.body) ??
      asString(input.description) ??
      asString(input.caption),
    bodyJson,
    formatLabel:
      asString(input.formatLabel) ??
      asString(input.postFormat) ??
      (mediaKind === "video"
        ? "Video post"
        : mediaKind === "photo"
          ? "Image post"
          : mediaKind === "text"
            ? "Text post"
            : "Post"),
    mediaKind,
    mediaTitle: asString(input.mediaTitle) ?? asString(media?.title) ?? title,
    mediaMeta:
      asString(input.mediaMeta) ??
      asString(media?.label) ??
      asString(input.platform) ??
      "",
    mediaMetric:
      asString(input.mediaMetric) ??
      asString(input.metric) ??
      asString(input.performanceLabel) ??
      "",
    mediaUrl: visual.mediaUrl,
    previewImageUrl: visual.previewImageUrl,
    durationLabel: visual.durationLabel,
    mediaAspectRatio: visual.mediaAspectRatio,
    mediaImages: normalizeMediaUrls([
      ...asStringArray(input.mediaImages),
      ...asStringArray(input.mediaImageUrls),
      ...asStringArray(input.imageUrls),
      ...asStringArray(input.mediaImageKeys),
      ...asStringArray(media?.images),
      ...asStringArray(media?.imageUrls),
      ...asStringArray(media?.imageKeys),
    ]).slice(0, 8),
    documentPageCount:
      asNumber(input.documentPageCount) ??
      asNumber(input.pageCount) ??
      asNumber(media?.pageCount),
  };
}

function normalizeRepostContext(
  input: Record<string, unknown>,
): DiscoverRepostContext | undefined {
  const repost = isRecord(input.repost) ? input.repost : null;
  const kind = asString(repost?.kind) ?? asString(input.repostKind);
  const original =
    normalizeRepostOriginal(repost?.original) ??
    normalizeRepostOriginal(input.originalPost) ??
    normalizeRepostOriginal(input.originalCampaign);

  if (!kind && !original) {
    return undefined;
  }

  return {
    kind: kind ?? "SIMPLE",
    original,
  };
}

function createPostId(prefix: string, index: number) {
  return `${prefix}-${index + 1}`;
}

export function normalizeServerPost(
  input: unknown,
  index: number,
): DiscoverPost | null {
  if (!isRecord(input)) {
    return null;
  }

  if (asString(input.actorName) && asString(input.title)) {
    const role = resolveRole(
      input.role ?? input.authorRole ?? input.systemRole,
    );
    const mediaKind = resolveMediaKind(input);
    const media = isRecord(input.media) ? input.media : null;
    const author = isRecord(input.author) ? input.author : null;
    const visual = resolveVisualSource(input, mediaKind);
    const bodyJson = resolveRichTextJson(
      input.bodyJson,
      input.contentJson,
      input.jsonContent,
      input.bodyContent,
      input.content,
    );

    return {
      id: asString(input.id) ?? createPostId("server-post", index),
      slug: asString(input.slug),
      actorId:
        asString(input.actorId) ??
        asString(input.authorId) ??
        asString(author?.id),
      dataSource: "server",
      role,
      actorName: asString(input.actorName) ?? "Tierloom creator",
      actorHandle: asString(input.actorHandle) ?? "@tierloom",
      actorAvatarUrl: resolveActorAvatarUrl(input, author),
      actorIsPremium: resolveIsPremium(input, author),
      actorCoverImageUrl: resolveActorCoverImageUrl(input, author),
      actorTagline:
        asString(input.actorTagline) ?? "Publishing creator proof in public",
      actorRoleLabel: asString(input.actorRoleLabel) ?? resolveRoleLabel(role),
      location: asString(input.location) ?? "Creator workspace",
      timestampLabel:
        asString(input.timestampLabel) ??
        buildTimestampLabel(
          asString(input.createdAt) ?? asString(input.publishedAt),
        ),
      tone: resolveTone(input.tone, role),
      formatLabel: asString(input.formatLabel) ?? "Post",
      typeLabel: asString(input.typeLabel) ?? "Creator post",
      title: asString(input.title) ?? "Untitled post",
      body: asString(input.body) ?? trimRichTextJson(bodyJson),
      bodyJson,
      mediaKind,
      mediaTitle:
        asString(input.mediaTitle) ?? asString(input.title) ?? "Post preview",
      mediaMeta: asString(input.mediaMeta) ?? "",
      mediaMetric: asString(input.mediaMetric) ?? "",
      mediaUrl: visual.mediaUrl,
      previewImageUrl: visual.previewImageUrl,
      durationLabel: visual.durationLabel,
      mediaAspectRatio: visual.mediaAspectRatio,
      documentPageCount:
        asNumber(input.documentPageCount) ?? asNumber(input.pageCount),
      mediaImages: normalizeMediaUrls([
        ...asStringArray(input.mediaImages),
        ...asStringArray(input.mediaImageUrls),
        ...asStringArray(input.imageUrls),
        ...asStringArray(input.mediaImageKeys),
        ...asStringArray(media?.images),
        ...asStringArray(media?.imageUrls),
        ...asStringArray(media?.imageKeys),
      ]).slice(0, 8),
      tierLabel: asString(input.tierLabel),
      connectionLabel: asString(input.connectionLabel),
      verified: asBoolean(input.verified) ?? asBoolean(input.isVerified),
      metrics: normalizeMetrics(input),
      highlights: asStringArray(input.highlights).slice(0, 4),
      tags: asStringArray(input.tags).slice(0, 5),
      repost: normalizeRepostContext(input),
      signalActionLabel: asString(input.signalActionLabel) ?? "Save proof",
      engagement: resolveEngagement(input),
      comments: asArray(input.commentsPreview ?? input.comments)
        .map((comment, commentIndex) => normalizeComment(comment, commentIndex))
        .filter((comment): comment is DiscoverComment => Boolean(comment)),
      commentDraft: "",
      modes: resolvePostModes(input, mediaKind),
      viewerState: resolveViewerState(input),
    };
  }

  const role = resolveRole(input.role ?? input.authorRole ?? input.systemRole);
  const mediaKind = resolveMediaKind(input);
  const media = isRecord(input.media) ? input.media : null;
  const author = isRecord(input.author) ? input.author : null;
  const visual = resolveVisualSource(input, mediaKind);
  const bodyJson = resolveRichTextJson(
    input.bodyJson,
    input.contentJson,
    input.jsonContent,
    input.bodyContent,
    input.content,
  );
  const body =
    asString(input.body) ??
    asString(input.content) ??
    asString(input.caption) ??
    asString(input.description) ??
    asString(input.text) ??
    trimRichTextJson(bodyJson) ??
    "";
  const title =
    asString(input.title) ??
    asString(input.headline) ??
    (body
      ? `${body.slice(0, 96)}${body.length > 96 ? "..." : ""}`
      : "Creator post");
  const location =
    asString(input.location) ??
    [asString(input.city), asString(input.country)]
      .filter(Boolean)
      .join(", ") ??
    "Creator workspace";
  const tags = [
    ...asArray(input.tags)
      .map((item) => asString(item))
      .filter((item): item is string => Boolean(item)),
    ...asArray(input.niches)
      .map((item) => asString(item))
      .filter((item): item is string => Boolean(item)),
  ].slice(0, 5);

  return {
    id: asString(input.id) ?? createPostId("server-post", index),
    slug: asString(input.slug),
    actorId:
      asString(input.actorId) ??
      asString(input.authorId) ??
      asString(author?.id),
    dataSource: "server",
    role,
    actorName:
      asString(input.actorName) ??
      asString(input.authorName) ??
      asString(author?.name) ??
      asString(author?.displayName) ??
      "Tierloom creator",
    actorHandle:
      asString(input.actorHandle) ??
      asString(input.authorHandle) ??
      asString(author?.handle) ??
      `@${asString(input.username) ?? asString(author?.username) ?? "tierloom"}`,
    actorAvatarUrl: resolveActorAvatarUrl(input, author),
    actorIsPremium: resolveIsPremium(input, author),
    actorCoverImageUrl: resolveActorCoverImageUrl(input, author),
    actorTagline:
      asString(input.actorTagline) ??
      asString(input.tagline) ??
      asString(input.headline) ??
      asString(author?.tagline) ??
      "Publishing creator proof in public",
    actorRoleLabel:
      asString(input.actorRoleLabel) ??
      asString(input.authorRoleLabel) ??
      resolveRoleLabel(role),
    location: location || "Creator workspace",
    timestampLabel: buildTimestampLabel(
      asString(input.createdAt) ?? asString(input.publishedAt),
    ),
    tone: resolveTone(input.tone, role),
    formatLabel:
      asString(input.formatLabel) ??
      asString(input.postFormat) ??
      (mediaKind === "video"
        ? "Video post"
        : mediaKind === "photo"
          ? "Image post"
          : mediaKind === "text"
            ? "Text post"
            : "Post"),
    typeLabel:
      asString(input.typeLabel) ??
      asString(input.categoryLabel) ??
      asString(input.postType) ??
      "Creator post",
    title,
    body,
    bodyJson,
    mediaKind,
    mediaTitle: asString(input.mediaTitle) ?? asString(media?.title) ?? title,
    mediaMeta:
      asString(input.mediaMeta) ??
      asString(media?.label) ??
      asString(input.platform) ??
      "",
    mediaMetric:
      asString(input.mediaMetric) ??
      asString(input.metric) ??
      asString(input.performanceLabel) ??
      "",
    mediaUrl: visual.mediaUrl,
    previewImageUrl: visual.previewImageUrl,
    durationLabel: visual.durationLabel,
    mediaAspectRatio: visual.mediaAspectRatio,
    mediaImages: normalizeMediaUrls([
      ...asStringArray(input.mediaImages),
      ...asStringArray(input.mediaImageUrls),
      ...asStringArray(input.imageUrls),
      ...asStringArray(input.mediaImageKeys),
      ...asStringArray(media?.images),
      ...asStringArray(media?.imageUrls),
      ...asStringArray(media?.imageKeys),
    ]).slice(0, 8),
    documentPageCount:
      asNumber(input.documentPageCount) ??
      asNumber(input.pageCount) ??
      (isRecord(media) ? asNumber(media.pageCount) : undefined),
    tierLabel: asString(input.tierLabel),
    connectionLabel: asString(input.connectionLabel),
    verified: asBoolean(input.verified) ?? asBoolean(input.isVerified),
    metrics: normalizeMetrics(input),
    highlights: asStringArray(input.highlights).slice(0, 4),
    tags,
    repost: normalizeRepostContext(input),
    signalActionLabel: asString(input.signalActionLabel) ?? "Save proof",
    engagement: resolveEngagement(input),
    comments: asArray(input.commentsPreview ?? input.comments)
      .map((comment, commentIndex) => normalizeComment(comment, commentIndex))
      .filter((comment): comment is DiscoverComment => Boolean(comment)),
    commentDraft: "",
    modes: resolvePostModes(input, mediaKind),
    viewerState: resolveViewerState(input),
  };
}

function extractFeedItems(payload: unknown) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (!isRecord(payload)) {
    return [];
  }

  const envelope = payload as Envelope<
    unknown[] | { items?: unknown[]; posts?: unknown[] }
  >;

  if (Array.isArray(envelope.data)) {
    return envelope.data;
  }

  if (Array.isArray(envelope.items)) {
    return envelope.items;
  }

  if (Array.isArray(envelope.posts)) {
    return envelope.posts;
  }

  if (isRecord(envelope.data)) {
    const nested = envelope.data;

    if (Array.isArray(nested.items)) {
      return nested.items;
    }

    if (Array.isArray(nested.posts)) {
      return nested.posts;
    }
  }

  return [];
}

function extractFeedMeta(payload: unknown) {
  const empty = {
    message: "No discover posts have been published yet.",
    nextCursor: null as string | null,
    hasMore: false,
  };

  if (!isRecord(payload)) {
    return empty;
  }

  const directNextCursor =
    asString(payload.nextCursor) ??
    asString(payload.nextToken) ??
    (isRecord(payload.pageInfo)
      ? asString(payload.pageInfo.nextCursor)
      : undefined);
  const directHasMore =
    asBoolean(payload.hasMore) ??
    (isRecord(payload.pageInfo)
      ? asBoolean(payload.pageInfo.hasMore)
      : undefined);
  const directMessage = asString(payload.message);

  if (isRecord(payload.data)) {
    const nested = payload.data;

    return {
      message: directMessage ?? asString(nested.message) ?? empty.message,
      nextCursor:
        directNextCursor ??
        asString(nested.nextCursor) ??
        asString(nested.nextToken) ??
        (isRecord(nested.pageInfo)
          ? asString(nested.pageInfo.nextCursor)
          : undefined) ??
        null,
      hasMore:
        directHasMore ??
        asBoolean(nested.hasMore) ??
        (isRecord(nested.pageInfo)
          ? asBoolean(nested.pageInfo.hasMore)
          : undefined) ??
        Boolean(
          directNextCursor ??
          asString(nested.nextCursor) ??
          asString(nested.nextToken) ??
          (isRecord(nested.pageInfo)
            ? asString(nested.pageInfo.nextCursor)
            : undefined),
        ),
    };
  }

  return {
    message: directMessage ?? empty.message,
    nextCursor: directNextCursor ?? null,
    hasMore: directHasMore ?? Boolean(directNextCursor),
  };
}

function extractPostPayload(payload: unknown) {
  if (!isRecord(payload)) {
    return payload;
  }

  if (isRecord(payload.data)) {
    return payload.data;
  }

  return payload;
}

export function parseDiscoverFeedPayload(payload: unknown): DiscoverFeedPage {
  const items = extractFeedItems(payload);
  const posts = items
    .map((item, index) => normalizeServerPost(item, index))
    .filter((post): post is DiscoverPost => Boolean(post));
  const meta = extractFeedMeta(payload);

  return {
    posts,
    message: posts.length
      ? meta.message || "Live discovery feed connected."
      : meta.message,
    nextCursor: meta.nextCursor,
    hasMore: meta.hasMore,
  };
}

export async function fetchPublicDiscoverPost(
  postId: string,
): Promise<DiscoverPost> {
  const response = await fetch(
    `${getApiBaseUrl()}/discovery/public/posts/${encodeURIComponent(postId)}`,
    {
      method: "GET",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new ApiError({
      statusCode: response.status,
      message:
        response.status === 404
          ? "That Discover post could not be found."
          : "We could not load that Discover post right now.",
    });
  }

  const payload = await response.json().catch(() => null);
  const post = normalizeServerPost(extractPostPayload(payload), 0);

  if (!post) {
    throw new ApiError({
      statusCode: 422,
      message: "The Discover post response was not readable.",
    });
  }

  return post;
}

export async function fetchDiscoverFeed(
  token: string,
  cursor?: string,
  limit?: number,
): Promise<DiscoverFeedPage> {
  const params = new URLSearchParams();

  if (cursor) {
    params.set("cursor", cursor);
  }

  if (typeof limit === "number" && Number.isFinite(limit) && limit > 0) {
    params.set("limit", String(Math.trunc(limit)));
  }

  const query = params.toString();
  const response = await fetch(
    `${getApiBaseUrl()}/discovery/feed${query ? `?${query}` : ""}`,
    {
      method: "GET",
      cache: "no-store",
      headers: {
        ...(token && typeof window === "undefined"
          ? { Authorization: `Bearer ${token}` }
          : {}),
        "Content-Type": "application/json",
      },
    },
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new ApiError({
        statusCode: response.status,
        message: "Discover feed endpoint is not available on the server yet.",
      });
    }

    throw new ApiError({
      statusCode: response.status,
      message:
        response.status >= 500
          ? "We could not load Discover right now. Please try again."
          : `Discover feed request failed with status ${response.status}.`,
    });
  }

  const payload = await response.json().catch(() => null);
  return parseDiscoverFeedPayload(payload);
}
