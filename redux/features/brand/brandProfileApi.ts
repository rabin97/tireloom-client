import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/redux/store/api";
import type {
  BrandProfileFull,
  BrandGalleryCategory,
  BrandGalleryItem,
  BrandSocialLink,
  UpdateBrandHeroPayload,
  UpdateBrandContextPayload,
  CreateBrandSocialLinkPayload,
  UpdateBrandSocialLinkPayload,
  CreateBrandGalleryCategoryPayload,
  UpdateBrandGalleryCategoryPayload,
  CreateBrandGalleryItemPayload,
  UpdateBrandGalleryItemPayload,
} from "@/features/profile-new/api/brand-profile.api";

type Envelope<T> = { data: T };

function unwrap<T>(res: unknown): T {
  if (typeof res === "object" && res !== null && "data" in res) {
    return (res as Envelope<T>).data;
  }
  return res as T;
}

export const BrandProfileApi = createApi({
  reducerPath: "brandProfileApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["BrandProfile", "GalleryCategories", "GalleryItems", "SocialLinks"],
  endpoints: (builder) => ({

    // ── Profile ─────────────────────────────────────────────────────────────

    getBrandProfile: builder.query<BrandProfileFull, void>({
      query: () => "/brand/me",
      transformResponse: (res) => unwrap<BrandProfileFull>(res),
      providesTags: ["BrandProfile"],
    }),

    getBrandProfileById: builder.query<BrandProfileFull, string>({
      query: (id) => `/brand/${id}`,
      transformResponse: (res) => unwrap<BrandProfileFull>(res),
      providesTags: (_result, _err, id) => [{ type: "BrandProfile", id }],
    }),

    // ── Hero ─────────────────────────────────────────────────────────────────

    updateBrandHero: builder.mutation<BrandProfileFull, UpdateBrandHeroPayload>({
      query: (body) => ({ url: "/brand/me/hero", method: "PATCH", body }),
      transformResponse: (res) => unwrap<BrandProfileFull>(res),
      invalidatesTags: ["BrandProfile"],
    }),

    // ── Context / Creator targeting ───────────────────────────────────────────

    updateBrandContext: builder.mutation<BrandProfileFull, UpdateBrandContextPayload>({
      query: (body) => ({ url: "/brand/me/context", method: "PATCH", body }),
      transformResponse: (res) => unwrap<BrandProfileFull>(res),
      invalidatesTags: ["BrandProfile"],
    }),

    // ── Social links ──────────────────────────────────────────────────────────

    listSocialLinks: builder.query<BrandSocialLink[], void>({
      query: () => "/brand/me/social-links",
      transformResponse: (res) => unwrap<BrandSocialLink[]>(res),
      providesTags: ["SocialLinks"],
    }),

    createSocialLink: builder.mutation<BrandSocialLink, CreateBrandSocialLinkPayload>({
      query: (body) => ({ url: "/brand/me/social-links", method: "POST", body }),
      transformResponse: (res) => unwrap<BrandSocialLink>(res),
      invalidatesTags: ["SocialLinks", "BrandProfile"],
    }),

    updateSocialLink: builder.mutation<
      BrandSocialLink,
      { id: string; payload: UpdateBrandSocialLinkPayload }
    >({
      query: ({ id, payload }) => ({
        url: `/brand/me/social-links/${id}`,
        method: "PATCH",
        body: payload,
      }),
      transformResponse: (res) => unwrap<BrandSocialLink>(res),
      invalidatesTags: ["SocialLinks", "BrandProfile"],
    }),

    deleteSocialLink: builder.mutation<{ id: string }, string>({
      query: (id) => ({ url: `/brand/me/social-links/${id}`, method: "DELETE" }),
      transformResponse: (res) => unwrap<{ id: string }>(res),
      invalidatesTags: ["SocialLinks", "BrandProfile"],
    }),

    // ── Gallery categories ─────────────────────────────────────────────────────

    listGalleryCategories: builder.query<BrandGalleryCategory[], void>({
      query: () => "/brand/me/gallery/categories",
      transformResponse: (res) => unwrap<BrandGalleryCategory[]>(res),
      providesTags: ["GalleryCategories"],
    }),

    listPublicGalleryCategories: builder.query<BrandGalleryCategory[], string>({
      query: (brandId) => `/brand/${brandId}/gallery/categories`,
      transformResponse: (res) => unwrap<BrandGalleryCategory[]>(res),
      providesTags: (_result, _err, brandId) => [{ type: "GalleryCategories", id: brandId }],
    }),

    createGalleryCategory: builder.mutation<
      BrandGalleryCategory,
      CreateBrandGalleryCategoryPayload
    >({
      query: (body) => ({
        url: "/brand/me/gallery/categories",
        method: "POST",
        body,
      }),
      transformResponse: (res) => unwrap<BrandGalleryCategory>(res),
      invalidatesTags: ["GalleryCategories"],
    }),

    updateGalleryCategory: builder.mutation<
      BrandGalleryCategory,
      { id: string; payload: UpdateBrandGalleryCategoryPayload }
    >({
      query: ({ id, payload }) => ({
        url: `/brand/me/gallery/categories/${id}`,
        method: "PATCH",
        body: payload,
      }),
      transformResponse: (res) => unwrap<BrandGalleryCategory>(res),
      invalidatesTags: ["GalleryCategories"],
    }),

    deleteGalleryCategory: builder.mutation<{ id: string }, string>({
      query: (id) => ({
        url: `/brand/me/gallery/categories/${id}`,
        method: "DELETE",
      }),
      transformResponse: (res) => unwrap<{ id: string }>(res),
      invalidatesTags: ["GalleryCategories", "GalleryItems"],
    }),

    // ── Gallery items ──────────────────────────────────────────────────────────

    listGalleryItems: builder.query<BrandGalleryItem[], string | undefined>({
      query: (categoryId) =>
        `/brand/me/gallery${categoryId ? `?categoryId=${encodeURIComponent(categoryId)}` : ""}`,
      transformResponse: (res) => unwrap<BrandGalleryItem[]>(res),
      providesTags: ["GalleryItems"],
    }),

    listPublicGalleryItems: builder.query<
      BrandGalleryItem[],
      { brandId: string; categoryId?: string }
    >({
      query: ({ brandId, categoryId }) =>
        `/brand/${brandId}/gallery${categoryId ? `?categoryId=${encodeURIComponent(categoryId)}` : ""}`,
      transformResponse: (res) => unwrap<BrandGalleryItem[]>(res),
      providesTags: (_result, _err, arg) => [{ type: "GalleryItems", id: arg.brandId }],
    }),

    createGalleryItem: builder.mutation<BrandGalleryItem, CreateBrandGalleryItemPayload>({
      query: (body) => ({ url: "/brand/me/gallery", method: "POST", body }),
      transformResponse: (res) => unwrap<BrandGalleryItem>(res),
      invalidatesTags: ["GalleryItems"],
    }),

    updateGalleryItem: builder.mutation<
      BrandGalleryItem,
      { id: string; payload: UpdateBrandGalleryItemPayload }
    >({
      query: ({ id, payload }) => ({
        url: `/brand/me/gallery/${id}`,
        method: "PATCH",
        body: payload,
      }),
      transformResponse: (res) => unwrap<BrandGalleryItem>(res),
      invalidatesTags: ["GalleryItems"],
    }),

    deleteGalleryItem: builder.mutation<{ id: string }, string>({
      query: (id) => ({ url: `/brand/me/gallery/${id}`, method: "DELETE" }),
      transformResponse: (res) => unwrap<{ id: string }>(res),
      invalidatesTags: ["GalleryItems"],
    }),
  }),
});

export const {
  useGetBrandProfileQuery,
  useGetBrandProfileByIdQuery,
  useUpdateBrandHeroMutation,
  useUpdateBrandContextMutation,
  useListSocialLinksQuery,
  useCreateSocialLinkMutation,
  useUpdateSocialLinkMutation,
  useDeleteSocialLinkMutation,
  useListGalleryCategoriesQuery,
  useListPublicGalleryCategoriesQuery,
  useCreateGalleryCategoryMutation,
  useUpdateGalleryCategoryMutation,
  useDeleteGalleryCategoryMutation,
  useListGalleryItemsQuery,
  useListPublicGalleryItemsQuery,
  useCreateGalleryItemMutation,
  useUpdateGalleryItemMutation,
  useDeleteGalleryItemMutation,
} = BrandProfileApi;
