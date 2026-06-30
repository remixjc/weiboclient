import { config } from "./config.js";

const oauthBaseUrl = "https://api.weibo.com/oauth2";
const apiBaseUrl = "https://api.weibo.com/2";

function compactNumber(value) {
  return typeof value === "number" ? value : Number(value ?? 0);
}

function normalizeUser(user, accessToken = "") {
  return {
    id: String(user.idstr ?? user.id ?? ""),
    name: user.screen_name ?? user.name ?? "微博用户",
    handle: user.domain || user.profile_url || String(user.idstr ?? user.id ?? ""),
    avatarUrl: user.avatar_large || user.profile_image_url || "",
    verified: Boolean(user.verified),
    description: user.description ?? "",
    followersCount: compactNumber(user.followers_count),
    followingCount: compactNumber(user.friends_count),
    accessToken,
  };
}

function normalizePost(status) {
  return {
    id: String(status.idstr ?? status.id ?? ""),
    author: normalizeUser(status.user ?? {}),
    text: status.text ?? "",
    images: Array.isArray(status.pic_urls) ? status.pic_urls.map((item) => item.thumbnail_pic).filter(Boolean) : [],
    createdAt: status.created_at ? new Date(status.created_at).toISOString() : new Date().toISOString(),
    source: String(status.source ?? "").replace(/<[^>]*>/g, "") || "微博",
    repostsCount: compactNumber(status.reposts_count),
    commentsCount: compactNumber(status.comments_count),
    likesCount: compactNumber(status.attitudes_count),
    liked: false,
    category: "home",
  };
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const text = await response.text();
  const body = text ? JSON.parse(text) : {};

  if (!response.ok || body.error_code) {
    const message = body.error || body.error_description || `Weibo API failed: ${response.status}`;
    throw new Error(message);
  }

  return body;
}

export function buildAuthorizeUrl(sessionId) {
  const url = new URL(`${oauthBaseUrl}/authorize`);
  url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("redirect_uri", config.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("state", sessionId);
  return url.toString();
}

export async function exchangeCodeForUser(code) {
  const params = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.appSecret,
    grant_type: "authorization_code",
    redirect_uri: config.redirectUri,
    code,
  });

  const token = await requestJson(`${oauthBaseUrl}/access_token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  const user = await requestJson(`${apiBaseUrl}/users/show.json?access_token=${encodeURIComponent(token.access_token)}&uid=${encodeURIComponent(token.uid)}`);
  return normalizeUser(user, token.access_token);
}

export async function fetchTimeline(accessToken, tab) {
  const endpoint = tab === "hot" ? "statuses/public_timeline.json" : "statuses/home_timeline.json";
  const url = `${apiBaseUrl}/${endpoint}?access_token=${encodeURIComponent(accessToken)}&count=30`;
  const body = await requestJson(url);
  return Array.isArray(body.statuses) ? body.statuses.map(normalizePost) : [];
}

export async function createStatus(accessToken, payload) {
  const params = new URLSearchParams({
    access_token: accessToken,
    status: payload.text,
  });

  const body = await requestJson(`${apiBaseUrl}/statuses/update.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  return normalizePost(body);
}
