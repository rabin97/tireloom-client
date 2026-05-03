"use client";

import { useCallback, useEffect, useRef } from "react";

import type {
  DiscoverPostImpressionEvent,
  DiscoverPostImpressionSource,
} from "@/redux/features/discover/postsApi";

const IMPRESSION_RATIO_THRESHOLD = 0.5;
const MIN_VISIBLE_MS = 1000;
const FLUSH_INTERVAL_MS = 10000;
const MAX_BATCH_SIZE = 25;
const MAX_REQUEUE_SIZE = 100;

function createImpressionEventId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

type ImpressionTarget = {
  postId: string;
  actorId?: string;
  dataSource?: "server" | "local";
};

type TrackedPost = ImpressionTarget & {
  node: HTMLElement;
  visibleSince: number | null;
};

type UsePostImpressionTrackerOptions = {
  enabled: boolean;
  currentUserId: string | null;
  source: DiscoverPostImpressionSource;
  onFlush: (events: DiscoverPostImpressionEvent[]) => Promise<void> | void;
};

export function usePostImpressionTracker({
  enabled,
  currentUserId,
  source,
  onFlush,
}: UsePostImpressionTrackerOptions) {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const trackedRef = useRef(new Map<string, TrackedPost>());
  const nodeToPostIdRef = useRef(new Map<Element, string>());
  const pendingEventsRef = useRef<DiscoverPostImpressionEvent[]>([]);
  const flushInFlightRef = useRef(false);
  const enabledRef = useRef(enabled);
  const sourceRef = useRef(source);
  const onFlushRef = useRef(onFlush);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    sourceRef.current = source;
  }, [source]);

  useEffect(() => {
    onFlushRef.current = onFlush;
  }, [onFlush]);

  const flushPendingEvents = useCallback(async () => {
    if (flushInFlightRef.current || pendingEventsRef.current.length === 0) {
      return;
    }

    flushInFlightRef.current = true;
    const nextBatch = pendingEventsRef.current.splice(0, MAX_BATCH_SIZE);

    try {
      await onFlushRef.current(nextBatch);
    } catch {
      pendingEventsRef.current = [
        ...nextBatch,
        ...pendingEventsRef.current,
      ].slice(0, MAX_REQUEUE_SIZE);
    } finally {
      flushInFlightRef.current = false;
    }
  }, []);

  const enqueueImpression = useCallback(
    (postId: string, visibleMs: number, seenAtMs: number) => {
      pendingEventsRef.current.push({
        eventId: createImpressionEventId(),
        postId,
        source: sourceRef.current,
        visibleMs: Math.round(visibleMs),
        seenAt: new Date(seenAtMs).toISOString(),
      });

      if (pendingEventsRef.current.length >= MAX_BATCH_SIZE) {
        void flushPendingEvents();
      }
    },
    [flushPendingEvents],
  );

  const finalizeVisibleSession = useCallback(
    (tracked: TrackedPost, now = performance.now()) => {
      if (tracked.visibleSince == null) {
        return;
      }

      const visibleMs = now - tracked.visibleSince;
      tracked.visibleSince = null;

      if (visibleMs >= MIN_VISIBLE_MS) {
        enqueueImpression(tracked.postId, visibleMs, Date.now());
      }
    },
    [enqueueImpression],
  );

  const finalizeAllVisibleSessions = useCallback(() => {
    const now = performance.now();

    trackedRef.current.forEach((tracked) => {
      finalizeVisibleSession(tracked, now);
    });
  }, [finalizeVisibleSession]);

  const registerPostNode = useCallback(
    (target: ImpressionTarget, node: HTMLElement | null) => {
      const existing = trackedRef.current.get(target.postId);

      if (existing?.node && existing.node !== node) {
        finalizeVisibleSession(existing);
        observerRef.current?.unobserve(existing.node);
        nodeToPostIdRef.current.delete(existing.node);
        trackedRef.current.delete(target.postId);
      }

      if (!node) {
        if (existing) {
          finalizeVisibleSession(existing);
          observerRef.current?.unobserve(existing.node);
          nodeToPostIdRef.current.delete(existing.node);
          trackedRef.current.delete(target.postId);
        }

        return;
      }

      if (
        !enabledRef.current ||
        target.dataSource !== "server" ||
        (target.actorId && target.actorId === currentUserId)
      ) {
        return;
      }

      const tracked: TrackedPost = {
        ...target,
        node,
        visibleSince: existing?.visibleSince ?? null,
      };

      trackedRef.current.set(target.postId, tracked);
      nodeToPostIdRef.current.set(node, target.postId);
      observerRef.current?.observe(node);
    },
    [currentUserId, finalizeVisibleSession],
  );

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === "undefined") {
      return;
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const now = performance.now();

        entries.forEach((entry) => {
          const postId = nodeToPostIdRef.current.get(entry.target);
          const tracked = postId ? trackedRef.current.get(postId) : undefined;

          if (!tracked) {
            return;
          }

          const isVisible =
            entry.isIntersecting &&
            entry.intersectionRatio >= IMPRESSION_RATIO_THRESHOLD;

          if (isVisible) {
            tracked.visibleSince ??= now;
            return;
          }

          finalizeVisibleSession(tracked, now);
        });
      },
      { threshold: [0, IMPRESSION_RATIO_THRESHOLD, 1] },
    );

    trackedRef.current.forEach((tracked) => {
      observerRef.current?.observe(tracked.node);
    });

    return () => {
      finalizeAllVisibleSessions();
      observerRef.current?.disconnect();
      observerRef.current = null;
    };
  }, [enabled, finalizeAllVisibleSessions, finalizeVisibleSession]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const interval = window.setInterval(() => {
      void flushPendingEvents();
    }, FLUSH_INTERVAL_MS);

    return () => {
      window.clearInterval(interval);
    };
  }, [enabled, flushPendingEvents]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handlePageHidden = () => {
      finalizeAllVisibleSessions();
      void flushPendingEvents();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        handlePageHidden();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHidden);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHidden);
    };
  }, [enabled, finalizeAllVisibleSessions, flushPendingEvents]);

  useEffect(() => {
    return () => {
      finalizeAllVisibleSessions();
      void flushPendingEvents();
    };
  }, [finalizeAllVisibleSessions, flushPendingEvents]);

  return registerPostNode;
}
