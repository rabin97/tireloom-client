import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '@/redux/store/api';

type Envelope<T> = { data: T };

export type DiscoverPostServerDto = Record<string, unknown>;

export type CreateDiscoverPostInput = {
  title: string;
  body: string;
  formatLabel: string;
  format?: string;
  typeLabel?: string;
  tone?: string;
  location?: string;
  signalActionLabel?: string;
  mediaKind?: string;
  mediaTitle?: string;
  mediaMeta?: string;
  mediaMetric?: string;
  mediaKey?: string;
  mediaUrl?: string;
  highlights?: string[];
  tags?: string[];
  modes?: string[];
};

export type CreatePresignedUploadInput = {
  fileName: string;
  contentType: string;
  contentLength: number;
  mediaKind?: string;
};

export type PresignedUploadResponse = {
  uploadUrl: string;
  publicUrl: string;
  key: string;
  method: 'PUT';
  headers: Record<string, string>;
  expiresIn: number;
  maxBytes: number;
  contentType: string;
};

export const DiscoverPostsApi = createApi({
  reducerPath: 'discoverPostsApi',
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    createPresignedUpload: builder.mutation<
      PresignedUploadResponse,
      CreatePresignedUploadInput
    >({
      query: (body) => ({
        url: '/discovery/uploads/presign',
        method: 'POST',
        body,
      }),
      transformResponse: (res: Envelope<PresignedUploadResponse>) => res.data,
    }),
    createPost: builder.mutation<DiscoverPostServerDto, CreateDiscoverPostInput>({
      query: (body) => ({
        url: '/discovery/posts',
        method: 'POST',
        body,
      }),
      transformResponse: (res: Envelope<DiscoverPostServerDto>) => res.data,
    }),
  }),
});

export const {
  useCreatePostMutation,
  useCreatePresignedUploadMutation,
} = DiscoverPostsApi;
