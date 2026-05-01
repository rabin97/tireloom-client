import { API_BASE_URL } from "@/features/auth/constants";

const SHARE_UTM = {
  utm_source: "share",
  utm_medium: "member_desktop_web",
  utm_campaign: "discover_post",
} as const;

export function buildDiscoverPostPath(postId: string) {
  return `/posts/${encodeURIComponent(postId)}`;
}

export function buildDiscoverPostShareUrl({
  postId,
  origin,
  referrer,
}: {
  postId: string;
  origin: string;
  referrer?: string | null;
}) {
  const url = new URL(buildDiscoverPostPath(postId), origin);

  for (const [key, value] of Object.entries(SHARE_UTM)) {
    url.searchParams.set(key, value);
  }

  if (referrer?.trim()) {
    url.searchParams.set("rcm", referrer.trim().replace(/^@/, ""));
  }

  return url.toString();
}

export async function copyTextToClipboard(text: string) {
  if (
    typeof navigator !== "undefined" &&
    typeof window !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function" &&
    window.isSecureContext
  ) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  textarea.style.top = "0";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
}

type SharePayload = {
  id?: string;
  shareCount?: number;
};

export async function recordDiscoverPostShare(
  postId: string,
  accessToken?: string | null,
) {
  if (!accessToken) {
    return null;
  }

  const response = await fetch(
    `${API_BASE_URL}/discovery/posts/${encodeURIComponent(postId)}/share`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    },
  );

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json().catch(() => null)) as
    | SharePayload
    | { data?: SharePayload }
    | null;
  const data =
    payload && typeof payload === "object" && "data" in payload
      ? (payload as { data?: SharePayload }).data
      : (payload as SharePayload | null);

  return typeof data?.shareCount === "number" ? data.shareCount : null;
}
