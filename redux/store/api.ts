import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { deleteSessionSafe, getSessionSafe, refreshSessionWithTokens } from '@/lib/session';
import { clearTokens, setTokens } from '@/redux/features/auth/authSlice';
import type { AuthSession, ApiEnvelope, CurrentUser } from '@/features/auth/types';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000/api/v1';

type StateWithAuth = { auth?: { accessToken?: string | null; refreshToken?: string | null } };

const baseApiQuery = fetchBaseQuery({
  baseUrl: API_BASE,
  credentials: 'include',
  prepareHeaders: async (headers, { getState }) => {
    const state = getState() as StateWithAuth;
    let accessToken = state.auth?.accessToken ?? null;

    if (!accessToken) {
      const session = await getSessionSafe();
      accessToken = session?.accessToken ?? null;
    }

    if (accessToken) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }

    headers.set('Content-Type', 'application/json');
    headers.set('X-Requested-With', 'XMLHttpRequest');

    return headers;
  },
});

export const publicBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE,
});

export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseApiQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    const state = api.getState() as StateWithAuth;
    let refreshToken = state.auth?.refreshToken ?? null;

    if (!refreshToken) {
      const session = await getSessionSafe();
      refreshToken = session?.refreshToken ?? null;
    }

    if (!refreshToken) {
      api.dispatch(clearTokens());
      await deleteSessionSafe();
      return result;
    }

    const refreshResult = await baseApiQuery(
      {
        url: '/auth/refresh',
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      },
      api,
      extraOptions
    );

    if (refreshResult.data) {
      const data = refreshResult.data as AuthSession;

      api.dispatch(setTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      }));

      const meResult = await baseApiQuery('/user/me', api, extraOptions);
      const user = (meResult.data as ApiEnvelope<CurrentUser> | undefined)?.data;

      if (!user) {
        api.dispatch(clearTokens());
        await deleteSessionSafe();
        return result;
      }

      await refreshSessionWithTokens({
        user,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });

      result = await baseApiQuery(args, api, extraOptions);
    } else {
      api.dispatch(clearTokens());
      await deleteSessionSafe();
    }
  }

  return result;
};
