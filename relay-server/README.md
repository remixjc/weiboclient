# weiboclient OAuth Relay

微博 OAuth Relay 服务负责保存微博开放平台密钥，并把扫码登录结果安全地交给桌面客户端。

## 启动

```bash
cd relay-server
cp .env.example .env
```

默认是 Relay mock 模式，不需要微博开放平台密钥，可以先跑通客户端登录、时间线和发布流程。

如需切到真实微博开放平台，设置 `RELAY_USE_MOCK=false` 并填入应用信息：

```bash
RELAY_USE_MOCK=false
WEIBO_CLIENT_ID=
WEIBO_APP_SECRET=
WEIBO_REDIRECT_URI=http://localhost:8787/auth/weibo/callback
CLIENT_ORIGIN=http://localhost:5173
PORT=8787
```

启动：

```bash
pnpm run relay:dev
```

浏览器访问 `http://localhost:8787/` 会显示 Relay 状态页。真正的客户端界面在 Vite/Tauri 前端中，默认是 `http://localhost:5173`。

客户端 `.env.local`：

```bash
VITE_USE_MOCK=false
VITE_WEIBO_RELAY_URL=http://localhost:8787
```

## 接口

- `POST /auth/sessions` 创建授权会话
- `GET /health` 健康检查
- `GET /auth/sessions/:id` 查询授权状态
- `GET /auth/weibo/callback` 微博 OAuth 回调
- `GET /timeline?tab=home` 获取时间线
- `POST /statuses` 发布微博

## 说明

当前实现使用内存保存短期授权会话，适合本地开发和单实例部署。正式部署建议换成 Redis 或 SQLite。

`RELAY_USE_MOCK=true` 时，二维码内容会指向本地 mock 回调地址。用浏览器打开该地址即可完成授权。
