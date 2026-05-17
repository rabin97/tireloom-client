"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import DOMPurify from "dompurify";
import {
    ArrowUpRight,
    CheckCircle2,
    ImagePlus,
    Loader2,
    Pencil,
    Plus,
    Save,
    Trash2,
    TrendingUp,
    X,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupText,
} from "@/components/ui/input-group";
import type { ProofItem } from "@/features/profile-new/types";
import {
    WORK_HIGHLIGHT_COVER_IMAGE_ACCEPT,
    WORK_HIGHLIGHT_COVER_IMAGE_MAX_BYTES,
    WORK_HIGHLIGHT_COVER_IMAGE_MAX_MB,
    WORK_HIGHLIGHT_COVER_IMAGE_TYPES,
} from "@/features/profile-new/upload-constraints";
import { genId } from "@/features/profile-new/utils";
import { cn } from "@/lib/utils";

const inputCls =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder:text-slate-500";
const invalidInputCls =
    "border-rose-300 focus:border-rose-400 focus:ring-rose-400/20";

const WASH_COLORS = [
    "from-amber-600/20",
    "from-cyan-600/20",
    "from-violet-600/20",
    "from-emerald-600/20",
];
const ICON_COLORS = [
    "text-amber-500",
    "text-cyan-500",
    "text-violet-500",
    "text-emerald-500",
];

const TITLE_MIN_LENGTH = 4;
const TITLE_MAX_LENGTH = 120;
const CLIENT_MIN_LENGTH = 2;
const CLIENT_MAX_LENGTH = 80;
const PLATFORM_MAX_LENGTH = 80;
const SUMMARY_MIN_LENGTH = 80;
const SUMMARY_MAX_LENGTH = 2500;
const RESULT_MIN_LENGTH = 8;
const RESULT_MAX_LENGTH = 320;
const COVER_URL_MAX_LENGTH = 2048;
const TAG_MIN_LENGTH = 2;
const TAG_MAX_LENGTH = 40;
const TAG_MAX_COUNT = 12;

type FeaturedProofRackProps = {
    items: ProofItem[];
    isOwner: boolean;
    onSave: (items: ProofItem[]) => void;
    onCoverUpload?: (file: File) => Promise<string>;
};

const emptyDraft: Omit<ProofItem, "id"> = {
    title: "",
    client: "",
    platform: "",
    summary: "",
    result: "",
    tags: [],
    coverUrl: "",
};

function sanitizePlainText(value: string) {
    const normalized = value.replace(/\u0000/g, "").trim();

    if (typeof window === "undefined") {
        return normalized.replace(/<[^>]*>/g, "");
    }

    return DOMPurify.sanitize(normalized, {
        ALLOWED_TAGS: [],
        ALLOWED_ATTR: [],
    }).trim();
}

function sanitizeHtml(value: string) {
    const normalized = value.replace(/\u0000/g, "");

    if (typeof window === "undefined") {
        return normalized;
    }

    return DOMPurify.sanitize(normalized, {
        ALLOWED_TAGS: ["p", "strong", "em", "ul", "ol", "li", "br", "s"],
        ALLOWED_ATTR: [],
    });
}

function characterCount(value: string) {
    return sanitizePlainText(value).length;
}

function isHttpUrl(value: string) {
    try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol);
    } catch {
        return false;
    }
}

function isAllowedCoverImageType(contentType: string) {
    return (WORK_HIGHLIGHT_COVER_IMAGE_TYPES as readonly string[]).includes(
        contentType.toLowerCase(),
    );
}

function getCoverImageFileError(file: File) {
    const contentType = file.type.toLowerCase();

    if (!contentType || !isAllowedCoverImageType(contentType)) {
        return "Choose a PNG, JPG, GIF, WebP, or AVIF image.";
    }

    if (file.size <= 0) {
        return "Choose an image file with content before uploading.";
    }

    if (file.size > WORK_HIGHLIGHT_COVER_IMAGE_MAX_BYTES) {
        return `Cover image must be ${WORK_HIGHLIGHT_COVER_IMAGE_MAX_MB} MB or smaller.`;
    }

    return null;
}

function getUploadErrorMessage(error: unknown) {
    if (error instanceof Error) {
        return error.message;
    }

    return "We could not upload that image. Please try another file.";
}

function cleanTags(tags: string[]) {
    return Array.from(
        new Set(
            tags
                .map(sanitizePlainText)
                .filter((tag) => tag.length >= TAG_MIN_LENGTH)
                .map((tag) => tag.slice(0, TAG_MAX_LENGTH)),
        ),
    ).slice(0, TAG_MAX_COUNT);
}

const proofFormSchema = z.object({
    title: z
        .string()
        .trim()
        .min(
            TITLE_MIN_LENGTH,
            `Title must be at least ${TITLE_MIN_LENGTH} characters.`,
        )
        .max(
            TITLE_MAX_LENGTH,
            `Title must be ${TITLE_MAX_LENGTH} characters or fewer.`,
        ),
    client: z
        .string()
        .trim()
        .min(
            CLIENT_MIN_LENGTH,
            `Client must be at least ${CLIENT_MIN_LENGTH} characters.`,
        )
        .max(
            CLIENT_MAX_LENGTH,
            `Client must be ${CLIENT_MAX_LENGTH} characters or fewer.`,
        ),
    platform: z
        .string()
        .trim()
        .max(
            PLATFORM_MAX_LENGTH,
            `Platform must be ${PLATFORM_MAX_LENGTH} characters or fewer.`,
        ),
    summary: z
        .string()
        .refine(
            (val) => characterCount(val) >= SUMMARY_MIN_LENGTH,
            `Summary must be at least ${SUMMARY_MIN_LENGTH} characters.`,
        )
        .refine(
            (val) => characterCount(val) <= SUMMARY_MAX_LENGTH,
            `Summary must be ${SUMMARY_MAX_LENGTH} characters or fewer.`,
        ),
    result: z
        .string()
        .trim()
        .min(
            RESULT_MIN_LENGTH,
            `Verified result must be at least ${RESULT_MIN_LENGTH} characters.`,
        )
        .max(
            RESULT_MAX_LENGTH,
            `Verified result must be ${RESULT_MAX_LENGTH} characters or fewer.`,
        ),
    coverUrl: z
        .string()
        .trim()
        .max(
            COVER_URL_MAX_LENGTH,
            `Cover image URL must be ${COVER_URL_MAX_LENGTH} characters or fewer.`,
        )
        .refine((value) => !value || isHttpUrl(value), {
            message: "Enter a valid http:// or https:// cover image URL.",
        }),
    tags: z
        .array(
            z
                .string()
                .trim()
                .min(
                    TAG_MIN_LENGTH,
                    `Tags must be at least ${TAG_MIN_LENGTH} characters.`,
                )
                .max(
                    TAG_MAX_LENGTH,
                    `Tags must be ${TAG_MAX_LENGTH} characters or fewer.`,
                ),
        )
        .max(TAG_MAX_COUNT, `Add ${TAG_MAX_COUNT} tags or fewer.`),
});

type ProofFormValues = z.infer<typeof proofFormSchema>;

function sanitizeProofForm(data: Omit<ProofItem, "id">): Omit<ProofItem, "id"> {
    return {
        title: sanitizePlainText(data.title).slice(0, TITLE_MAX_LENGTH),
        client: sanitizePlainText(data.client).slice(0, CLIENT_MAX_LENGTH),
        platform: sanitizePlainText(data.platform).slice(
            0,
            PLATFORM_MAX_LENGTH,
        ),
        summary: sanitizeHtml(data.summary),
        result: sanitizePlainText(data.result).slice(0, RESULT_MAX_LENGTH),
        tags: cleanTags(data.tags),
        coverUrl: sanitizePlainText(data.coverUrl).slice(
            0,
            COVER_URL_MAX_LENGTH,
        ),
    };
}

function ProofSummaryEditor({
    id,
    value,
    invalid,
    onBlur,
    onChange,
}: {
    id: string;
    value: string;
    invalid: boolean;
    onBlur: () => void;
    onChange: (value: string) => void;
}) {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                blockquote: false,
                code: false,
                codeBlock: false,
                heading: false,
                horizontalRule: false,
            }),
        ],
        content: sanitizeHtml(value),
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: "min-h-32 w-full px-3 py-2 text-sm leading-6 text-slate-900 dark:text-white focus:outline-none",
            },
        },
        onBlur,
        onUpdate: ({ editor }) => {
            onChange(sanitizeHtml(editor.getHTML()));
        },
    });

    useEffect(() => {
        if (!editor) {
            return;
        }

        const editorHtml = sanitizeHtml(editor.getHTML());
        const nextHtml = sanitizeHtml(value);

        if (editorHtml !== nextHtml) {
            editor.commands.setContent(nextHtml);
        }
    }, [editor, value]);

    return <EditorContent editor={editor} id={id} aria-invalid={invalid} />;
}

function ProofForm({
    initial,
    onConfirm,
    onCancel,
    onCoverUpload,
}: {
    initial: Omit<ProofItem, "id">;
    onConfirm: (data: Omit<ProofItem, "id">) => void;
    onCancel: () => void;
    onCoverUpload?: (file: File) => Promise<string>;
}) {
    const formId = useId();
    const coverFileInputRef = useRef<HTMLInputElement>(null);
    const [defaultValues] = useState<ProofFormValues>(
        () => sanitizeProofForm(initial) as ProofFormValues,
    );
    const [tagInput, setTagInput] = useState("");
    const [coverUploadError, setCoverUploadError] = useState<string | null>(
        null,
    );
    const [isCoverUploading, setIsCoverUploading] = useState(false);
    const form = useForm<ProofFormValues>({
        resolver: zodResolver(proofFormSchema as never),
        defaultValues,
        mode: "onTouched",
        reValidateMode: "onChange",
    });

    function addTag(currentTags: string[], onChange: (tags: string[]) => void) {
        const val = sanitizePlainText(tagInput).slice(0, TAG_MAX_LENGTH);
        if (val.length < TAG_MIN_LENGTH || currentTags.includes(val)) return;

        onChange(cleanTags([...currentTags, val]));
        setTagInput("");
    }

    function removeTag(
        currentTags: string[],
        tag: string,
        onChange: (tags: string[]) => void,
    ) {
        onChange(currentTags.filter((t) => t !== tag));
    }

    async function handleCoverImageChange(
        event: ChangeEvent<HTMLInputElement>,
        onChange: (value: string) => void,
    ) {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) {
            return;
        }

        const validationError = getCoverImageFileError(file);

        if (validationError) {
            setCoverUploadError(validationError);
            form.setError("coverUrl", {
                type: "validate",
                message: validationError,
            });
            return;
        }

        if (!onCoverUpload) {
            const message = "Image upload is unavailable right now.";
            setCoverUploadError(message);
            form.setError("coverUrl", {
                type: "validate",
                message,
            });
            return;
        }

        setIsCoverUploading(true);
        setCoverUploadError(null);
        form.clearErrors("coverUrl");

        try {
            const uploadedUrl = await onCoverUpload(file);
            onChange(
                sanitizePlainText(uploadedUrl).slice(0, COVER_URL_MAX_LENGTH),
            );
            form.clearErrors("coverUrl");
        } catch (error) {
            const message = getUploadErrorMessage(error);
            setCoverUploadError(message);
            form.setError("coverUrl", {
                type: "validate",
                message,
            });
        } finally {
            setIsCoverUploading(false);
        }
    }

    function removeCoverImage(onChange: (value: string) => void) {
        setCoverUploadError(null);
        form.clearErrors("coverUrl");
        onChange("");
    }

    function onSubmit(values: ProofFormValues) {
        if (isCoverUploading) {
            const message = "Wait for the cover image upload to finish.";
            setCoverUploadError(message);
            form.setError("coverUrl", {
                type: "validate",
                message,
            });
            return;
        }

        onConfirm(sanitizeProofForm(values));
    }

    return (
        <form
            id={formId}
            noValidate
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-3 rounded-sm border border-cyan-200/60 bg-cyan-50/40 p-5 dark:border-cyan-900/30 dark:bg-cyan-950/20"
        >
            <FieldGroup>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Controller
                        name="title"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={`${formId}-title`}>
                                    Title
                                </FieldLabel>
                                <Input
                                    {...field}
                                    id={`${formId}-title`}
                                    className={cn(
                                        inputCls,
                                        fieldState.invalid && invalidInputCls,
                                    )}
                                    placeholder="Campaign or project name..."
                                    minLength={TITLE_MIN_LENGTH}
                                    maxLength={TITLE_MAX_LENGTH}
                                    aria-invalid={fieldState.invalid}
                                    autoComplete="off"
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    <Controller
                        name="client"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={`${formId}-client`}>
                                    Client
                                </FieldLabel>
                                <Input
                                    {...field}
                                    id={`${formId}-client`}
                                    className={cn(
                                        inputCls,
                                        fieldState.invalid && invalidInputCls,
                                    )}
                                    placeholder="Brand or client name..."
                                    minLength={CLIENT_MIN_LENGTH}
                                    maxLength={CLIENT_MAX_LENGTH}
                                    aria-invalid={fieldState.invalid}
                                    autoComplete="off"
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />
                </div>

                <Controller
                    name="platform"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-platform`}>
                                Platform
                            </FieldLabel>
                            <Input
                                {...field}
                                id={`${formId}-platform`}
                                className={cn(
                                    inputCls,
                                    fieldState.invalid && invalidInputCls,
                                )}
                                placeholder="e.g. YouTube + LinkedIn"
                                maxLength={PLATFORM_MAX_LENGTH}
                                aria-invalid={fieldState.invalid}
                                autoComplete="off"
                            />
                            {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                            )}
                        </Field>
                    )}
                />

                <Controller
                    name="summary"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-summary`}>
                                Summary
                            </FieldLabel>
                            <InputGroup
                                className={cn(
                                    "rounded-xl border-slate-200 bg-white focus-within:border-cyan-400 focus-within:ring-cyan-400/20 dark:border-slate-700 dark:bg-slate-900",
                                    fieldState.invalid &&
                                    "border-rose-300 focus-within:border-rose-400 focus-within:ring-rose-400/20",
                                )}
                            >
                                <ProofSummaryEditor
                                    id={`${formId}-summary`}
                                    value={field.value}
                                    invalid={fieldState.invalid}
                                    onBlur={field.onBlur}
                                    onChange={field.onChange}
                                />
                                <InputGroupAddon
                                    align="block-end"
                                    className="justify-end border-t border-slate-100 px-3 py-1.5 dark:border-slate-800"
                                >
                                    <InputGroupText
                                        className={cn(
                                            "tabular-nums text-slate-400",
                                            fieldState.invalid &&
                                            "text-rose-600",
                                        )}
                                    >
                                        {characterCount(field.value)}/
                                        {SUMMARY_MAX_LENGTH}
                                    </InputGroupText>
                                </InputGroupAddon>
                            </InputGroup>
                            {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                            )}
                        </Field>
                    )}
                />

                <Controller
                    name="result"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-result`}>
                                Verified result
                            </FieldLabel>
                            <Input
                                {...field}
                                id={`${formId}-result`}
                                className={cn(
                                    inputCls,
                                    fieldState.invalid && invalidInputCls,
                                )}
                                placeholder="e.g. 42k downloads, 1.2M views..."
                                minLength={RESULT_MIN_LENGTH}
                                maxLength={RESULT_MAX_LENGTH}
                                aria-invalid={fieldState.invalid}
                                autoComplete="off"
                            />
                            {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                            )}
                        </Field>
                    )}
                />

                <Controller
                    name="coverUrl"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field
                            data-invalid={
                                fieldState.invalid || Boolean(coverUploadError)
                            }
                        >
                            <FieldLabel htmlFor={`${formId}-cover-file`}>
                                Cover image
                            </FieldLabel>
                            <input
                                ref={coverFileInputRef}
                                id={`${formId}-cover-file`}
                                type="file"
                                accept={WORK_HIGHLIGHT_COVER_IMAGE_ACCEPT}
                                className="sr-only"
                                disabled={isCoverUploading}
                                onBlur={field.onBlur}
                                onChange={(event) => {
                                    void handleCoverImageChange(
                                        event,
                                        field.onChange,
                                    );
                                }}
                            />
                            <div
                                className={cn(
                                    "flex flex-col gap-4 rounded-xl border border-dashed border-slate-200 bg-white p-4 transition dark:border-slate-700 dark:bg-slate-900 sm:flex-row sm:items-center",
                                    (fieldState.invalid || coverUploadError) &&
                                    "border-rose-300 bg-rose-50/50 dark:border-rose-500/50 dark:bg-rose-950/20",
                                )}
                            >
                                {field.value ? (
                                    <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                                        <Image
                                            fill
                                            src={field.value}
                                            alt="Work highlight cover"
                                            sizes="96px"
                                            className="object-cover"
                                        />
                                    </div>
                                ) : (
                                    <div className="flex size-24 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                                        <ImagePlus className="size-6 text-slate-400" />
                                    </div>
                                )}
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                        {field.value
                                            ? "Cover image uploaded"
                                            : "Upload cover image"}
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                        PNG, JPG, GIF, WebP, or AVIF.{" "}
                                        {WORK_HIGHLIGHT_COVER_IMAGE_MAX_MB} MB
                                        max.
                                    </p>
                                </div>
                                <div className="flex shrink-0 flex-wrap gap-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        disabled={isCoverUploading}
                                        onClick={() =>
                                            coverFileInputRef.current?.click()
                                        }
                                        className="rounded-full"
                                    >
                                        {isCoverUploading ? (
                                            <Loader2 className="mr-1 size-3.5 animate-spin" />
                                        ) : (
                                            <ImagePlus className="mr-1 size-3.5" />
                                        )}
                                        {isCoverUploading
                                            ? "Uploading..."
                                            : field.value
                                                ? "Replace"
                                                : "Upload"}
                                    </Button>
                                    {field.value ? (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="ghost"
                                            disabled={isCoverUploading}
                                            onClick={() =>
                                                removeCoverImage(field.onChange)
                                            }
                                            className="rounded-full text-slate-500 hover:text-rose-600"
                                        >
                                            <X className="mr-1 size-3.5" />
                                            Remove
                                        </Button>
                                    ) : null}
                                </div>
                            </div>
                            {fieldState.invalid ? (
                                <FieldError errors={[fieldState.error]} />
                            ) : null}
                            {!fieldState.invalid && coverUploadError ? (
                                <FieldError>{coverUploadError}</FieldError>
                            ) : null}
                        </Field>
                    )}
                />

                <Controller
                    name="tags"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-tag-input`}>
                                Tags
                            </FieldLabel>
                            <div className="flex flex-wrap gap-1.5">
                                {field.value.map((tag) => (
                                    <span
                                        key={tag}
                                        className="inline-flex items-center gap-1 rounded-sm border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium text-slate-700"
                                    >
                                        {tag}
                                        <Button
                                            type="button"
                                            size="icon-xs"
                                            variant="ghost"
                                            onClick={() =>
                                                removeTag(
                                                    field.value,
                                                    tag,
                                                    field.onChange,
                                                )
                                            }
                                            className="h-auto w-auto rounded-sm p-0 text-slate-400 hover:bg-transparent hover:text-rose-500"
                                        >
                                            <X className="size-2.5" />
                                        </Button>
                                    </span>
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <Input
                                    id={`${formId}-tag-input`}
                                    className={inputCls}
                                    placeholder="Add a tag..."
                                    value={tagInput}
                                    maxLength={TAG_MAX_LENGTH}
                                    autoComplete="off"
                                    onChange={(event) =>
                                        setTagInput(event.target.value)
                                    }
                                    onKeyDown={(event) => {
                                        if (event.key === "Enter") {
                                            event.preventDefault();
                                            addTag(field.value, field.onChange);
                                        }
                                    }}
                                />
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="outline"
                                    onClick={() =>
                                        addTag(field.value, field.onChange)
                                    }
                                    className="rounded-sm border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                                >
                                    <Plus className="size-4" />
                                </Button>
                            </div>
                            <FieldDescription>
                                {field.value.length}/{TAG_MAX_COUNT} tags
                            </FieldDescription>
                            {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                            )}
                        </Field>
                    )}
                />

                <Field orientation="horizontal" className="gap-2 pt-1">
                    <Button
                        type="submit"
                        size="sm"
                        disabled={
                            form.formState.isSubmitting || isCoverUploading
                        }
                        className="rounded-full bg-slate-900 text-white hover:bg-slate-800"
                    >
                        <Save className="mr-1 size-3.5" /> Save proof
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={onCancel}
                        className="rounded-full"
                    >
                        Cancel
                    </Button>
                </Field>
            </FieldGroup>
        </form>
    );
}

function ProofDetailsDialog({
    item,
    index,
}: {
    item: ProofItem;
    index: number;
}) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-sm bg-white/90 px-3 text-slate-700 shadow-sm hover:border-cyan-300 hover:text-cyan-700 dark:border-white/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 dark:hover:text-white"
                >
                    View details <ArrowUpRight className="size-3.5" />
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[88vh] max-w-4xl overflow-y-auto p-0">
                <div className="relative h-64 w-full overflow-hidden rounded-t-sm bg-slate-900 sm:h-80">
                    {item.coverUrl ? (
                        <Image
                            fill
                            src={item.coverUrl}
                            alt={item.title}
                            sizes="(min-width: 1024px) 860px, 100vw"
                            className="object-cover"
                        />
                    ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-900" />
                    )}
                    <div
                        className={`absolute inset-0 bg-gradient-to-br ${WASH_COLORS[index % WASH_COLORS.length]} to-transparent mix-blend-multiply`}
                    />
                    <div className="absolute left-5 top-5 flex flex-wrap items-center gap-2">
                        <Badge
                            variant="secondary"
                            className="border-none bg-white/90 font-medium text-slate-800 shadow-sm backdrop-blur"
                        >
                            {item.client || "Client"}
                        </Badge>
                        {item.platform ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/55 px-3 py-1 text-sm font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                                <TrendingUp
                                    className={`size-3.5 ${ICON_COLORS[index % ICON_COLORS.length]}`}
                                />
                                {item.platform}
                            </span>
                        ) : null}
                    </div>
                </div>

                <div className="space-y-5 p-6">
                    <DialogHeader className="px-0 pt-0">
                        <DialogTitle className="text-2xl">
                            {item.title}
                        </DialogTitle>
                        <DialogDescription>
                            {[item.client, item.platform]
                                .filter(Boolean)
                                .join(" • ") || "Proof case"}
                        </DialogDescription>
                    </DialogHeader>

                    <div>
                        <p className="mb-2 text-sm font-bold uppercase tracking-wider text-slate-500">
                            Summary
                        </p>
                        <div
                            className="prose prose-sm max-w-none text-slate-600 dark:text-slate-300 [&_ol]:list-decimal [&_ol]:pl-4 [&_ul]:list-disc [&_ul]:pl-4"
                            dangerouslySetInnerHTML={{
                                __html: sanitizeHtml(item.summary),
                            }}
                        />
                    </div>

                    {item.result ? (
                        <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 dark:border-emerald-900/30 dark:bg-emerald-950/20">
                            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                            <div>
                                <p className="text-sm font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-500">
                                    Verified Result
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-emerald-100">
                                    {item.result}
                                </p>
                            </div>
                        </div>
                    ) : null}

                    {item.tags.length ? (
                        <div className="flex flex-wrap gap-1.5">
                            {item.tags.map((tag) => (
                                <span
                                    key={tag}
                                    className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-sm font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    ) : null}
                </div>
            </DialogContent>
        </Dialog>
    );
}

export function FeaturedProofRack({
    items,
    isOwner,
    onSave,
    onCoverUpload,
}: FeaturedProofRackProps) {
    const [adding, setAdding] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    function addItem(data: Omit<ProofItem, "id">) {
        onSave([{ id: genId(), ...data }, ...items]);
        setAdding(false);
    }

    function updateItem(id: string, data: Omit<ProofItem, "id">) {
        onSave(items.map((item) => (item.id === id ? { id, ...data } : item)));
        setEditingId(null);
    }

    function removeItem(id: string) {
        onSave(items.filter((item) => item.id !== id));
    }

    return (
        <section className="app-deep-card rounded-sm border border-slate-200/60 p-6 shadow-sm dark:border-slate-800">
            <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                    <h2 className="profile-section-title font-heading text-2xl font-semibold text-slate-900 dark:text-white">
                        Proven Work Highlights
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Curated proof cases from past campaigns — the brand, the
                        outcome, and why the work mattered. Add your strongest
                        collaborations here to show buyers what you actually
                        deliver.
                    </p>
                </div>
                <div className="flex shrink-0 items-center gap-2 pt-1">
                    {isOwner && (
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setAdding(true)}
                            className="rounded-full border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:border-cyan-300 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                            <Plus className="size-3.5" /> Add proof
                        </Button>
                    )}
                </div>
            </div>

            {/* Owner instruction */}
            {isOwner && items.length === 0 && !adding && (
                <div className="mb-6 rounded-sm border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center dark:border-slate-700 dark:bg-slate-800/30">
                    <CheckCircle2 className="mx-auto mb-3 size-8 text-slate-300" />
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        No proof cases yet
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        Add your best campaign outcomes to show brands what you
                        can deliver.
                    </p>
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => setAdding(true)}
                        className="mt-4 rounded-full bg-slate-900 text-sm font-semibold text-white hover:bg-slate-800"
                    >
                        <Plus className="size-3.5" /> Add your first proof case
                    </Button>
                </div>
            )}

            <Dialog open={adding} onOpenChange={setAdding}>
                <DialogContent className="max-h-[90vh] flex flex-col sm:max-w-2xl gap-0 p-0 rounded-sm shadow-2xl dark:border-white/10 dark:bg-[#0f1a2e] overflow-hidden">
                    <DialogHeader className="shrink-0 border-b border-slate-200/70 p-5 dark:border-white/10">
                        <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
                            Add Proof Case
                        </DialogTitle>
                    </DialogHeader>
                    <div className="flex-1 overflow-y-auto p-6">
                        <ProofForm
                            initial={emptyDraft}
                            onConfirm={addItem}
                            onCancel={() => setAdding(false)}
                            onCoverUpload={onCoverUpload}
                        />
                    </div>
                </DialogContent>
            </Dialog>

            <Carousel opts={{ align: "start" }} className="w-full">
                <CarouselContent className="-ml-4 sm:-ml-6">
                {items.map((item, idx) => (
                    <CarouselItem key={item.id} className="pl-4 sm:pl-6 basis-full md:basis-1/2 lg:basis-1/3">
                        <div className="h-full">
                            <Dialog open={editingId === item.id} onOpenChange={(open) => !open && setEditingId(null)}>
                            <DialogContent className="max-h-[90vh] flex flex-col sm:max-w-2xl gap-0 p-0 rounded-sm shadow-2xl dark:border-white/10 dark:bg-[#0f1a2e] overflow-hidden">
                                <DialogHeader className="shrink-0 border-b border-slate-200/70 p-5 dark:border-white/10">
                                    <DialogTitle className="text-base font-semibold text-slate-900 dark:text-white">
                                        Edit Proof Case
                                    </DialogTitle>
                                </DialogHeader>
                                <div className="flex-1 overflow-y-auto p-6">
                                    <ProofForm
                                        initial={{
                                            title: item.title,
                                            client: item.client,
                                            platform: item.platform,
                                            summary: item.summary,
                                            result: item.result,
                                            tags: item.tags,
                                            coverUrl: item.coverUrl,
                                        }}
                                        onConfirm={(data) => updateItem(item.id, data)}
                                        onCancel={() => setEditingId(null)}
                                        onCoverUpload={onCoverUpload}
                                    />
                                </div>
                            </DialogContent>
                        </Dialog>
                        {editingId !== item.id && (
                            <div className="group relative flex h-full flex-col overflow-hidden rounded-sm border border-slate-200/70 bg-white/90 shadow-[0_18px_50px_rgba(15,23,42,0.08)]  hover:border-cyan-200 hover:shadow-[0_24px_70px_rgba(15,23,42,0.12)] dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-[0_24px_70px_rgba(2,6,23,0.35)]">
                                {/* Visual header */}
                                <div className="relative h-64 w-full overflow-hidden rounded-sm bg-slate-900 sm:h-80">
                                    {item.coverUrl ? (
                                        <Image
                                            fill
                                            src={item.coverUrl}
                                            alt={item.title}
                                            sizes="(min-width: 1024px) 760px, 100vw"
                                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-900" />
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-slate-950/10" />
                                    <div className="absolute left-4 top-4">
                                        <Badge
                                            variant="secondary"
                                            className="border-none bg-white/90 font-medium text-slate-800 shadow-sm backdrop-blur dark:bg-slate-950/75 dark:text-white"
                                        >
                                            {item.client || "Client"}
                                        </Badge>
                                    </div>
                                    {item.platform && (
                                        <div className="absolute bottom-4 right-4">
                                            <div className="flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/55 px-2.5 py-1 text-sm font-semibold uppercase tracking-wider text-white shadow-sm backdrop-blur-md">
                                                <TrendingUp
                                                    className={`size-3.5 ${ICON_COLORS[idx % ICON_COLORS.length]}`}
                                                />
                                                {item.platform}
                                            </div>
                                        </div>
                                    )}
                                    {isOwner && (
                                        <div className="absolute right-4 top-4 hidden gap-1.5 group-hover:flex">
                                            <Button
                                                type="button"
                                                size="icon-xs"
                                                variant="ghost"
                                                onClick={() =>
                                                    setEditingId(item.id)
                                                }
                                                className="rounded-full bg-white/90 text-slate-700 shadow backdrop-blur hover:bg-white"
                                            >
                                                <Pencil className="size-3.5" />
                                            </Button>
                                            <Button
                                                type="button"
                                                size="icon-xs"
                                                variant="ghost"
                                                onClick={() =>
                                                    removeItem(item.id)
                                                }
                                                className="rounded-full bg-white/90 text-rose-500 shadow backdrop-blur hover:bg-white"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="flex flex-1 flex-col px-5 pb-6 pt-5 sm:px-6 sm:pb-6">
                                    <h3 className="font-heading text-[20px] font-semibold text-slate-950 dark:text-white">
                                        {item.title}
                                    </h3>
                                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                                        {sanitizePlainText(item.summary)}
                                    </p>
                                    <div className="mt-4 flex justify-end">
                                        <ProofDetailsDialog
                                            item={item}
                                            index={idx}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                        </div>
                    </CarouselItem>
                ))}
                </CarouselContent>
                {items.length > 1 && (
                    <div className="mt-6 flex justify-end gap-2 pr-1">
                        <CarouselPrevious className="static translate-x-0 translate-y-0" />
                        <CarouselNext className="static translate-x-0 translate-y-0" />
                    </div>
                )}
            </Carousel>
        </section>
    );
}
