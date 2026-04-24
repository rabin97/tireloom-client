import { formatDistanceToNowStrict } from "date-fns";

import { API_BASE_URL } from "@/features/auth/constants";
import type { CurrentUser, SystemRole } from "@/features/auth/types";
import { formatEnumLabel } from "@/features/auth/utils";
import type {
  DiscoverComment,
  DiscoverMode,
  DiscoverPost,
} from "@/features/discover/data";
import { generateFallbackPublicCreatorProfile } from "@/features/profile/data";

export type DiscoverFeedSource = "server" | "fallback";

export type DiscoverFeedResult = {
  posts: DiscoverPost[];
  source: DiscoverFeedSource;
  message: string;
};

type Envelope<T> = {
  data?: T;
  items?: T extends Array<unknown> ? T : never;
  posts?: T extends Array<unknown> ? T : never;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function asNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function asArray(value: unknown) {
  return Array.isArray(value) ? value : [];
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
  if (value === "BRAND" || value === "AGENCY" || value === "CREATOR") {
    return value;
  }

  return "CREATOR";
}

function resolveTone(role: SystemRole): DiscoverPost["tone"] {
  if (role === "BRAND") {
    return "amber";
  }

  if (role === "AGENCY") {
    return "violet";
  }

  return "cyan";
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

  if (rawKind.includes("ugc") || rawKind.includes("video") || rawKind.includes("reel")) {
    return "video" as const;
  }

  if (rawKind.includes("image") || rawKind.includes("photo") || rawKind.includes("carousel")) {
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

  if (rawKind.includes("text") || rawKind.includes("note") || rawKind.includes("thread")) {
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

function resolveVisualSource(
  input: Record<string, unknown>,
  mediaKind: DiscoverPost["mediaKind"],
) {
  const media = isRecord(input.media) ? input.media : null;
  const mediaUrl =
    asString(input.mediaUrl) ??
    asString(input.videoUrl) ??
    asString(input.imageUrl) ??
    asString(input.assetUrl) ??
    asString(input.url) ??
    asString(media?.url) ??
    asString(media?.src);
  const previewImageUrl =
    asString(input.previewImageUrl) ??
    asString(input.posterUrl) ??
    asString(input.thumbnailUrl) ??
    asString(input.coverImageUrl) ??
    asString(media?.previewImageUrl) ??
    asString(media?.posterUrl) ??
    asString(media?.thumbnailUrl) ??
    (mediaKind === "photo" ? mediaUrl : undefined);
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

function resolveEngagement(input: Record<string, unknown>) {
  const engagement = isRecord(input.engagement) ? input.engagement : null;

  return {
    backs:
      asNumber(engagement?.backs) ??
      asNumber(engagement?.likes) ??
      asNumber(input.backCount) ??
      asNumber(input.likeCount) ??
      0,
    comments:
      asNumber(engagement?.comments) ?? asNumber(input.commentCount) ?? asNumber(input.comments) ?? 0,
    echoes:
      asNumber(engagement?.echoes) ?? asNumber(input.echoCount) ?? asNumber(input.repostCount) ?? 0,
    shares:
      asNumber(engagement?.shares) ?? asNumber(input.shareCount) ?? 0,
    signals:
      asNumber(engagement?.signals) ?? asNumber(input.saveCount) ?? asNumber(input.signalCount) ?? 0,
  };
}

function normalizeComment(input: unknown, index: number): DiscoverComment | null {
  if (!isRecord(input)) {
    return null;
  }

  const authorName = asString(input.authorName) ?? asString(input.name) ?? "Tierloom member";
  const body = asString(input.body) ?? asString(input.content) ?? asString(input.text);

  if (!body) {
    return null;
  }

  return {
    id: asString(input.id) ?? `server-comment-${index}`,
    authorName,
    authorRoleLabel:
      asString(input.authorRoleLabel) ?? resolveRoleLabel(resolveRole(input.authorRole ?? input.role)),
    body,
    timestampLabel: buildTimestampLabel(asString(input.createdAt) ?? asString(input.timestamp)),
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

function createPostId(prefix: string, index: number) {
  return `${prefix}-${index + 1}`;
}

function createComment(
  id: string,
  authorName: string,
  authorRoleLabel: string,
  body: string,
  timestampLabel: string,
): DiscoverComment {
  return {
    id,
    authorName,
    authorRoleLabel,
    body,
    timestampLabel,
  };
}

function buildFallbackCreatorPosts(user: CurrentUser): DiscoverPost[] {
  const niches =
    user.systemRole === "CREATOR"
      ? user.creatorProfile?.niches.map(formatEnumLabel)
      : user.systemRole === "BRAND"
        ? user.brandProfile?.targetNiches.map(formatEnumLabel)
        : user.agencyProfile?.specializations.map(formatEnumLabel);
  const leadNiche = niches?.[0] ?? "Lifestyle";
  const supportNiche = niches?.[1] ?? "Tech";
  const creators = [
    generateFallbackPublicCreatorProfile("rhea.ugc"),
    generateFallbackPublicCreatorProfile("arjun.explains"),
    generateFallbackPublicCreatorProfile("maya.frames"),
    generateFallbackPublicCreatorProfile("kabir.notes"),
  ];

  return [
    {
      id: "fallback-ugc-reel",
      dataSource: "fallback",
      role: "CREATOR",
      actorName: creators[0].displayName,
      actorHandle: `@${creators[0].username}`,
      actorTagline: creators[0].tagline,
      actorRoleLabel: `${creators[0].primaryPlatform}-first creator`,
      location: creators[0].location,
      timestampLabel: "18m ago",
      tone: "cyan",
      formatLabel: "UGC reel",
      typeLabel: "Creator proof",
      title: `Three ${leadNiche.toLowerCase()} hooks from one UGC brief that pushed hold rate above 42%`,
      body:
        "Sharing the strongest opening, the softer voiceover version, and the frame-by-frame pacing note that kept the product mention feeling native. This is the kind of UGC breakdown I want brands to see before they brief me.",
      mediaKind: "video",
      mediaTitle: "UGC hook breakdown",
      mediaMeta: "Instagram Reels",
      mediaUrl: "https://pin.it/4xCBEtFGb",
      mediaMetric: "42% average hold rate in the first three seconds",
      previewImageUrl: "/discover/ugc-reel.svg",
      durationLabel: "0:28",
      mediaAspectRatio: "9/16",
      metrics: [
        { label: "Retention", value: "42%" },
        { label: "Saves", value: "1.9x" },
        { label: "CTR", value: "3.4%" },
      ],
      highlights: [
        "Hook lands before second two",
        "Product demo enters without breaking the story",
        "CTA stays inside the creator voice",
      ],
      tags: [leadNiche, "UGC", "Retention testing", "Paid collab"],
      signalActionLabel: "Save creator",
      engagement: {
        backs: 182,
        comments: 24,
        echoes: 11,
        shares: 17,
        signals: 39,
      },
      comments: [
        createComment(
          "fallback-ugc-reel-comment-1",
          "Northlane Labs",
          "Brand team",
          "This is the exact level of transparency that makes a creator easier to shortlist quickly.",
          "12m ago",
        ),
        createComment(
          "fallback-ugc-reel-comment-2",
          "Signal Deck Studio",
          "Agency team",
          "The pacing note is strong. This would fit nicely inside a performance-first pod.",
          "8m ago",
        ),
      ],
      commentDraft: "",
      modes: ["ALL", "VIDEO", "MOMENTUM"],
      viewerState: {
        backed: false,
        echoed: false,
        signaled: false,
        saved: false,
        commentsOpen: false,
      },
    },
    {
      id: "fallback-demo-video",
      dataSource: "fallback",
      role: "CREATOR",
      actorName: creators[1].displayName,
      actorHandle: `@${creators[1].username}`,
      actorTagline: creators[1].tagline,
      actorRoleLabel: `${creators[1].primaryPlatform}-first creator`,
      location: creators[1].location,
      timestampLabel: "47m ago",
      tone: "emerald",
      formatLabel: "Product video",
      typeLabel: "Explainer cut",
      title: `Turned a ${supportNiche.toLowerCase()} feature walkthrough into a 66-second creator-led demo`,
      body:
        "Instead of filming like a product ad, I structured this as a before-and-after story. The final cut kept comments focused on use case clarity, which mattered more than raw plays for the client review.",
      mediaKind: "video",
      mediaTitle: "Creator-led demo",
      mediaMeta: "YouTube Shorts x landing page cutdown",
      mediaUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
      mediaMetric: "Comment quality improved more than total reach",
      previewImageUrl: "/discover/product-demo.svg",
      durationLabel: "1:06",
      mediaAspectRatio: "16/9",
      metrics: [
        { label: "Qualified comments", value: "+31%" },
        { label: "Watch time", value: "36s avg" },
        { label: "Revision rounds", value: "2" },
      ],
      highlights: [
        "The problem statement arrives before the screen capture",
        "Every feature shown answers a user hesitation",
        "One version now doubles as paid and organic creative",
      ],
      tags: [supportNiche, "Explainer", "Creator demo", "Brand video"],
      signalActionLabel: "Book similar work",
      engagement: {
        backs: 149,
        comments: 19,
        echoes: 10,
        shares: 13,
        signals: 33,
      },
      comments: [
        createComment(
          "fallback-demo-video-comment-1",
          "Canvas Works",
          "Brand team",
          "Love that this is framed around audience friction instead of feature dumping.",
          "39m ago",
        ),
      ],
      commentDraft: "",
      modes: ["ALL", "VIDEO", "MOMENTUM"],
      viewerState: {
        backed: false,
        echoed: false,
        signaled: false,
        saved: false,
        commentsOpen: false,
      },
    },
    {
      id: "fallback-design-board",
      dataSource: "fallback",
      role: "CREATOR",
      actorName: creators[2].displayName,
      actorHandle: `@${creators[2].username}`,
      actorTagline: "Graphic designer building campaign systems that still feel authored",
      actorRoleLabel: "Graphic designer",
      location: creators[2].location,
      timestampLabel: "1h ago",
      tone: "rose",
      formatLabel: "Design carousel",
      typeLabel: "Visual proof",
      title: "Posted the moodboards, type system, and final campaign frames instead of only the hero shot",
      body:
        "Design discovery works better when the process is visible. I wanted brands to see the original references, the typography decisions, and the export-ready frames in one card rather than hiding the thinking behind the final asset.",
      mediaKind: "photo",
      mediaTitle: "Campaign design board",
      mediaMeta: "4 frames • 2 palette routes • final social export",
      mediaMetric: "A stronger process story than a single polished static",
      previewImageUrl: "/discover/design-board.svg",
      mediaAspectRatio: "4/5",
      metrics: [
        { label: "Boards", value: "4" },
        { label: "Palette routes", value: "2" },
        { label: "Delivery", value: "24h" },
      ],
      highlights: [
        "Moodboard to final frame lives in one view",
        "Typography system stays readable on mobile",
        "Static design feels campaign-ready, not portfolio-only",
      ],
      tags: ["Graphic design", "Carousel", "Campaign visuals", leadNiche],
      signalActionLabel: "Save reference",
      engagement: {
        backs: 128,
        comments: 16,
        echoes: 9,
        shares: 12,
        signals: 29,
      },
      comments: [
        createComment(
          "fallback-design-board-comment-1",
          "Relay Room",
          "Agency team",
          "This process-first layout makes the designer feel much more bookable than a single mockup.",
          "54m ago",
        ),
      ],
      commentDraft: "",
      modes: ["ALL", "MOMENTUM"],
      viewerState: {
        backed: false,
        echoed: false,
        signaled: false,
        saved: false,
        commentsOpen: false,
      },
    },
    {
      id: "fallback-text-note",
      dataSource: "fallback",
      role: "CREATOR",
      actorName: creators[3].displayName,
      actorHandle: `@${creators[3].username}`,
      actorTagline: creators[3].tagline,
      actorRoleLabel: `${creators[3].primaryPlatform}-first creator`,
      location: creators[3].location,
      timestampLabel: "2h ago",
      tone: "violet",
      formatLabel: "Text insight",
      typeLabel: "POV post",
      title: "Creators who post one sharp opinion plus one proof point are still getting the best inbound",
      body:
        "I reviewed recent creator discovery posts and the strongest ones did not feel over-produced. They made one arguable point, showed a screenshot or result, and let the comments carry the nuance. Text is still a serious format when the point of view is clear.",
      mediaKind: "text",
      mediaTitle: "Short note from this week",
      mediaMeta: "Audience insight",
      mediaMetric: "Opinion + proof continues to outperform generic tips",
      metrics: [
        { label: "Posts reviewed", value: "38" },
        { label: "Best format", value: "POV + proof" },
        { label: "Signal", value: "Save-worthy" },
      ],
      highlights: [
        "One arguable claim beats broad advice",
        "Screenshots matter more than polished branding",
        "Comments turn the post into a proof layer",
      ],
      tags: ["Text post", "Creator strategy", "Audience insight", supportNiche],
      signalActionLabel: "Back the angle",
      engagement: {
        backs: 216,
        comments: 31,
        echoes: 24,
        shares: 20,
        signals: 41,
      },
      comments: [
        createComment(
          "fallback-text-note-comment-1",
          "Luma Skin Co.",
          "Brand team",
          "Agreed. We respond fastest when a creator sounds like a real operator, not a content template.",
          "94m ago",
        ),
      ],
      commentDraft: "",
      modes: ["ALL", "RESEARCH"],
      viewerState: {
        backed: false,
        echoed: false,
        signaled: false,
        saved: false,
        commentsOpen: false,
      },
    },
  ];
}

function normalizeServerPost(input: unknown, index: number): DiscoverPost | null {
  if (!isRecord(input)) {
    return null;
  }

  if (asString(input.actorName) && asString(input.title)) {
    return {
      ...input,
      id: asString(input.id) ?? createPostId("server-post", index),
      dataSource: "server",
      role: resolveRole(input.role),
      actorName: asString(input.actorName) ?? "Tierloom creator",
      actorHandle: asString(input.actorHandle) ?? "@tierloom",
      actorTagline: asString(input.actorTagline) ?? "Publishing creator proof in public",
      actorRoleLabel: asString(input.actorRoleLabel) ?? resolveRoleLabel(resolveRole(input.role)),
      location: asString(input.location) ?? "Creator workspace",
      timestampLabel: asString(input.timestampLabel) ?? "Just now",
      tone: (asString(input.tone) as DiscoverPost["tone"] | undefined) ?? resolveTone(resolveRole(input.role)),
      formatLabel: asString(input.formatLabel) ?? "Post",
      typeLabel: asString(input.typeLabel) ?? "Creator post",
      title: asString(input.title) ?? "Untitled post",
      body: asString(input.body) ?? "",
      mediaKind: resolveMediaKind(input),
      mediaTitle: asString(input.mediaTitle) ?? asString(input.title) ?? "Post preview",
      mediaMeta: asString(input.mediaMeta) ?? "",
      mediaMetric: asString(input.mediaMetric) ?? "",
      mediaUrl: asString(input.mediaUrl),
      previewImageUrl: asString(input.previewImageUrl),
      durationLabel: asString(input.durationLabel),
      mediaAspectRatio: asString(input.mediaAspectRatio),
      documentPageCount: asNumber(input.documentPageCount) ?? asNumber(input.pageCount),
      metrics: normalizeMetrics(input),
      highlights: asArray(input.highlights).map((item) => asString(item)).filter((item): item is string => Boolean(item)),
      tags: asArray(input.tags).map((item) => asString(item)).filter((item): item is string => Boolean(item)),
      signalActionLabel: asString(input.signalActionLabel) ?? "Save proof",
      engagement: resolveEngagement(input),
      comments: asArray(input.comments)
        .map((comment, commentIndex) => normalizeComment(comment, commentIndex))
        .filter((comment): comment is DiscoverComment => Boolean(comment)),
      commentDraft: "",
      modes: resolveModes(resolveMediaKind(input)),
      viewerState: {
        backed: false,
        echoed: false,
        signaled: false,
        saved: false,
        commentsOpen: false,
      },
    };
  }

  const role = resolveRole(input.role ?? input.authorRole ?? input.systemRole);
  const mediaKind = resolveMediaKind(input);
  const media = isRecord(input.media) ? input.media : null;
  const author = isRecord(input.author) ? input.author : null;
  const visual = resolveVisualSource(input, mediaKind);
  const body =
    asString(input.body) ??
    asString(input.content) ??
    asString(input.caption) ??
    asString(input.description) ??
    asString(input.text) ??
    "";
  const title =
    asString(input.title) ??
    asString(input.headline) ??
    (body ? `${body.slice(0, 96)}${body.length > 96 ? "..." : ""}` : "Creator post");
  const location =
    asString(input.location) ??
    [asString(input.city), asString(input.country)].filter(Boolean).join(", ") ??
    "Creator workspace";
  const tags = [
    ...asArray(input.tags).map((item) => asString(item)).filter((item): item is string => Boolean(item)),
    ...asArray(input.niches).map((item) => asString(item)).filter((item): item is string => Boolean(item)),
  ].slice(0, 5);

  return {
    id: asString(input.id) ?? createPostId("server-post", index),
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
    timestampLabel: buildTimestampLabel(asString(input.createdAt) ?? asString(input.publishedAt)),
    tone: resolveTone(role),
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
    mediaKind,
    mediaTitle:
      asString(input.mediaTitle) ??
      asString(media?.title) ??
      title,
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
    documentPageCount:
      asNumber(input.documentPageCount) ??
      asNumber(input.pageCount) ??
      (isRecord(media) ? asNumber(media.pageCount) : undefined),
    metrics: normalizeMetrics(input),
    highlights: asArray(input.highlights)
      .map((item) => asString(item))
      .filter((item): item is string => Boolean(item))
      .slice(0, 4),
    tags,
    signalActionLabel: asString(input.signalActionLabel) ?? "Save proof",
    engagement: resolveEngagement(input),
    comments: asArray(input.commentsPreview ?? input.comments)
      .map((comment, commentIndex) => normalizeComment(comment, commentIndex))
      .filter((comment): comment is DiscoverComment => Boolean(comment)),
    commentDraft: "",
    modes: resolveModes(mediaKind),
    viewerState: {
      backed: false,
      echoed: false,
      signaled: false,
      saved: false,
      commentsOpen: false,
    },
  };
}

function extractFeedItems(payload: unknown) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (!isRecord(payload)) {
    return [];
  }

  const envelope = payload as Envelope<unknown[] | { items?: unknown[]; posts?: unknown[] }>;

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

export async function fetchDiscoverFeed(
  token: string,
  user: CurrentUser,
): Promise<DiscoverFeedResult> {
  const fallbackPosts = buildFallbackCreatorPosts(user);

  try {
    const response = await fetch(`${API_BASE_URL}/discovery/posts`, {
      method: "GET",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      return {
        posts: fallbackPosts,
        source: "fallback",
        message:
          response.status === 404
            ? "Discovery is connected, but the server has not published feed posts yet."
            : "Discovery is using starter creator posts until the live feed responds cleanly.",
      };
    }

    const payload = await response.json().catch(() => null);
    const items = extractFeedItems(payload);
    const posts = items
      .map((item, index) => normalizeServerPost(item, index))
      .filter((post): post is DiscoverPost => Boolean(post));

    if (!posts.length) {
      return {
        posts: fallbackPosts,
        source: "fallback",
        message: "The server is reachable, but there are no discovery posts yet. Starter creator posts are shown for now.",
      };
    }

    return {
      posts,
      source: "server",
      message: "Live discovery feed connected to the server.",
    };
  } catch {
    return {
      posts: fallbackPosts,
      source: "fallback",
      message: "Discovery is showing starter creator posts while the live feed is unavailable.",
    };
  }
}
