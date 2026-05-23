const SHARE_UTM = {
  utm_source: "share",
  utm_medium: "member_desktop_web",
  utm_campaign: "discover_post",
} as const;

export function buildDiscoverPostPath(postId: string) {
  return `/posts/${encodeURIComponent(postId)}`;
}

export function getDiscoverPostRouteKey(post: { id: string; slug?: string | null }) {
  return post.slug?.trim() || post.id;
}

export function buildDiscoverPostShareUrl({
  postId,
  postSlug,
  origin,
  referrer,
}: {
  postId: string;
  postSlug?: string | null;
  origin: string;
  referrer?: string | null;
}) {
  const url = new URL(buildDiscoverPostPath(postSlug?.trim() || postId), origin);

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
