import type { CreatorWorkSampleValues } from "@/features/profile/schemas";

const SHOWCASE_STORAGE_PREFIX = "tierloom.creator.showcase";

export type CreatorWorkSample = CreatorWorkSampleValues & {
  id: string;
  createdAt: string;
};

export type CreatorShowcaseDraft = {
  signatureOffer: string;
  dreamCollabs: string[];
  workSamples: CreatorWorkSample[];
};

function getStorageKey(userId: string) {
  return `${SHOWCASE_STORAGE_PREFIX}.${userId}`;
}

export function getCreatorShowcaseDraft(userId: string): CreatorShowcaseDraft {
  if (typeof window === "undefined") {
    return {
      signatureOffer: "",
      dreamCollabs: [],
      workSamples: [],
    };
  }

  const raw = window.localStorage.getItem(getStorageKey(userId));

  if (!raw) {
    return {
      signatureOffer: "",
      dreamCollabs: [],
      workSamples: [],
    };
  }

  try {
    return JSON.parse(raw) as CreatorShowcaseDraft;
  } catch {
    window.localStorage.removeItem(getStorageKey(userId));

    return {
      signatureOffer: "",
      dreamCollabs: [],
      workSamples: [],
    };
  }
}

export function setCreatorShowcaseDraft(
  userId: string,
  draft: CreatorShowcaseDraft,
) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(getStorageKey(userId), JSON.stringify(draft));
}
