import { createApi } from '@reduxjs/toolkit/query/react';
import { publicBaseQuery, baseQueryWithReauth } from '@/redux/store/api';
import type {
  SignInRequest,
  RegisterRequest,
  AuthSession,
  RegisterResult,
  CurrentUser,
  CreatorOnboardingResult,
  OrganizationOnboardingResult,
} from './types';

type Envelope<T> = { data: T };

export const AuthApi = createApi({
  reducerPath: 'authApi',
  baseQuery: publicBaseQuery,
  endpoints: (builder) => ({
    signIn: builder.mutation<AuthSession, SignInRequest>({
      query: (credentials) => ({
        url: '/auth/sign-in',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation<RegisterResult, RegisterRequest>({
      query: (data) => ({
        url: '/user/register',
        method: 'POST',
        body: data,
      }),
      transformResponse: (res: Envelope<RegisterResult>) => res.data,
    }),
  }),
});

export const UserApi = createApi({
  reducerPath: 'userApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['CurrentUser'],
  keepUnusedDataFor: 600,
  endpoints: (builder) => ({
    getCurrentUser: builder.query<CurrentUser, void>({
      query: () => '/user/me',
      providesTags: ['CurrentUser'],
      transformResponse: (res: Envelope<CurrentUser>) => res.data,
    }),
    onboardCreator: builder.mutation<CreatorOnboardingResult, Record<string, unknown>>({
      query: (payload) => ({
        url: '/user/onboard/creator',
        method: 'PUT',
        body: payload,
      }),
      transformResponse: (res: Envelope<CreatorOnboardingResult>) => res.data,
      invalidatesTags: ['CurrentUser'],
    }),
    onboardBrand: builder.mutation<OrganizationOnboardingResult, Record<string, unknown>>({
      query: (payload) => ({
        url: '/user/onboard/brand',
        method: 'PUT',
        body: payload,
      }),
      transformResponse: (res: Envelope<OrganizationOnboardingResult>) => res.data,
      invalidatesTags: ['CurrentUser'],
    }),
    onboardAgency: builder.mutation<OrganizationOnboardingResult, Record<string, unknown>>({
      query: (payload) => ({
        url: '/user/onboard/agency',
        method: 'PUT',
        body: payload,
      }),
      transformResponse: (res: Envelope<OrganizationOnboardingResult>) => res.data,
      invalidatesTags: ['CurrentUser'],
    }),
  }),
});

export const { useSignInMutation, useRegisterMutation } = AuthApi;

export const {
  useGetCurrentUserQuery,
  useLazyGetCurrentUserQuery,
  useOnboardCreatorMutation,
  useOnboardBrandMutation,
  useOnboardAgencyMutation,
} = UserApi;
