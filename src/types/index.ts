export interface User {
  id: string;
  user_name: string;
  email: string;
  avatar_url?: string | null;
  banner_url?: string | null;
  _count?: {
    followers: number;
    following: number;
    posts: number;
  };
}

export interface Post {
  id: string;
  content: string;
  image_url?: string | null;
  created_at: string;
  user_id: string;
  author: {
    id: string;
    user_name: string;
    avatar_url?: string | null;
  };
  parent_id?: string | null;
  _count?: {
    likes: number;
    reposts: number;
    replies: number;
  };
}

export interface Notification {
  id: string;
  type: 'LIKE' | 'REPOST' | 'COMMENT' | 'FOLLOW';
  read: boolean;
  created_at: string;
  actor: {
    id: string;
    user_name: string;
    avatar_url?: string | null;
  };
  post?: {
    id: string;
    content: string;
  } | null;
}

export interface TrendingTopic {
  tag: string;
  count: number;
}

export interface DirectMessage {
  id: string;
  conversation_id: string;
  content?: string | null;
  sender_id: string;
  created_at: string;
  read: boolean;
  sender: {
    id: string;
    user_name: string;
    avatar_url?: string | null;
  };
  post?: {
    id: string;
    content: string;
    image_url?: string | null;
    author: { id: string; user_name: string; avatar_url?: string | null };
  } | null;
}

export interface Conversation {
  id: string;
  other_user: { id: string; user_name: string; avatar_url?: string | null };
  last_message?: DirectMessage | null;
  unread_count: number;
}

export interface AuthPayload {
  sub: string;
  email: string;
  user_name: string;
  iat: number;
  exp: number;
}
