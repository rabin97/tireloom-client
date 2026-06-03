"use client";

import {
    Extension,
    generateJSON,
    type Extensions,
    type JSONContent,
} from "@tiptap/core";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";
import { EditorContent, useEditor, Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import {
    Bold,
    Italic,
    Underline as UnderlineIcon,
    Strikethrough,
    Code,
    Heading1,
    Heading2,
    Heading3,
    List,
    ListOrdered,
    Undo,
    Redo,
    Hash,
    Loader2,
    TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { renderToReactElement } from "@tiptap/static-renderer/pm/react";
import { marked } from "marked";
import Link from "next/link";
import {
    cloneElement,
    Fragment,
    isValidElement,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
    type Ref,
} from "react";

import { sanitizeRichTextHtml } from "@/lib/sanitize-html";
import {
    buildHashtagHref,
    segmentTextByHashtags,
} from "@/features/hashtags/utils";

const MARKDOWN_PATTERN =
    /^#{1,6}\s|\*\*[^*]+\*\*|\*[^*]+\*|^[*-]\s|^>\s|^\d+\.\s|```|`[^`]+`/m;

const HASHTAG_QUERY_PATTERN = /#([\p{L}\p{N}_]*)$/u;
const INVALID_HASHTAG_PREFIX = /[\w./@]/;

function looksLikeMarkdown(text: string): boolean {
    return MARKDOWN_PATTERN.test(text);
}

export type RichTextHashtagSuggestion = {
    tag: string;
    postCount?: number;
    velocityLabel?: string;
};

type HashtagAutocompleteState = {
    query: string;
    from: number;
    to: number;
    top: number;
    left: number;
};

function formatHashtagCount(n?: number): string | null {
    if (typeof n !== "number") return null;
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
    return `${n}`;
}

function getHashtagQueryFromEditor(editor: Editor) {
    const { state } = editor;
    const { selection } = state;

    if (!selection.empty) return null;

    const textBefore = selection.$from.parent.textBetween(
        0,
        selection.$from.parentOffset,
        "\n",
        "\0",
    );
    const match = textBefore.match(HASHTAG_QUERY_PATTERN);
    if (!match) return null;

    const hashOffset = selection.$from.parentOffset - match[0].length;
    const charBefore = hashOffset > 0 ? textBefore[hashOffset - 1] : "";
    if (INVALID_HASHTAG_PREFIX.test(charBefore)) return null;

    return {
        query: match[1].toLowerCase(),
        from: selection.from - match[0].length,
        to: selection.from,
    };
}

function HashtagSuggestionDropdown({
    state,
    items,
    isLoading,
    activeIndex,
    onSelect,
}: {
    state: HashtagAutocompleteState;
    items: RichTextHashtagSuggestion[];
    isLoading?: boolean;
    activeIndex: number;
    onSelect: (tag: string) => void;
}) {
    if (!isLoading && items.length === 0) return null;

    return (
        <div
            role="listbox"
            aria-label="Hashtag suggestions"
            className="absolute z-50 w-64 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xl dark:border-white/10 dark:bg-[#0f1a2e]"
            style={{ top: state.top, left: state.left }}
        >
            <div className="border-b border-slate-100 px-3 py-2 dark:border-white/[0.06]">
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500">
                    {state.query
                        ? `Hashtags matching "#${state.query}"`
                        : "Trending hashtags"}
                </p>
            </div>
            {isLoading ? (
                <div className="flex items-center gap-2 px-3 py-3 text-xs text-slate-400 dark:text-slate-500">
                    <Loader2 className="size-3.5 animate-spin" />
                    Loading suggestions...
                </div>
            ) : (
                <ul className="max-h-52 overflow-y-auto py-1 scrollbar-hide">
                    {items.map((item, index) => {
                        const isActive = index === activeIndex;
                        const count = formatHashtagCount(item.postCount);

                        return (
                            <li
                                key={item.tag}
                                role="option"
                                aria-selected={isActive}
                            >
                                <button
                                    type="button"
                                    onMouseDown={(event) => {
                                        event.preventDefault();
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
                                        {item.velocityLabel ? (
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
                                            {item.velocityLabel
                                                ? ` · ${item.velocityLabel}`
                                                : ""}
                                        </span>
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

export const RichTextLinkExtension = LinkExtension.configure({
    openOnClick: false,
    autolink: true,
    HTMLAttributes: {
        class: "text-blue-500 hover:underline dark:text-blue-400",
        rel: "noopener noreferrer nofollow",
        target: "_blank",
    },
    isAllowedUri: (url, { defaultValidate }) => {
        if (!defaultValidate(url)) {
            return false;
        }

        try {
            const parsed = new URL(url, "https://tierloom.local");

            return (
                parsed.protocol === "http:" ||
                parsed.protocol === "https:" ||
                parsed.protocol === "mailto:"
            );
        } catch {
            return false;
        }
    },
});

const RichTextStarterKit = StarterKit.configure({
    link: false,
});

export const RichTextExtensions: Extensions = [
    RichTextStarterKit,
    RichTextLinkExtension,
    Underline.configure(),
];

export function richTextHtmlToPlainText(html: string) {
    if (typeof DOMParser === "undefined") {
        return html.replace(/<[^>]*>/g, "");
    }

    const doc = new DOMParser().parseFromString(html, "text/html");

    return doc.body.textContent ?? "";
}

function renderRichTextJson(content: JSONContent): ReactNode {
    return renderToReactElement({
        extensions: RichTextExtensions,
        content,
    });
}

function renderTextWithHashtagLinks(text: string): ReactNode {
    return segmentTextByHashtags(text).map((segment, index) => {
        if (segment.type === "text") {
            return <Fragment key={`text-${index}`}>{segment.content}</Fragment>;
        }

        return (
            <Link
                key={`${segment.tag}-${index}`}
                href={buildHashtagHref(segment.tag)}
                className="font-semibold text-cyan-700 transition-colors hover:text-cyan-600 hover:underline dark:text-cyan-400 dark:hover:text-cyan-300"
                aria-label={`Browse posts tagged ${segment.raw}`}
            >
                {segment.raw}
            </Link>
        );
    });
}

function linkHashtagsInNode(node: ReactNode): ReactNode {
    if (typeof node === "string") {
        return renderTextWithHashtagLinks(node);
    }

    if (Array.isArray(node)) {
        return node.map((child, index) => (
            <Fragment key={index}>{linkHashtagsInNode(child)}</Fragment>
        ));
    }

    if (!isValidElement<{ children?: ReactNode }>(node)) {
        return node;
    }

    if (node.type === "a") {
        return node;
    }

    return cloneElement(
        node,
        undefined,
        linkHashtagsInNode(node.props.children),
    );
}

function renderLegacyRichTextHtml(value: string): ReactNode {
    const sanitized = sanitizeRichTextHtml(value);

    if (!sanitized.trim()) {
        return null;
    }

    try {
        return renderRichTextJson(generateJSON(sanitized, RichTextExtensions));
    } catch {
        return richTextHtmlToPlainText(sanitized);
    }
}

export function richTextJsonFromText(text: string): JSONContent {
    return {
        type: "doc",
        content: [
            {
                type: "paragraph",
                content: text
                    ? [
                          {
                              type: "text",
                              text,
                          },
                      ]
                    : undefined,
            },
        ],
    };
}

export function TiptapRichTextPreview({
    content,
    fallbackHtml,
    className,
    contentRef,
    linkHashtags = false,
}: {
    content?: JSONContent;
    fallbackHtml?: string;
    className?: string;
    contentRef?: Ref<HTMLDivElement>;
    linkHashtags?: boolean;
}) {
    const renderedJsonContent = useMemo(() => {
        if (!content) {
            return null;
        }

        try {
            return renderRichTextJson(content);
        } catch {
            return null;
        }
    }, [content]);
    const renderedFallbackContent = useMemo(() => {
        if (renderedJsonContent || !fallbackHtml) {
            return null;
        }

        return renderLegacyRichTextHtml(fallbackHtml);
    }, [fallbackHtml, renderedJsonContent]);

    return (
        <div ref={contentRef} className={className}>
            {linkHashtags
                ? linkHashtagsInNode(renderedJsonContent ?? renderedFallbackContent)
                : (renderedJsonContent ?? renderedFallbackContent)}
        </div>
    );
}

function getRemainingPlainTextCapacity(
    view: EditorView,
    from: number,
    to: number,
    maxPlainTextLength: number,
) {
    const doc = view.state.doc;
    const currentLength = doc.textBetween(0, doc.content.size, "\n", "\n").length;
    const selectedLength = doc.textBetween(from, to, "\n", "\n").length;

    return maxPlainTextLength - (currentLength - selectedLength);
}

const MarkdownPaste = Extension.create({
    name: "markdownPaste",
    addProseMirrorPlugins() {
        return [
            new Plugin({
                key: new PluginKey("markdownPaste"),
                props: {
                    handlePaste: (_view: unknown, event: ClipboardEvent) => {
                        const text = event.clipboardData?.getData("text/plain");
                        const html = event.clipboardData?.getData("text/html");

                        if (text) {
                            try {
                                const url = new URL(text.trim());
                                if (
                                    url.protocol === "http:" ||
                                    url.protocol === "https:"
                                ) {
                                    this.editor.commands.insertContent(
                                        text.trim(),
                                    );
                                    return true;
                                }
                            } catch {
                                // Continue with markdown detection.
                            }
                        }

                        if (html && html.trim()) return false;
                        if (!text || !looksLikeMarkdown(text)) return false;

                        const converted = String(marked(text));
                        this.editor.commands.insertContent(
                            sanitizeRichTextHtml(converted),
                        );
                        return true;
                    },
                },
            }),
        ];
    },
});

function TiptapToolbar({ editor }: { editor: Editor | null }) {
    if (!editor) return null;

    return (
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200/80 bg-slate-50/50 p-1.5 dark:border-white/10 dark:bg-slate-900/60 rounded-t-[1rem] backdrop-blur-sm">
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={cn(
                    "p-1.5 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-colors",
                    editor.isActive("bold") && "bg-slate-200 dark:bg-white/15 text-slate-950 dark:text-white font-semibold"
                )}
                title="Bold"
            >
                <Bold className="size-4" />
            </button>
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={cn(
                    "p-1.5 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-colors",
                    editor.isActive("italic") && "bg-slate-200 dark:bg-white/15 text-slate-950 dark:text-white font-semibold"
                )}
                title="Italic"
            >
                <Italic className="size-4" />
            </button>
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                className={cn(
                    "p-1.5 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-colors",
                    editor.isActive("underline") && "bg-slate-200 dark:bg-white/15 text-slate-950 dark:text-white font-semibold"
                )}
                title="Underline"
            >
                <UnderlineIcon className="size-4" />
            </button>
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleStrike().run()}
                className={cn(
                    "p-1.5 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-colors",
                    editor.isActive("strike") && "bg-slate-200 dark:bg-white/15 text-slate-950 dark:text-white font-semibold"
                )}
                title="Strikethrough"
            >
                <Strikethrough className="size-4" />
            </button>
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleCode().run()}
                className={cn(
                    "p-1.5 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-colors",
                    editor.isActive("code") && "bg-slate-200 dark:bg-white/15 text-slate-950 dark:text-white font-semibold"
                )}
                title="Code"
            >
                <Code className="size-4" />
            </button>

            <div className="w-[1px] h-6 bg-slate-200 dark:bg-white/10 mx-1.5 self-center" />

            <button
                type="button"
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                className={cn(
                    "p-1.5 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-colors",
                    editor.isActive("heading", { level: 1 }) && "bg-slate-200 dark:bg-white/15 text-slate-950 dark:text-white font-semibold"
                )}
                title="Heading 1"
            >
                <Heading1 className="size-4" />
            </button>
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                className={cn(
                    "p-1.5 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-colors",
                    editor.isActive("heading", { level: 2 }) && "bg-slate-200 dark:bg-white/15 text-slate-950 dark:text-white font-semibold"
                )}
                title="Heading 2"
            >
                <Heading2 className="size-4" />
            </button>
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                className={cn(
                    "p-1.5 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-colors",
                    editor.isActive("heading", { level: 3 }) && "bg-slate-200 dark:bg-white/15 text-slate-950 dark:text-white font-semibold"
                )}
                title="Heading 3"
            >
                <Heading3 className="size-4" />
            </button>

            <div className="w-[1px] h-6 bg-slate-200 dark:bg-white/10 mx-1.5 self-center" />

            <button
                type="button"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={cn(
                    "p-1.5 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-colors",
                    editor.isActive("bulletList") && "bg-slate-200 dark:bg-white/15 text-slate-950 dark:text-white font-semibold"
                )}
                title="Bullet List"
            >
                <List className="size-4" />
            </button>
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                className={cn(
                    "p-1.5 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition-colors",
                    editor.isActive("orderedList") && "bg-slate-200 dark:bg-white/15 text-slate-950 dark:text-white font-semibold"
                )}
                title="Numbered List"
            >
                <ListOrdered className="size-4" />
            </button>

            <div className="w-[1px] h-6 bg-slate-200 dark:bg-white/10 mx-1.5 self-center" />

            <button
                type="button"
                onClick={() => editor.chain().focus().undo().run()}
                disabled={!editor.can().undo()}
                className="p-1.5 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                title="Undo"
            >
                <Undo className="size-4" />
            </button>
            <button
                type="button"
                onClick={() => editor.chain().focus().redo().run()}
                disabled={!editor.can().redo()}
                className="p-1.5 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                title="Redo"
            >
                <Redo className="size-4" />
            </button>
        </div>
    );
}

export function TiptapRichTextEditor({
    value,
    onChange,
    placeholder,
    editorClassName = "h-[240px] overflow-y-auto scrollbar-hide w-full px-2 py-1.5 text-sm leading-7 text-slate-950 dark:text-white focus:outline-none prose-composer",
    id,
    invalid,
    showToolbar = false,
    hashtagSuggestions = [],
    hashtagSuggestionsLoading = false,
    onHashtagQueryChange,
    maxPlainTextLength,
}: {
    value: string;
    onChange: (value: string, content: JSONContent) => void;
    placeholder: string;
    editorClassName?: string;
    id?: string;
    invalid?: boolean;
    showToolbar?: boolean;
    hashtagSuggestions?: RichTextHashtagSuggestion[];
    hashtagSuggestionsLoading?: boolean;
    onHashtagQueryChange?: (query: string | null) => void;
    maxPlainTextLength?: number;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const editorRef = useRef<Editor | null>(null);
    const hashtagStateRef = useRef<HashtagAutocompleteState | null>(null);
    const hashtagSuggestionsRef = useRef<RichTextHashtagSuggestion[]>([]);
    const hashtagActiveIndexRef = useRef(0);
    const onHashtagQueryChangeRef = useRef(onHashtagQueryChange);
    const [hashtagState, setHashtagState] =
        useState<HashtagAutocompleteState | null>(null);
    const [hashtagActiveIndex, setHashtagActiveIndex] = useState(0);
    const hashtagAutocompleteEnabled = Boolean(onHashtagQueryChange);

    const closeHashtagAutocomplete = useCallback(() => {
        hashtagStateRef.current = null;
        setHashtagState(null);
        setHashtagActiveIndex(0);
        onHashtagQueryChangeRef.current?.(null);
    }, []);

    const selectHashtagSuggestion = useCallback((tag: string) => {
        const editorInstance = editorRef.current;
        const state = hashtagStateRef.current;
        if (!editorInstance || !state) return;

        editorInstance
            .chain()
            .focus()
            .insertContentAt(
                { from: state.from, to: state.to },
                `#${tag.replace(/^#+/, "").toLowerCase()} `,
            )
            .run();
        closeHashtagAutocomplete();
    }, [closeHashtagAutocomplete]);

    const editor = useEditor({
        extensions: [
            RichTextStarterKit,
            RichTextLinkExtension,
            Underline.configure(),
            Placeholder.configure({
                placeholder,
            }),
            MarkdownPaste,
        ],
        content: value || "",
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: editorClassName,
                ...(id ? { id } : {}),
                ...(typeof invalid === "boolean"
                    ? { "aria-invalid": String(invalid) }
                    : {}),
            },
            handleKeyDown: (_view, event) => {
                const state = hashtagStateRef.current;
                const items = hashtagSuggestionsRef.current;

                if (!state || items.length === 0) return false;

                if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setHashtagActiveIndex((index) =>
                        Math.min(index + 1, items.length - 1),
                    );
                    return true;
                }

                if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setHashtagActiveIndex((index) => Math.max(index - 1, 0));
                    return true;
                }

                if (event.key === "Enter" || event.key === "Tab") {
                    const item =
                        items[
                            Math.min(
                                hashtagActiveIndexRef.current,
                                items.length - 1,
                            )
                        ];
                    if (!item) return false;

                    event.preventDefault();
                    selectHashtagSuggestion(item.tag);
                    return true;
                }

                if (event.key === "Escape") {
                    event.preventDefault();
                    closeHashtagAutocomplete();
                    return true;
                }

                return false;
            },
            handleTextInput: (view: EditorView, from: number, to: number, text: string) => {
                if (typeof maxPlainTextLength !== "number") {
                    return false;
                }

                const remaining = getRemainingPlainTextCapacity(
                    view,
                    from,
                    to,
                    maxPlainTextLength,
                );

                if (text.length <= remaining) {
                    return false;
                }

                if (remaining > 0) {
                    view.dispatch(
                        view.state.tr.insertText(text.slice(0, remaining), from, to),
                    );
                }

                return true;
            },
            handlePaste: (view: EditorView, event: ClipboardEvent) => {
                if (typeof maxPlainTextLength !== "number") {
                    return false;
                }

                const text = event.clipboardData?.getData("text/plain");

                if (!text) {
                    return false;
                }

                const { from, to } = view.state.selection;
                const remaining = getRemainingPlainTextCapacity(
                    view,
                    from,
                    to,
                    maxPlainTextLength,
                );

                if (text.length <= remaining) {
                    return false;
                }

                event.preventDefault();

                if (remaining > 0) {
                    view.dispatch(
                        view.state.tr.insertText(text.slice(0, remaining), from, to),
                    );
                }

                return true;
            },
        },
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML(), editor.getJSON());
        },
    });

    const updateHashtagAutocomplete = useCallback(() => {
        if (!editor || !hashtagAutocompleteEnabled || !editor.isFocused) {
            closeHashtagAutocomplete();
            return;
        }

        const match = getHashtagQueryFromEditor(editor);
        const container = containerRef.current;
        if (!match || !container) {
            closeHashtagAutocomplete();
            return;
        }

        const coords = editor.view.coordsAtPos(match.to);
        const containerRect = container.getBoundingClientRect();
        const dropdownWidth = 256;
        const left = Math.max(
            8,
            Math.min(coords.left - containerRect.left, containerRect.width - dropdownWidth),
        );
        const nextState: HashtagAutocompleteState = {
            ...match,
            top: coords.bottom - containerRect.top + 8,
            left,
        };
        const previous = hashtagStateRef.current;

        if (!previous || previous.query !== nextState.query) {
            setHashtagActiveIndex(0);
        }

        hashtagStateRef.current = nextState;
        setHashtagState(nextState);
        onHashtagQueryChangeRef.current?.(nextState.query);
    }, [closeHashtagAutocomplete, editor, hashtagAutocompleteEnabled]);

    useEffect(() => {
        if (!editor) return;
        const current = editor.getHTML();

        if (!value && current !== "<p></p>") {
            editor.commands.clearContent(true);
        }
    }, [editor, value]);

    useEffect(() => {
        onHashtagQueryChangeRef.current = onHashtagQueryChange;
    }, [onHashtagQueryChange]);

    useEffect(() => {
        editorRef.current = editor;

        return () => {
            if (editorRef.current === editor) {
                editorRef.current = null;
            }
        };
    }, [editor]);

    useEffect(() => {
        hashtagSuggestionsRef.current = hashtagSuggestions;
    }, [hashtagSuggestions]);

    useEffect(() => {
        hashtagActiveIndexRef.current = hashtagActiveIndex;
    }, [hashtagActiveIndex]);

    useEffect(() => {
        if (!editor || !hashtagAutocompleteEnabled) return;

        editor.on("update", updateHashtagAutocomplete);
        editor.on("selectionUpdate", updateHashtagAutocomplete);
        editor.on("focus", updateHashtagAutocomplete);
        editor.on("blur", closeHashtagAutocomplete);

        return () => {
            editor.off("update", updateHashtagAutocomplete);
            editor.off("selectionUpdate", updateHashtagAutocomplete);
            editor.off("focus", updateHashtagAutocomplete);
            editor.off("blur", closeHashtagAutocomplete);
        };
    }, [
        closeHashtagAutocomplete,
        editor,
        hashtagAutocompleteEnabled,
        updateHashtagAutocomplete,
    ]);

    const dropdownActiveIndex =
        hashtagSuggestions.length > 0
            ? Math.min(hashtagActiveIndex, hashtagSuggestions.length - 1)
            : 0;

    return (
        <div ref={containerRef} className="relative flex w-full flex-col">
            {showToolbar && <TiptapToolbar editor={editor} />}
            <EditorContent editor={editor} />
            {hashtagState ? (
                <HashtagSuggestionDropdown
                    state={hashtagState}
                    items={hashtagSuggestions}
                    isLoading={hashtagSuggestionsLoading}
                    activeIndex={dropdownActiveIndex}
                    onSelect={selectHashtagSuggestion}
                />
            ) : null}
        </div>
    );
}
