import type { AuthSession, AuthSessionStatus, AuthUser, ComposePayload, TimelineTab, WeiboPost } from "../types/weibo";
import { currentUser, mockPosts } from "./mockData";

const useMock = import.meta.env.VITE_USE_MOCK !== "false";
const relayUrl = import.meta.env.VITE_WEIBO_RELAY_URL ?? "http://localhost:8787";

let posts = [...mockPosts];

const wait = (ms = 350) => new Promise((resolve) => window.setTimeout(resolve, ms));

function getStoredUser(): AuthUser | null {
  const rawUser = localStorage.getItem("weiboclient.user");
  return rawUser ? (JSON.parse(rawUser) as AuthUser) : null;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const user = getStoredUser();
  const response = await fetch(`${relayUrl}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(user?.accessToken ? { Authorization: `Bearer ${user.accessToken}` } : {}),
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const text = await response.text();
    let message = `Request failed: ${response.status}`;
    try {
      const body = text ? (JSON.parse(text) as { error?: string; message?: string }) : {};
      message = body.message ?? body.error ?? message;
    } catch {
      message = text || message;
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export const weiboClient = {
  async createAuthSession(): Promise<AuthSession> {
    if (useMock) {
      await wait();
      return {
        sessionId: crypto.randomUUID(),
        authorizeUrl: "https://open.weibo.com/oauth2/authorize?mock=true&client_id=weiboclient",
        expiresAt: new Date(Date.now() + 1000 * 60 * 5).toISOString(),
      };
    }

    return request<AuthSession>("/auth/sessions", { method: "POST" });
  },

  async completeMockLogin(): Promise<AuthUser> {
    await wait(500);
    return currentUser;
  },

  async getAuthSessionStatus(sessionId: string): Promise<AuthSessionStatus> {
    if (useMock) {
      return { status: "authorized", user: currentUser };
    }

    return request<AuthSessionStatus>(`/auth/sessions/${sessionId}`);
  },

  async getMe(): Promise<AuthUser | null> {
    const storedUser = getStoredUser();
    if (useMock) {
      await wait(200);
      return storedUser;
    }

    return storedUser;
  },

  async getTimeline(tab: TimelineTab): Promise<WeiboPost[]> {
    if (useMock) {
      await wait();
      if (tab === "home") {
        return posts;
      }

      return posts.filter((post) => post.category === tab || post.category === "home");
    }

    return request<WeiboPost[]>(`/timeline?tab=${tab}`);
  },

  async compose(payload: ComposePayload): Promise<WeiboPost> {
    if (useMock) {
      await wait(450);
      const post: WeiboPost = {
        id: crypto.randomUUID(),
        author: currentUser,
        text: payload.text,
        images: [],
        createdAt: new Date().toISOString(),
        source: "weiboclient",
        repostsCount: 0,
        commentsCount: 0,
        likesCount: 0,
        liked: false,
        category: "home",
      };
      posts = [post, ...posts];
      return post;
    }

    return request<WeiboPost>("/statuses", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
