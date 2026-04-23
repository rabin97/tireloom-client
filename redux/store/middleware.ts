import type { Middleware } from '@reduxjs/toolkit';
import { AuthApi, UserApi } from '../features/auth/authApi';
import { DiscoverCommentsApi } from '../features/discover/commentsApi';
import { SocialApi } from '../features/social/socialApi';

export const apiMiddlewares: Middleware[] = [
  AuthApi.middleware,
  UserApi.middleware,
  DiscoverCommentsApi.middleware,
  SocialApi.middleware,
];
