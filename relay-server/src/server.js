import { createServer } from "node:http";
import { assertConfig, config } from "./config.js";
import { authorizeSession, cleanupSessions, createSession, failSession, getSession } from "./sessionStore.js";
import { createMockStatus, getMockTimeline, getMockUser } from "./mockWeibo.js";
import { buildAuthorizeUrl, createStatus, exchangeCodeForUser, fetchTimeline } from "./weiboApi.js";

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": config.clientOrigin,
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  });
  response.end(JSON.stringify(body));
}

function sendHtml(response, statusCode, body) {
  response.writeHead(statusCode, {
    "Content-Type": "text/html; charset=utf-8",
  });
  response.end(body);
}

function renderHomePage() {
  const mode = config.useMock ? "mock" : "weibo";
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>weiboclient relay</title>
    <style>
      body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #f6f8fb; color: #18212f; }
      main { max-width: 720px; margin: 10vh auto; padding: 0 24px; }
      section { border: 1px solid #dfe5ef; border-radius: 8px; background: white; padding: 24px; box-shadow: 0 12px 30px rgba(15, 23, 42, 0.06); }
      h1 { margin: 0 0 8px; font-size: 28px; }
      p { color: #536174; line-height: 1.7; }
      code { background: #f1f5f9; border-radius: 6px; padding: 2px 6px; }
      ul { padding-left: 20px; line-height: 1.9; }
      a { color: #d63f36; text-decoration: none; }
    </style>
  </head>
  <body>
    <main>
      <section>
        <h1>weiboclient relay</h1>
        <p>Relay 服务正在运行，当前模式：<code>${mode}</code>。</p>
        <ul>
          <li><a href="/health">/health</a> 健康检查</li>
          <li><code>POST /auth/sessions</code> 创建扫码授权会话</li>
          <li><code>GET /auth/sessions/:id</code> 查询授权状态</li>
          <li><code>GET /timeline?tab=home</code> 获取时间线，需要客户端 token</li>
          <li><code>POST /statuses</code> 发布微博，需要客户端 token</li>
        </ul>
        <p>请打开客户端前端 <a href="${config.clientOrigin}">${config.clientOrigin}</a> 使用登录流程。</p>
      </section>
    </main>
  </body>
</html>`;
}

function getBearerToken(request) {
  const authorization = request.headers.authorization ?? "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match?.[1] ?? "";
}

function buildMockAuthorizeUrl(sessionId) {
  return `http://${config.host}:${config.port}/auth/mock/callback?state=${encodeURIComponent(sessionId)}`;
}

async function readJson(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

async function route(request, response) {
  const url = new URL(request.url ?? "/", `http://${request.headers.host}`);

  if (request.method === "OPTIONS") {
    sendJson(response, 204, {});
    return;
  }

  if (request.method === "GET" && url.pathname === "/") {
    sendHtml(response, 200, renderHomePage());
    return;
  }

  if (request.method === "GET" && url.pathname === "/health") {
    sendJson(response, 200, { ok: true, mode: config.useMock ? "mock" : "weibo" });
    return;
  }

  if (request.method === "POST" && url.pathname === "/auth/sessions") {
    const session = createSession(config.useMock ? buildMockAuthorizeUrl : buildAuthorizeUrl);
    sendJson(response, 200, session);
    return;
  }

  if (request.method === "GET" && url.pathname.startsWith("/auth/sessions/")) {
    const sessionId = url.pathname.split("/").pop();
    const session = sessionId ? getSession(sessionId) : null;
    if (!session) {
      sendJson(response, 404, { status: "error", message: "登录会话不存在" });
      return;
    }

    if (session.status === "authorized") {
      sendJson(response, 200, { status: "authorized", user: session.user });
      return;
    }
    if (session.status === "expired") {
      sendJson(response, 200, { status: "expired" });
      return;
    }
    if (session.status === "error") {
      sendJson(response, 200, { status: "error", message: session.message });
      return;
    }

    sendJson(response, 200, { status: "pending" });
    return;
  }

  if (request.method === "GET" && url.pathname === "/auth/weibo/callback") {
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code || !state) {
      sendHtml(response, 400, "<h1>授权失败</h1><p>缺少 code 或 state。</p>");
      return;
    }

    try {
      const user = await exchangeCodeForUser(code);
      authorizeSession(state, user);
      sendHtml(response, 200, "<h1>授权成功</h1><p>可以回到 weiboclient 继续使用。</p>");
    } catch (error) {
      failSession(state, error instanceof Error ? error.message : "微博授权失败");
      sendHtml(response, 500, "<h1>授权失败</h1><p>请回到客户端重试。</p>");
    }
    return;
  }

  if (request.method === "GET" && url.pathname === "/auth/mock/callback") {
    const state = url.searchParams.get("state");
    if (!state) {
      sendHtml(response, 400, "<h1>授权失败</h1><p>缺少 state。</p>");
      return;
    }

    authorizeSession(state, getMockUser());
    sendHtml(response, 200, "<h1>Mock 授权成功</h1><p>可以回到 weiboclient 继续使用。</p>");
    return;
  }

  if (request.method === "GET" && url.pathname === "/timeline") {
    const accessToken = getBearerToken(request);
    if (!accessToken) {
      sendJson(response, 401, { error: "Missing access token" });
      return;
    }

    const timeline = config.useMock ? getMockTimeline() : await fetchTimeline(accessToken, url.searchParams.get("tab") ?? "home");
    sendJson(response, 200, timeline);
    return;
  }

  if (request.method === "POST" && url.pathname === "/statuses") {
    const accessToken = getBearerToken(request);
    if (!accessToken) {
      sendJson(response, 401, { error: "Missing access token" });
      return;
    }

    const payload = await readJson(request);
    const post = config.useMock ? createMockStatus(payload) : await createStatus(accessToken, payload);
    sendJson(response, 200, post);
    return;
  }

  sendJson(response, 404, { error: "Not found" });
}

assertConfig();
setInterval(cleanupSessions, 60_000).unref();

createServer((request, response) => {
  route(request, response).catch((error) => {
    sendJson(response, 500, {
      error: error instanceof Error ? error.message : "Internal server error",
    });
  });
}).listen(config.port, config.host, () => {
  console.log(`weiboclient relay listening on http://${config.host}:${config.port} (${config.useMock ? "mock" : "weibo"} mode)`);
});
