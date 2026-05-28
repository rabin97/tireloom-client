import type { Middleware } from "@reduxjs/toolkit";
import { AuthApi, UserApi } from "../features/auth/authApi";
import { DiscoverCommentsApi } from "../features/discover/commentsApi";
import { DiscoverPostsApi } from "../features/discover/postsApi";
import { InboxApi } from "../features/inbox/inboxApi";
import { NotificationsApi } from "../features/notifications/notificationsApi";
import { SocialApi } from "../features/social/socialApi";
import { CampaignApi } from "../features/campaigns/campaignApi";
import { OfferApi } from "../features/offers/offerApi";
import { WorkspaceApi } from "../features/workspace/workspaceApi";
import { ShortlistApi } from "../features/shortlist/shortlistApi";
import {
  SubscriptionApi,
  SubscriptionPlansApi,
} from "../features/subscription/subscriptionApi";
import { BrandProfileApi } from "../features/brand/brandProfileApi";
import { SearchApi } from "../features/search/searchApi";
import { HashtagsApi } from "../features/hashtags/hashtagsApi";

export const apiMiddlewares: Middleware[] = [
  AuthApi.middleware,
  UserApi.middleware,
  DiscoverCommentsApi.middleware,
  DiscoverPostsApi.middleware,
  InboxApi.middleware,
  NotificationsApi.middleware,
  SocialApi.middleware,
  CampaignApi.middleware,
  OfferApi.middleware,
  WorkspaceApi.middleware,
  ShortlistApi.middleware,
  SubscriptionApi.middleware,
  SubscriptionPlansApi.middleware,
  BrandProfileApi.middleware,
  SearchApi.middleware,
  HashtagsApi.middleware,
];
