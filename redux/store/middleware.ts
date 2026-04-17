import type { Middleware } from '@reduxjs/toolkit';
import { AuthApi, UserApi } from '../features/auth/authApi';

export const apiMiddlewares: Middleware[] = [
  AuthApi.middleware,
  UserApi.middleware,
];
