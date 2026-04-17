import { combineReducers } from '@reduxjs/toolkit';
import { AuthApi, UserApi } from '../features/auth/authApi';
import authReducer from '../features/auth/authSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  [AuthApi.reducerPath]: AuthApi.reducer,
  [UserApi.reducerPath]: UserApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
