import type { ContentData } from './content';

export type Post = {
  id: number;
  content_reference: ContentData;
  title: string;
  content: string;
  user_username: string;
  likes_count: number;
  comments_count: number;
  user_has_liked: boolean;
  created_at: string;
  updated_at: string;
};

export type Comment = {
  id: number;
  post_id: number;
  user_username: string;
  content: string;
  created_at: string;
  updated_at: string;
};
