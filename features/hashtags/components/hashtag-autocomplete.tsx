"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type TextareaHTMLAttributes,
} from "react";
import { Hash, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getHashtagQueryAtCursor,
  replaceHashtagQueryAtCursor,
} from "@/features/hashtags/utils";
import {
  useGetHashtagSuggestionsQuery,
  useGetTrendingHashtagsQuery,
} from "@/redux/features/hashtags/hashtagsApi";
import type { HashtagSuggestion, TrendingHashtag } from "@/features/hashtags/types";

type AutocompleteItem = HashtagSuggestion | TrendingHashtag;

function formatCount(n?: number): string | null {
  if (typeof n !== "number") return null;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return `${n}`;
}

type DropdownProps = {
  items: AutocompleteItem[];
  query: string;
  activeIndex: number;
  onSelect: (tag: string) => void;
};

function AutocompleteDropdown({
  items,
  query,
  activeIndex,
  onSelect,
}: DropdownProps) {
  const listRef = useRef<HTMLUListElement>(null);

  // Scroll active item into view
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const active = list.children[activeIndex] as HTMLElement | undefined;
    active?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  if (!items.length) return null;

  return (
    <div
      role="listbox"
      aria-label="Hashtag suggestions"
      className="absolute z-50 mt-1.5 w-64 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xl dark:border-white/10 dark:bg-[#0f1a2e]"
      style={{ top: "100%" }}
    >
      <div className="border-b border-slate-100 px-3 py-2 dark:border-white/[0.06]">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500">
          {query ? `Hashtags matching "#${query}"` : "Trending hashtags"}
        </p>
      </div>
      <ul ref={listRef} className="max-h-52 overflow-y-auto py-1 scrollbar-hide">
        {items.map((item, index) => {
          const isActive = index === activeIndex;
          const velocity = "velocityLabel" in item ? item.velocityLabel : undefined;
          const count = formatCount(item.postCount);
          return (
            <li
              key={item.tag}
              role="option"
              aria-selected={isActive}
              id={`hashtag-option-${index}`}
            >
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSelect(item.tag);
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors",
                  isActive
                    ? "bg-cyan-50 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300"
                    : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/[0.04]",
                )}
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full",
                    isActive
                      ? "bg-cyan-100 dark:bg-cyan-400/20"
                      : "bg-slate-100 dark:bg-white/[0.08]",
                  )}
                >
                  {velocity ? (
                    <TrendingUp className="size-3 text-violet-500 dark:text-violet-400" />
                  ) : (
                    <Hash className="size-3 text-slate-500 dark:text-slate-400" />
                  )}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    #{item.tag}
                  </span>
                  <span className="block text-[0.68rem] text-slate-400 dark:text-slate-500">
                    {count ? `${count} posts` : "Hashtag"}
                    {velocity ? ` · ${velocity}` : ""}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ─────────────────────────────────────────────
// Debounce hook
// ─────────────────────────────────────────────
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

// ─────────────────────────────────────────────
// HashtagTextarea — drop-in textarea with autocomplete
// ─────────────────────────────────────────────
type HashtagTextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "onChange"
> & {
  value: string;
  onChange: (value: string) => void;
  containerClassName?: string;
};

export function HashtagTextarea({
  value,
  onChange,
  containerClassName,
  className,
  onKeyDown,
  ...rest
}: HashtagTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [cursorPos, setCursorPos] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const rawQuery = getHashtagQueryAtCursor(value, cursorPos);
  const debouncedQuery = useDebounce(rawQuery ?? "", 300);
  const open = rawQuery !== null;

  const { data: suggestions = [] } = useGetHashtagSuggestionsQuery(
    { q: debouncedQuery, limit: 8 },
    { skip: !open || debouncedQuery.length === 0 },
  );

  const { data: trending = [] } = useGetTrendingHashtagsQuery(
    { limit: 6 },
    { skip: !open || debouncedQuery.length > 0 },
  );

  const items: AutocompleteItem[] =
    debouncedQuery.length > 0 ? suggestions : trending;

  const handleSelect = useCallback(
    (tag: string) => {
      const { text: newText, newCursorPos } = replaceHashtagQueryAtCursor(
        value,
        cursorPos,
        tag,
      );
      onChange(newText);
      setTimeout(() => {
        const el = textareaRef.current;
        if (el) {
          el.setSelectionRange(newCursorPos, newCursorPos);
          el.focus();
          setCursorPos(newCursorPos);
        }
      }, 0);
      setActiveIndex(0);
    },
    [value, cursorPos, onChange],
  );

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
    setCursorPos(e.target.selectionStart ?? 0);
    setActiveIndex(0);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (open && items.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, items.length - 1));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        const item = items[activeIndex];
        if (item) {
          e.preventDefault();
          handleSelect(item.tag);
          return;
        }
      }
      if (e.key === "Escape") {
        setCursorPos(0);
        return;
      }
    }
    onKeyDown?.(e);
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative", containerClassName)}
      aria-haspopup="listbox"
    >
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onSelect={(e) =>
          setCursorPos((e.target as HTMLTextAreaElement).selectionStart ?? 0)
        }
        onClick={(e) =>
          setCursorPos((e.target as HTMLTextAreaElement).selectionStart ?? 0)
        }
        aria-autocomplete="list"
        aria-controls={open ? "hashtag-autocomplete-listbox" : undefined}
        aria-activedescendant={
          open && items[activeIndex]
            ? `hashtag-option-${activeIndex}`
            : undefined
        }
        className={className}
        {...rest}
      />

      {open && (
        <AutocompleteDropdown
          items={items}
          query={debouncedQuery}
          activeIndex={activeIndex}
          onSelect={handleSelect}
        />
      )}
    </div>
  );
}
