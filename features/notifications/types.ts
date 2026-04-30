export type ApiNotification = {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string | null;
  actionUrl: string | null;
  metadata: Record<string, unknown> | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
};
