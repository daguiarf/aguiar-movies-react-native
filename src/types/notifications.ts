export type NotificationType = 'like' | 'comment';

export type Notification = {
  id: number;
  notification_type: NotificationType;
  message: string;
  sender_username: string;
  post_id: number;
  post_title: string;
  is_read: boolean;
  created_at: string;
};

export type NotificationCount = {
  total: number;
  unread: number;
};
