import type { AppDispatch } from "@/redux/app/store";
import { AuthApi, UserApi } from "@/redux/features/auth/authApi";
import { clearAuthState } from "@/redux/features/auth/authSlice";
import { CampaignApi } from "@/redux/features/campaigns/campaignApi";
import { DiscoverCommentsApi } from "@/redux/features/discover/commentsApi";
import { DiscoverPostsApi } from "@/redux/features/discover/postsApi";
import { InboxApi } from "@/redux/features/inbox/inboxApi";
import { SocialApi } from "@/redux/features/social/socialApi";

export function resetSessionScopedState(dispatch: AppDispatch) {
  dispatch(clearAuthState());
  dispatch(AuthApi.util.resetApiState());
  dispatch(UserApi.util.resetApiState());
  dispatch(DiscoverCommentsApi.util.resetApiState());
  dispatch(DiscoverPostsApi.util.resetApiState());
  dispatch(InboxApi.util.resetApiState());
  dispatch(SocialApi.util.resetApiState());
  dispatch(CampaignApi.util.resetApiState());
}
