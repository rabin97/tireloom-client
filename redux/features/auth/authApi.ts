import {
  createApi,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { publicBaseQuery, baseQueryWithReauth } from "@/redux/store/api";
import {
  SIGNUP_DISABLED_ROLE_MESSAGE,
  isSignupRoleAllowed,
} from "@/features/auth/constants";
import type {
  SignInRequest,
  RegisterRequest,
  AuthSession,
  RegisterResult,
  CurrentUser,
  CreatorOnboardingResult,
  OrganizationOnboardingResult,
} from "./types";

type Envelope<T> = { data: T };

export const AuthApi = createApi({
  reducerPath: "authApi",
  baseQuery: publicBaseQuery,
  endpoints: (builder) => ({
    signIn: builder.mutation<AuthSession, SignInRequest>({
      query: (credentials) => ({
        url: "/auth/sign-in",
        method: "POST",
        body: credentials,
      }),
    }),
    register: builder.mutation<RegisterResult, RegisterRequest>({
      async queryFn(data, _api, _extraOptions, baseQuery) {
        if (!isSignupRoleAllowed(data.systemRole)) {
          return {
            error: {
              status: 403,
              data: {
                message: SIGNUP_DISABLED_ROLE_MESSAGE,
                errors: {
                  systemRole: SIGNUP_DISABLED_ROLE_MESSAGE,
                },
              },
            } satisfies FetchBaseQueryError,
          };
        }

        const result = await baseQuery({
          url: "/user/register",
          method: "POST",
          body: data,
        });

        if (result.error) {
          return { error: result.error as FetchBaseQueryError };
        }

        return {
          data: (result.data as Envelope<RegisterResult>).data,
        };
      },
    }),
  }),
});

export const UserApi = createApi({
  reducerPath: "userApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["CurrentUser"],
  endpoints: (builder) => ({
    getCurrentUser: builder.query<CurrentUser, void>({
      query: () => "/user/me",
      providesTags: ["CurrentUser"],
      transformResponse: (res: Envelope<CurrentUser>) => res.data,
    }),
    signOut: builder.mutation<void, void>({
      query: () => ({
        url: "/auth/sign-out",
        method: "POST",
      }),
    }),
    onboardCreator: builder.mutation<
      CreatorOnboardingResult,
      Record<string, unknown>
    >({
      query: (payload) => ({
        url: "/user/onboard/creator",
        method: "PUT",
        body: payload,
      }),
      transformResponse: (res: Envelope<CreatorOnboardingResult>) => res.data,
      invalidatesTags: ["CurrentUser"],
    }),
    onboardBrand: builder.mutation<
      OrganizationOnboardingResult,
      Record<string, unknown>
    >({
      query: (payload) => ({
        url: "/user/onboard/brand",
        method: "PUT",
        body: payload,
      }),
      transformResponse: (res: Envelope<OrganizationOnboardingResult>) =>
        res.data,
      invalidatesTags: ["CurrentUser"],
    }),
    onboardAgency: builder.mutation<
      OrganizationOnboardingResult,
      Record<string, unknown>
    >({
      query: (payload) => ({
        url: "/user/onboard/agency",
        method: "PUT",
        body: payload,
      }),
      transformResponse: (res: Envelope<OrganizationOnboardingResult>) =>
        res.data,
      invalidatesTags: ["CurrentUser"],
    }),
  }),
});

export const {
  useSignInMutation,
  useRegisterMutation,
} = AuthApi;

export const {
  useGetCurrentUserQuery,
  useLazyGetCurrentUserQuery,
  useOnboardCreatorMutation,
  useOnboardBrandMutation,
  useOnboardAgencyMutation,
  useSignOutMutation
} = UserApi;
