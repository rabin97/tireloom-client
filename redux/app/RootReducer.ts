import { combineReducers } from "@reduxjs/toolkit";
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
import authReducer from "../features/auth/authSlice";

const rootReducer = combineReducers({
  auth: authReducer,
  [AuthApi.reducerPath]: AuthApi.reducer,
  [UserApi.reducerPath]: UserApi.reducer,
  [DiscoverCommentsApi.reducerPath]: DiscoverCommentsApi.reducer,
  [DiscoverPostsApi.reducerPath]: DiscoverPostsApi.reducer,
  [InboxApi.reducerPath]: InboxApi.reducer,
  [NotificationsApi.reducerPath]: NotificationsApi.reducer,
  [SocialApi.reducerPath]: SocialApi.reducer,
  [CampaignApi.reducerPath]: CampaignApi.reducer,
  [OfferApi.reducerPath]: OfferApi.reducer,
  [WorkspaceApi.reducerPath]: WorkspaceApi.reducer,
  [ShortlistApi.reducerPath]: ShortlistApi.reducer,
  [SubscriptionApi.reducerPath]: SubscriptionApi.reducer,
  [SubscriptionPlansApi.reducerPath]: SubscriptionPlansApi.reducer,
  [BrandProfileApi.reducerPath]: BrandProfileApi.reducer,
  [SearchApi.reducerPath]: SearchApi.reducer,
  [HashtagsApi.reducerPath]: HashtagsApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
