import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

function loadDotenv() {
  const envPath = resolve(process.cwd(), ".env");
  if (!existsSync(envPath)) {
    return;
  }

  const content = readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const index = trimmed.indexOf("=");
    if (index === -1) {
      continue;
    }

    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadDotenv();

export const config = {
  useMock: process.env.RELAY_USE_MOCK !== "false",
  clientId: process.env.WEIBO_CLIENT_ID ?? "",
  appSecret: process.env.WEIBO_APP_SECRET ?? "",
  redirectUri: process.env.WEIBO_REDIRECT_URI ?? "http://localhost:8787/auth/weibo/callback",
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  host: process.env.HOST ?? "127.0.0.1",
  port: Number(process.env.PORT ?? 8787),
};

export function assertConfig() {
  if (config.useMock) {
    return;
  }

  const missing = [];
  if (!config.clientId) {
    missing.push("WEIBO_CLIENT_ID");
  }
  if (!config.appSecret) {
    missing.push("WEIBO_APP_SECRET");
  }

  if (missing.length) {
    throw new Error(`Missing required env vars: ${missing.join(", ")}`);
  }
}
