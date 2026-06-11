export type UserRole = 'admin' | 'user';
export type PostStatus = 'draft' | 'published';

export type Profile = {
  id: string;
  clerk_id: string;
  username: string | null;
  email: string;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
};

export type Post = {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  cover_image_url: string | null;
  author_id: string;
  status: PostStatus;
  tags: string[];
  created_at: string;
  updated_at: string;
  likes_count?: number;
  comments_count?: number;
};

export type Comment = {
  id: string;
  post_id: string;
  user_id: string;
  user_name: string;
  user_avatar: string | null;
  content: string;
  parent_comment_id: string | null;
  created_at: string;
  replies?: Comment[];
};

export type Like = {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
};
