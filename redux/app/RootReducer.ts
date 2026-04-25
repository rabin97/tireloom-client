import { combineReducers } from '@reduxjs/toolkit';
import { AuthApi, UserApi } from '../features/auth/authApi';
import { DiscoverCommentsApi } from '../features/discover/commentsApi';
import { DiscoverPostsApi } from '../features/discover/postsApi';
import { SocialApi } from '../features/social/socialApi';
import authReducer from '../features/auth/authSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  [AuthApi.reducerPath]: AuthApi.reducer,
  [UserApi.reducerPath]: UserApi.reducer,
  [DiscoverCommentsApi.reducerPath]: DiscoverCommentsApi.reducer,
  [DiscoverPostsApi.reducerPath]: DiscoverPostsApi.reducer,
  [SocialApi.reducerPath]: SocialApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
