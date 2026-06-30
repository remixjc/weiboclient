const mockUser = {
  id: "relay_mock_user",
  name: "Relay 开发用户",
  handle: "relay_dev",
  avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80",
  verified: true,
  description: "通过 OAuth Relay mock 模式登录的开发账号。",
  followersCount: 2048,
  followingCount: 128,
  accessToken: "relay_mock_access_token",
};

let posts = [
  {
    id: "relay_p1",
    author: mockUser,
    text: "Relay mock 模式已经启动。填入微博开放平台配置并设置 RELAY_USE_MOCK=false 后，就会切到真实 OAuth 和微博 API。",
    images: [],
    createdAt: new Date().toISOString(),
    source: "weiboclient relay",
    repostsCount: 0,
    commentsCount: 0,
    likesCount: 12,
    liked: false,
    category: "home",
  },
];

export function getMockUser() {
  return mockUser;
}

export function getMockTimeline() {
  return posts;
}

export function createMockStatus(payload) {
  const post = {
    id: crypto.randomUUID(),
    author: mockUser,
    text: payload.text,
    images: [],
    createdAt: new Date().toISOString(),
    source: "weiboclient relay",
    repostsCount: 0,
    commentsCount: 0,
    likesCount: 0,
    liked: false,
    category: "home",
  };
  posts = [post, ...posts];
  return post;
}
