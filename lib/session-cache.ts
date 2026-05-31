import type { AuthUser } from "@/features/auth/types";

export type RefreshRecord = {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
  timestamp: number;
};

export const recentRefreshes = new Map<string, RefreshRecord>();
