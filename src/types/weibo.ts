export type TimelineTab = "home" | "hot" | "nearby" | "following";

export interface WeiboUser {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
  verified: boolean;
  description: string;
  followersCount: number;
  followingCount: number;
}

export interface WeiboPost {
  id: string;
  author: WeiboUser;
  text: string;
  images: string[];
  createdAt: string;
  source: string;
  repostsCount: number;
  commentsCount: number;
  likesCount: number;
  liked: boolean;
  category: TimelineTab;
}

export interface AuthSession {
  sessionId: string;
  authorizeUrl: string;
  expiresAt: string;
}

export type AuthSessionStatus =
  | {
      status: "pending";
    }
  | {
      status: "expired";
    }
  | {
      status: "error";
      message: string;
    }
  | {
      status: "authorized";
      user: AuthUser;
    };

export interface AuthUser extends WeiboUser {
  accessToken: string;
}

export interface ComposePayload {
  text: string;
  imagePaths?: string[];
}
