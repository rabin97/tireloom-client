import type { SystemRole } from "@/features/auth/types";
import type { JSONContent } from "@tiptap/core";

export type DiscoverMode =
  | "ALL"
  | "VIDEO"
  | "OPPORTUNITIES"
  | "RESEARCH"
  | "MOMENTUM"
  | "SAVED";

type Tone = "cyan" | "amber" | "emerald" | "violet" | "rose";
type MediaKind =
  | "video"
  | "document"
  | "announcement"
  | "research"
  | "photo"
  | "text";

export type DiscoverPostMetric = {
  label: string;
  value: string;
};

export type DiscoverComment = {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatarUrl?: string;
  authorIsPremium?: boolean;
  authorRoleLabel: string;
  body: string;
  bodyJson?: JSONContent;
  timestampLabel: string;
  liked?: boolean;
  likeCount?: number;
};

export type DiscoverRepostContext = {
  kind: "SIMPLE" | "QUOTE" | string;
  original: {
    id: string;
    slug?: string;
    type: "post" | "campaign";
    title: string;
    actorName?: string;
    actorHandle?: string;
    actorIsPremium?: boolean;
    body?: string;
    bodyJson?: JSONContent;
    formatLabel?: string;
    mediaKind?: MediaKind;
    mediaTitle?: string;
    mediaMeta?: string;
    mediaMetric?: string;
    mediaUrl?: string;
    previewImageUrl?: string;
    durationLabel?: string;
    mediaAspectRatio?: string;
    documentPageCount?: number;
    mediaImages?: string[];
  } | null;
};

export type DiscoverPost = {
  id: string;
  slug?: string;
  actorId?: string;
  role: SystemRole;
  dataSource?: "server" | "local";
  actorName: string;
  actorHandle: string;
  actorAvatarUrl?: string;
  actorIsPremium?: boolean;
  actorCoverImageUrl?: string;
  actorTagline: string;
  actorRoleLabel: string;
  location: string;
  timestampLabel: string;
  tone: Tone;
  formatLabel: string;
  typeLabel: string;
  title?: string;
  body: string;
  bodyJson?: JSONContent;
  mediaKind: MediaKind;
  mediaTitle: string;
  mediaMeta: string;
  mediaMetric: string;
  mediaUrl?: string;
  previewImageUrl?: string;
  durationLabel?: string;
  mediaAspectRatio?: string;
  documentPageCount?: number;
  mediaImages?: string[];
  tierLabel?: string;
  connectionLabel?: string;
  verified?: boolean;
  metrics?: DiscoverPostMetric[];
  highlights: string[];
  tags: string[];
  repost?: DiscoverRepostContext;
  signalActionLabel: string;
  engagement: {
    likes: number;
    comments: number;
    reposts: number;
    shares: number;
    signals: number;
  };
  comments: DiscoverComment[];
  commentDraft: string;
  modes: DiscoverMode[];
  viewerState: {
    liked: boolean;
    reposted: boolean;
    following: boolean;
    signaled: boolean;
    saved: boolean;
    commentsOpen: boolean;
  };
};
