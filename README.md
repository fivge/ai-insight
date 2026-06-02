# AI Insight (Bun Workspace)

Bun Workspace monorepo 架构，当前包含子包：

- **[@ai-insight/server](packages/server)** — Hono + Cloudflare Workers + Drizzle ORM 后端服务

## 项目结构

```text
ai-insight/
├── packages/
│   └── server/            # 后端 API 服务 (@ai-insight/server)
│       ├── src/           # 业务逻辑
│       ├── test/          # 测试
│       ├── docs/          # 架构与测试文档
│       ├── wrangler.jsonc # Cloudflare 配置
│       └── package.json
├── package.json           # Workspace 根配置 & 代理脚本
├── bun.lock
└── AGENTS.md              # AI 协作规范
```

## 常用命令

根目录 `package.json` 已配置代理脚本，所有命令均在项目根目录执行：

| 命令 | 说明 |
| --- | --- |
| `bun dev` | 启动本地 Wrangler 开发服务器 |
| `bun run test` | 运行 Vitest 测试 |
| `bun lint` | TypeScript 类型检查 + Biome 格式检查 |
| `bun run deploy` | 部署到 Cloudflare Workers |
| `bun db:generate` | 生成 Drizzle 迁移文件 |
| `bun db:migrate:local` | 应用本地 D1 数据库迁移 |
| `bun db:migrate:remote` | 应用远程生产数据库迁移 |
| `bun cf-typegen` | 生成 Cloudflare Bindings 类型声明 |
| `bun better-auth-gen-schema` | 生成 Better Auth 数据库 Schema |

## 贡献规范

请阅读 [AGENTS.md](AGENTS.md)。
