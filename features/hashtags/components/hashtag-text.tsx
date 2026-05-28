"use client";

import Link from "next/link";
import { memo, useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  buildHashtagHref,
  segmentTextByHashtags,
} from "@/features/hashtags/utils";
import { useTrackHashtagEventMutation } from "@/redux/features/hashtags/hashtagsApi";
import type { HashtagAnalyticsEvent } from "@/features/hashtags/types";

type HashtagTextProps = {
  text: string;
  className?: string;
  hashtagClassName?: string;
  source?: HashtagAnalyticsEvent["source"];
  /** When true wraps each line with a <p>. Useful for post bodies. */
  multiline?: boolean;
};

function HashtagLink({
  tag,
  raw,
  className,
  source,
}: {
  tag: string;
  raw: string;
  className?: string;
  source: HashtagAnalyticsEvent["source"];
}) {
  const [trackEvent] = useTrackHashtagEventMutation();

  return (
    <Link
      href={buildHashtagHref(tag)}
      onClick={() =>
        trackEvent({ tag, action: "click", source }).catch(() => {})
      }
      className={cn(
        "font-semibold text-cyan-700 transition-colors hover:text-cyan-600 hover:underline dark:text-cyan-400 dark:hover:text-cyan-300",
        className,
      )}
      aria-label={`Browse posts tagged ${raw}`}
    >
      {raw}
    </Link>
  );
}

const HashtagTextInner = memo(function HashtagTextInner({
  text,
  className,
  hashtagClassName,
  source = "post",
  multiline = false,
}: HashtagTextProps) {
  const segments = useMemo(() => segmentTextByHashtags(text), [text]);

  const inline = segments.map((seg, i) =>
    seg.type === "hashtag" ? (
      <HashtagLink
        key={i}
        tag={seg.tag}
        raw={seg.raw}
        className={hashtagClassName}
        source={source}
      />
    ) : (
      <span key={i}>{seg.content}</span>
    ),
  );

  if (!multiline) {
    return <span className={className}>{inline}</span>;
  }

  // Split on newlines and render each line in a <p>, preserving hashtag links
  const lines = text.split("\n");
  let offset = 0;
  const lineNodes = lines.map((line, lineIdx) => {
    const lineEnd = offset + line.length;
    const lineSegs = segmentTextByHashtags(line);
    offset = lineEnd + 1;
    return (
      <p
        key={lineIdx}
        className={lineIdx === 0 ? className : undefined}
      >
        {lineSegs.map((seg, i) =>
          seg.type === "hashtag" ? (
            <HashtagLink
              key={i}
              tag={seg.tag}
              raw={seg.raw}
              className={hashtagClassName}
              source={source}
            />
          ) : (
            <span key={i}>{seg.content}</span>
          ),
        )}
      </p>
    );
  });

  return <>{lineNodes}</>;
});

HashtagTextInner.displayName = "HashtagText";

export const HashtagText = HashtagTextInner;
