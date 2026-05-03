export function normalizeProfileHandle(value: unknown) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().replace(/^@+/, "").toLowerCase();
}

export function buildPublicProfileHref(value: unknown) {
  const username = normalizeProfileHandle(value);
  return username ? `/p/${encodeURIComponent(username)}` : "/discover";
}

export function buildInboxRecipientHref(value: unknown) {
  const username = normalizeProfileHandle(value);
  return username ? `/inbox?to=${encodeURIComponent(username)}` : "/inbox";
}
