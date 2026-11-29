# AI Insight (Bun Workspace)

Bun Workspace monorepo 架构，当前包含以下子包：

- **[@ai-insight/server](packages/server)** — Hono + Cloudflare Workers + Drizzle ORM (D1) + Better Auth 后端服务
- **[@ai-insight/web](packages/web)** — React 19 + TanStack Router / Start / Query + Panda CSS + Base UI (Material Design 3) 前端应用

## 项目结构

```text
ai-insight/
├── docs/                  # 架构、测试与功能规格文档
├── packages/
│   ├── server/            # 后端 API 服务 (@ai-insight/server, 默认端口 3001)
│   └── web/               # 前端应用 (@ai-insight/web, 默认端口 4001)
├── package.json           # Workspace 根配置与代理脚本
├── biome.json             # 代码风格与 Lint 配置
└── AGENTS.md              # AI 协作规范
```

## 本地快速启动（无需 Cloudflare 密钥）

本地开发使用 Wrangler 本地模拟 D1 数据库，不需要配置线上 Cloudflare 账号或 Token。

```bash
# 1. 安装依赖
bun install

# 2. 准备本地环境变量（按模板复制即可）
cp packages/server/.env.demo packages/server/.dev.vars
cp packages/web/.env.demo packages/web/.env.local

# 3. 生成 Cloudflare Bindings 类型并迁移本地 D1
bun run cf-typegen
bun run db:migrate:local

# 4. 分别启动后端和前端开发服务器
bun run dev:server   # http://localhost:3001
bun run dev:web      # http://localhost:4001
```

## 常用命令

所有命令均可在项目根目录执行：

| 命令 | 说明 |
| --- | --- |
| `bun run dev:server` | 启动本地 Wrangler 后端开发服务器 (`:3001`) |
| `bun run dev:web` | 启动前端 Vite 开发服务器 (`:4001`) |
| `bun run test` | 运行后端 + 前端全部 Vitest 测试 |
| `bun run test:server` | 仅运行后端测试 |
| `bun run test:web` | 仅运行前端测试 |
| `bun lint` | 构建服务端类型 + TypeScript 类型检查 + Biome 检查 |
| `bun run lint:fix` | Biome 自动修复格式与 Lint 问题 |
| `bun run build:web` | 构建前端产物 |
| `bun run cf-typegen` | 生成 Cloudflare Bindings 类型声明 |
| `bun run db:generate` | 生成 Drizzle 迁移文件 |
| `bun run db:migrate:local` | 应用本地 D1 数据库迁移 |
| `bun run db:migrate:remote` | 应用远程生产 D1 迁移（需配置 `packages/server/.env.local` 中的 `CLOUDFLARE_*`） |
| `bun run better-auth-gen-schema` | 生成 Better Auth 数据库 Schema |

## 贡献与协作规范

请阅读 [AGENTS.md](AGENTS.md) 与 [docs/Architecture.md](docs/Architecture.md)。
