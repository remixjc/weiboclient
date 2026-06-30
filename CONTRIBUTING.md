# 贡献指南

欢迎贡献代码、文档、设计和问题反馈。

## 开发流程

1. Fork 仓库并创建分支。
2. 运行 `pnpm install`。
3. 使用 `pnpm run dev` 开发前端。
4. 使用 `pnpm run tauri:dev` 验证桌面端。
5. 提交 PR 前运行 `pnpm run lint` 和 `pnpm run build`。

## 代码约定

- 使用 TypeScript。
- 新功能优先放在 `src/features` 下。
- API 调用通过 `src/api` 封装。
- 不提交任何真实 token、密钥或私有接口代码。
