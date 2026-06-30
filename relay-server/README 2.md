# weiboclient OAuth Relay

这个目录预留给微博 OAuth Relay 服务。它负责保存微博开放平台密钥，并把扫码登录结果安全地交给桌面客户端。

第一版客户端已经定义了接口约定，详见 `../docs/login-flow.md`。

## 环境变量

```bash
WEIBO_CLIENT_ID=
WEIBO_APP_SECRET=
WEIBO_REDIRECT_URI=
PORT=8787
```

## 后续实现建议

- Hono / Fastify
- Redis 或 SQLite 保存短期登录会话
- 会话 5 分钟过期
- token 只返回给创建该会话的客户端
