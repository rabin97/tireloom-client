import { combineReducers } from '@reduxjs/toolkit';
import { AuthApi, UserApi } from '../features/auth/authApi';
import { DiscoverCommentsApi } from '../features/discover/commentsApi';
import authReducer from '../features/auth/authSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  [AuthApi.reducerPath]: AuthApi.reducer,
  [UserApi.reducerPath]: UserApi.reducer,
  [DiscoverCommentsApi.reducerPath]: DiscoverCommentsApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
