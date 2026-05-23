export function normalizeProfileHandle(value: unknown) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().replace(/^@+/, "").toLowerCase();
}

export function buildPublicProfileHref(value: unknown) {
  const username = normalizeProfileHandle(value);
  return username ? `/profile-new/${encodeURIComponent(username)}` : "/discover";
}

/** @deprecated Use buildPublicProfileHref — kept for gradual migration */
// export function buildLegacyProfileHref(value: unknown) {
//   const username = normalizeProfileHandle(value);
//   return username ? `/profile-new/${encodeURIComponent(username)}` : "/discover";
// }

export function buildInboxRecipientHref(value: unknown, recipientId?: unknown) {
  const username = normalizeProfileHandle(value);

  if (!username) {
    return "/inbox";
  }

  const params = new URLSearchParams({ to: username });

  if (typeof recipientId === "string" && recipientId.trim()) {
    params.set("recipientId", recipientId.trim());
  }

  return `/inbox?${params.toString()}`;
}
