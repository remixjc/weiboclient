# weiboclient 微博客户端

一个开源、跨平台的微博桌面客户端，目标支持 macOS 和 Windows。

## 当前版本

第一版先完成客户端骨架和核心体验：

- 扫码登录流程 UI
- 首页信息流
- 发微博
- 评论、转发、点赞入口
- 用户资料侧栏
- 本地 mock 数据模式
- Tauri 2 桌面外壳
- OAuth Relay 服务接口约定

真实微博登录与 API 调用需要在微博开放平台创建应用，并配置后端 relay 服务保存 `app_secret`。

## 技术栈

- Tauri 2
- React
- TypeScript
- Vite
- TanStack Query
- Zustand

## 本地开发

当前项目要求：

- Node.js 20+
- Rust stable
- macOS 开发 Tauri 需要 Xcode Command Line Tools
- Windows 开发 Tauri 需要 Microsoft C++ Build Tools / WebView2

macOS 安装桌面端依赖：

```bash
xcode-select --install
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"
```

如果 Cargo 下载 crates.io 很慢，项目已内置 `.cargo/config.toml` 使用中科大镜像。也可以临时设置：

```bash
export CARGO_REGISTRIES_CRATES_IO_PROTOCOL=sparse
```

检查桌面端依赖：

```bash
pnpm run check:desktop
```

```bash
pnpm install
pnpm run dev
```

首次成功安装后会生成 `pnpm-lock.yaml`，建议提交到仓库以固定依赖版本。

启动 Tauri 桌面端：

```bash
pnpm run check:desktop
pnpm run tauri:dev
```

## 环境变量

复制 `.env.example` 为 `.env.local`：

```bash
cp .env.example .env.local
```

默认 `VITE_USE_MOCK=true`，无需后端即可体验界面。

## 真实微博授权

启动 OAuth Relay：

```bash
cd relay-server
cp .env.example .env
```

默认 Relay mock 模式不需要微博开放平台密钥，可以先跑通端到端流程。回到仓库根目录启动：

```bash
pnpm run relay:dev
```

真实微博模式需要在 `relay-server/.env` 中设置：

```bash
RELAY_USE_MOCK=false
WEIBO_CLIENT_ID=你的 App Key
WEIBO_APP_SECRET=你的 App Secret
WEIBO_REDIRECT_URI=http://localhost:8787/auth/weibo/callback
```

客户端 `.env.local` 设置：

```bash
VITE_USE_MOCK=false
VITE_WEIBO_RELAY_URL=http://localhost:8787
```

然后启动前端或 Tauri：

```bash
pnpm run dev
pnpm run tauri:dev
```

## 合规说明

本项目只计划接入微博开放平台公开授权和公开 API，不实现抓包、模拟移动端私有接口或绕过授权的功能。
