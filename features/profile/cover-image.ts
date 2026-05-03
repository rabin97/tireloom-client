export const DEFAULT_PROFILE_COVER_IMAGE_URL =
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop";

export function resolveProfileCoverImageUrl(value?: string | null) {
  return value?.trim() || DEFAULT_PROFILE_COVER_IMAGE_URL;
}
