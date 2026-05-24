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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { renderToReactElement } from "@tiptap/static-renderer/pm/react";
import { marked } from "marked";
import { useEffect, useMemo, type ReactNode, type Ref } from "react";

import { sanitizeRichTextHtml } from "@/lib/sanitize-html";

const MARKDOWN_PATTERN =
    /^#{1,6}\s|\*\*[^*]+\*\*|\*[^*]+\*|^[*-]\s|^>\s|^\d+\.\s|```|`[^`]+`/m;

function looksLikeMarkdown(text: string): boolean {
    return MARKDOWN_PATTERN.test(text);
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
    Underline,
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
}: {
    content?: JSONContent;
    fallbackHtml?: string;
    className?: string;
    contentRef?: Ref<HTMLDivElement>;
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
            {renderedJsonContent ?? renderedFallbackContent}
        </div>
    );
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
}: {
    value: string;
    onChange: (value: string, content: JSONContent) => void;
    placeholder: string;
    editorClassName?: string;
    id?: string;
    invalid?: boolean;
    showToolbar?: boolean;
}) {
    const editor = useEditor({
        extensions: [
            RichTextStarterKit,
            RichTextLinkExtension,
            Underline,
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
        },
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML(), editor.getJSON());
        },
    });

    useEffect(() => {
        if (!editor) return;
        const current = editor.getHTML();

        if (!value && current !== "<p></p>") {
            editor.commands.clearContent(true);
        }
    }, [editor, value]);

    return (
        <div className="flex flex-col w-full">
            {showToolbar && <TiptapToolbar editor={editor} />}
            <EditorContent editor={editor} />
        </div>
    );
}
