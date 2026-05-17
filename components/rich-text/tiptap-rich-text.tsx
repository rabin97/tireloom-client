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
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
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

export function TiptapRichTextEditor({
    value,
    onChange,
    placeholder,
    editorClassName = "h-[240px] overflow-y-auto scrollbar-hide w-full px-2 py-1.5 text-sm leading-7 text-slate-950 dark:text-white focus:outline-none prose-composer",
    id,
    invalid,
}: {
    value: string;
    onChange: (value: string, content: JSONContent) => void;
    placeholder: string;
    editorClassName?: string;
    id?: string;
    invalid?: boolean;
}) {
    const editor = useEditor({
        extensions: [
            RichTextStarterKit,
            RichTextLinkExtension,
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

    return <EditorContent editor={editor} />;
}
