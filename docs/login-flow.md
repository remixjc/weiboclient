# 扫码登录流程

桌面客户端不保存微博 `app_secret`，真实授权需要一个 OAuth Relay 服务。

## 流程

1. 客户端调用 `POST /auth/sessions`。
2. Relay 创建一次性 `sessionId`，返回微博 OAuth 授权地址。
3. 客户端把授权地址生成二维码。
4. 用户用微博 App 扫码，在微博授权页确认。
5. 微博回调 Relay 的 `/auth/weibo/callback`。
6. Relay 使用授权码换取 access token。
7. 客户端轮询或订阅 `GET /auth/sessions/:id`。
8. 客户端拿到登录结果后，把 token 存入系统安全存储。

## 接口约定

```http
POST /auth/sessions
```

```json
{
  "sessionId": "uuid",
  "authorizeUrl": "https://api.weibo.com/oauth2/authorize?...",
  "expiresAt": "2026-06-30T12:00:00.000Z"
}
```

```http
GET /auth/sessions/:id
```

```json
{
  "status": "pending"
}
```

或：

```json
{
  "status": "authorized",
  "user": {
    "id": "123",
    "name": "微博用户",
    "accessToken": "token"
  }
}
```

## 安全要求

- `WEIBO_APP_SECRET` 只允许存在于 Relay 服务端。
- 登录会话必须短期有效，建议 5 分钟。
- access token 不应写入前端日志。
- 桌面端后续应使用系统 Keychain / Credential Manager 存储 token。
