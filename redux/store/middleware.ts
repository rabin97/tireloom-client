import type { Middleware } from '@reduxjs/toolkit';
import { AuthApi, UserApi } from '../features/auth/authApi';
import { DiscoverCommentsApi } from '../features/discover/commentsApi';
import { DiscoverPostsApi } from '../features/discover/postsApi';
import { SocialApi } from '../features/social/socialApi';
import { CampaignApi } from '../features/campaigns/campaignApi';

export const apiMiddlewares: Middleware[] = [
  AuthApi.middleware,
  UserApi.middleware,
  DiscoverCommentsApi.middleware,
  DiscoverPostsApi.middleware,
  SocialApi.middleware,
  CampaignApi.middleware,
];
