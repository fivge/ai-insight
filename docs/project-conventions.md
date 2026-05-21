# AI Insight — 项目规范与最佳实践

> 基于 Hono 官方文档 (https://hono.dev/docs/guides/best-practices)、Cloudflare Workers 生态及社区实践整理。
> 本文档既是当前项目的架构说明，也是后续迭代的规范指引。

---

## 目录

- [1. 技术栈概览](#1-技术栈概览)
- [2. 目录结构](#2-目录结构)
- [3. 命名规范](#3-命名规范)
- [4. Hono 最佳实践](#4-hono-最佳实践)
- [5. 类型系统](#5-类型系统)
- [6. 中间件规范](#6-中间件规范)
- [7. 路由组织](#7-路由组织)
- [8. 数据库与 ORM](#8-数据库与-orm)
- [9. 错误处理](#9-错误处理)
- [10. 环境变量与配置](#10-环境变量与配置)
- [11. 测试](#11-测试)
- [12. 代码风格与工具链](#12-代码风格与工具链)
- [13. 当前问题与优化建议](#13-当前问题与优化建议)
- [14. Get-Started 检查清单](#14-get-started-检查清单)

---

## 1. 技术栈概览

| 层级       | 技术                              | 说明                                |
| ---------- | --------------------------------- | ----------------------------------- |
| Runtime    | Cloudflare Workers (`workerd`)    | Edge 运行时，基于 Web Standards     |
| Framework  | Hono `v4.x`                       | 超轻量 Web 框架                     |
| ORM        | Drizzle ORM                       | 类型安全的 SQL-first ORM            |
| Database   | Cloudflare D1 (SQLite)            | Serverless 关系型数据库             |
| Auth       | Better Auth                       | 灵活的认证框架                      |
| Package    | Bun                               | 包管理 & 本地脚本运行               |
| Linter     | Biome                             | 格式化 + Lint 一体化                |
| Deploy     | Wrangler                          | Cloudflare CLI                      |

---

## 2. 目录结构

### 当前结构

```
ai-insight/
├── src/
│   ├── index.ts              # 应用入口
│   ├── types.ts              # 全局类型 (HonoEnv)
│   ├── common/               # 共享模块
│   │   ├── api/              # HTTP 响应/错误工具
│   │   ├── consts/           # 常量
│   │   └── middleware/       # 自定义中间件
│   ├── core/                 # 核心能力
│   │   ├── auth/             # Better Auth 集成
│   │   └── factory/          # Hono Factory (Env 类型绑定)
│   ├── db/                   # 数据层
│   │   └── schema/           # Drizzle 表定义
│   └── routes/               # 路由定义
│       ├── index.ts          # 路由聚合 (/api)
│       ├── auth/             # 认证路由
│       └── ideas/            # 业务路由
├── drizzle/                  # 迁移文件 (自动生成)
├── scripts/                  # 辅助脚本
├── _test/                    # HTTP 测试文件
├── docs/                     # 项目文档
├── biome.json                # Biome 配置
├── drizzle.config.ts         # Drizzle Kit 配置
├── tsconfig.json             # TypeScript 配置
├── wrangler.jsonc             # Cloudflare Workers 配置
└── package.json
```

### 推荐的演进结构

随着业务增长，建议按 **feature module** 组织代码：

```
src/
├── index.ts                  # 应用入口 & 全局中间件
├── types.ts                  # 全局 Env 类型
├── common/                   # 跨模块共享
│   ├── api/                  #   统一响应格式
│   │   └── http.ts
│   ├── consts/               #   全局常量
│   │   └── index.ts
│   └── middleware/           #   通用中间件
│       ├── bearer-auth.ts
│       └── db.ts
├── core/                     # 基础设施 / 框架适配层
│   ├── auth/                 #   认证核心
│   │   ├── index.ts
│   │   ├── options.ts
│   │   └── config.cli.ts
│   └── factory/              #   Hono Factory 实例
│       └── index.ts
├── db/                       # 数据层
│   └── schema/               #   所有表定义 (每张表一个文件)
│       ├── index.ts          #     barrel export
│       ├── auth-schema.ts
│       └── ideas-schema.ts
├── routes/                   # 路由层（薄，仅做路由注册与组合）
│   ├── index.ts              #   路由聚合
│   ├── auth/
│   │   └── index.ts
│   └── ideas/
│       └── index.ts
└── services/                 # [新增] 业务逻辑层（可选）
    └── ideas.service.ts
```

> **原则**：当一个路由文件内的业务逻辑超过 ~50 行时，将逻辑抽取到 `services/` 层。

---

## 3. 命名规范

### 文件命名

| 类型          | 风格            | 示例                            |
| ------------- | --------------- | ------------------------------- |
| 路由模块      | kebab-case      | `ideas/index.ts`                |
| Schema 文件   | kebab-case      | `ideas-schema.ts`               |
| 中间件        | kebab-case      | `bearer-auth.ts`                |
| 工具/Helper   | kebab-case      | `http.ts`                       |
| 类型文件      | kebab-case      | `types.ts`                      |
| 配置文件      | kebab-case      | `drizzle.config.ts`             |

### 变量 / 导出命名

| 类型              | 风格            | 示例                              |
| ----------------- | --------------- | --------------------------------- |
| 路由实例          | camelCase       | `ideasApp`, `authApp`             |
| 中间件            | camelCase       | `authMiddleware`, `dbMiddleware`  |
| Schema 表名       | camelCase       | `ideas`, `user`, `session`        |
| 常量              | UPPER_SNAKE     | `PAGE_SIZE`, `PAGE_INDEX`         |
| 类型/接口         | PascalCase      | `HonoEnv`                        |
| 工厂实例          | camelCase       | `honoFactory`                     |
| 工具函数          | camelCase       | `HttpResponse`, `HttpError`       |

### 数据库列名

- **表名**：小写单数 (`user`, `session`, `ideas`)
- **列名**：`snake_case` (`user_id`, `created_at`)
- **TS 字段**：`camelCase` (`userId`, `createdAt`)
- **Better Auth 映射**：在 `src/core/auth/index.ts` 中统一配置 `camelCase → snake_case` 映射

### API 路径

- 路由前缀：`/api`
- 路径风格：kebab-case，复数名词（`/api/ideas`, `/api/auth`）
- RESTful 约定：
  - `GET /api/ideas` — 列表
  - `POST /api/ideas` — 创建
  - `GET /api/ideas/:id` — 详情
  - `PUT /api/ideas/:id` — 更新
  - `DELETE /api/ideas/:id` — 删除

---

## 4. Hono 最佳实践

> 参考：https://hono.dev/docs/guides/best-practices

### 4.1 不要创建 Controller 风格的处理函数

Hono 官方明确建议 **不要创建** Ruby on Rails 式的 Controller。原因是将 handler 与路由分离会导致路径参数无法被正确推导。

```ts
// ❌ 不推荐
const getIdea = (c: Context) => {
  const id = c.req.param('id') // TS 无法推导 id 存在
  return c.json(id)
}
app.get('/ideas/:id', getIdea)

// ✅ 推荐：handler 直接写在路由定义处
app.get('/ideas/:id', (c) => {
  const id = c.req.param('id') // TS 能正确推导
  return c.json(id)
})
```

### 4.2 使用 `createFactory()` 统一 Env 类型

项目已正确使用此模式 ✅：

```ts
// src/core/factory/index.ts
import { createFactory } from 'hono/factory'
import type { HonoEnv } from '../../types'

export const honoFactory = createFactory<HonoEnv>()
```

- 所有路由和中间件通过 `honoFactory.createApp()` / `honoFactory.createMiddleware()` 创建
- 这样 Env 类型只需在一处定义

### 4.3 使用 `app.route()` 构建大型应用

项目已正确使用此模式 ✅：

```ts
// src/routes/index.ts
routes.route('/auth', authApp)
routes.route('/ideas', ideasApp)
```

### 4.4 若需要 RPC 特性，使用方法链

如果未来需要前端 RPC 客户端，路由定义需调整为链式写法：

```ts
// 支持 RPC 类型推导
const app = new Hono()
  .get('/', (c) => c.json('list'))
  .post('/', (c) => c.json('create', 201))
  .get('/:id', (c) => c.json(`get ${c.req.param('id')}`))

export type AppType = typeof app
```

### 4.5 错误处理使用 `HTTPException`

项目已正确使用 ✅ — 在 `src/index.ts` 中有统一的 `app.onError` 处理。

### 4.6 善用内置中间件

项目已挂载以下内置中间件：

```ts
import { logger } from "hono/logger"; // 请求日志
import { secureHeaders } from "hono/secure-headers"; // 安全头
import { requestId } from "hono/request-id"; // 请求 ID

app.use(requestId());
app.use(logger());
app.use(secureHeaders());
```

---

## 5. 类型系统

### 5.1 HonoEnv 类型

```ts
// src/types.ts
export type HonoEnv = {
  Bindings: CloudflareBindings  // 由 wrangler types 自动生成
  Variables: {
    // 通过 c.set() / c.get() 在请求生命周期中传递的变量
  }
}
```

### 5.2 ContextVariableMap 扩展

使用 `declare module "hono"` 扩展 Context 变量的类型（当前在 `bearer-auth.ts` 和 `db.ts` 中分散定义）。

**建议**：将所有 `ContextVariableMap` 扩展集中到 `src/types.ts`：

```ts
// src/types.ts
import type { Session, User } from 'better-auth'
import type { DrizzleD1Database } from 'drizzle-orm/d1'
import type * as schema from '@db/schema'

export type HonoEnv = {
  Bindings: CloudflareBindings
  Variables: {
    db: DrizzleD1Database<typeof schema>
    session: Session
    user: User
  }
}
```

这样做的好处：
1. 类型定义集中，易于查找
2. 不依赖 `declare module` 的全局副作用
3. 通过 Factory 的 `HonoEnv` 传递，类型链路完整

---

## 6. 中间件规范

### 6.1 编写自定义中间件

统一使用 `honoFactory.createMiddleware()` 创建，保证类型传递：

```ts
import { honoFactory } from '@core/factory'

export const myMiddleware = honoFactory.createMiddleware(async (c, next) => {
  // before handler
  await next()
  // after handler
})
```

### 6.2 中间件粒度

- **全局中间件**：CORS、Logger、SecureHeaders → 在 `src/index.ts` 挂载
- **路由组中间件**：Auth、DB → 在 `src/routes/index.ts` 按前缀挂载
- **单路由中间件**：特定校验 → 直接写在路由定义处

### 6.3 中间件执行顺序

Hono 的中间件遵循洋葱模型（Onion Model）：

```
Request → Logger → CORS → Auth → DB → Handler
                                        ↓
Response ← Logger ← CORS ← Auth ← DB ← Handler
```

---

## 7. 路由组织

### 7.1 路由聚合

```ts
// src/routes/index.ts
const routes = honoFactory.createApp().basePath('/api')

// 先挂载不需要认证的路由
routes.route('/auth', authApp)

// 需要认证的路由，先注册中间件
routes.use('/ideas/*', authMiddleware, dbMiddleware)
routes.route('/ideas', ideasApp)

export { routes }
```

### 7.2 新增路由模块

1. 在 `src/routes/` 下创建目录（如 `src/routes/tags/`）
2. 创建 `index.ts`，使用 `honoFactory.createApp()` 创建路由实例
3. 在 `src/routes/index.ts` 中注册

```ts
// src/routes/tags/index.ts
import { honoFactory } from '@core/factory'

const tagsApp = honoFactory.createApp()

tagsApp.get('/', (c) => {
  // ...
  return c.json({ success: true, data: [] })
})

export { tagsApp }
```

### 7.3 路由文件保持精简

- 路由文件应该只做：参数提取、调用 service、返回响应
- 复杂业务逻辑放到 `src/services/`
- 每个路由模块的行数建议控制在 100 行以内

---

## 8. 数据库与 ORM

### 8.1 Schema 规范

```ts
// 文件名：{entity}-schema.ts
// 表名：小写单数/复数均可，保持一致
// 主键：text('id')，使用 crypto.randomUUID()
// 时间戳：integer('xxx', { mode: 'timestamp_ms' })

export const ideas = sqliteTable('ideas', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text('user_id').notNull().references(() => user.id),
  content: text('content').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(strftime('%s%03d', 'now'))`),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(strftime('%s%03d', 'now'))`)
    .$onUpdate(() => new Date()),
}, (table) => [
  // 命名规范：idx_{table}_{column(s)}
  index('idx_ideas_timeline').on(table.userId, table.threadId, table.createdAt),
])
```

### 8.2 DB 访问模式

通过中间件注入 Drizzle 实例到 Context：

```ts
// 中间件注入
const db = drizzle(c.env.DB, { schema })
c.set('db', db)

// 路由中使用
const db = c.get('db')
const result = await db.query.ideas.findMany({ ... })
```

### 8.3 迁移工作流

```bash
# 1. 修改/新增 src/db/schema/*.ts
# 2. 生成迁移
bun db:generate

# 3. 本地迁移
bun db:migrate:local

# 4. 远程迁移（生产）
bun db:migrate:remote
```

---

## 9. 错误处理

### 9.1 统一错误响应

使用 `HttpError` 工具函数抛出 `HTTPException`：

```ts
import { HttpError } from '@common/api'

// 在 handler 或 middleware 中
if (!isAuth) {
  throw HttpError({ code: 401, message: 'Unauthorized' })
}
```

### 9.2 全局错误捕获

```ts
// src/index.ts
app.onError((error) => {
  if (error instanceof HTTPException) {
    return error.getResponse()
  }
  return new Response(
    JSON.stringify({ success: false, message: error.message || 'Internal Server Error' }),
    { status: 500 }
  )
})
```

### 9.3 统一响应格式

```ts
// 成功
{ success: true, data: T, message?: string }

// 失败
{ success: false, data: null, message: string, errors?: T }
```

---

## 10. 环境变量与配置

### 10.1 文件说明

| 文件             | 用途                                      | Git 跟踪 |
| ---------------- | ----------------------------------------- | --------- |
| `.env.demo`      | 环境变量模板（展示需要哪些变量）          | ✅        |
| `.dev.vars`      | Wrangler 本地开发使用的环境变量           | ❌        |
| `.env.local`     | Drizzle Kit 等 Node.js 工具使用的环境变量 | ❌        |

### 10.2 变量分类

- **Cloudflare Bindings** (`c.env.XXX`)：D1、KV、R2 等 → 在 `wrangler.jsonc` 中声明
- **Secrets** (`c.env.XXX`)：`BETTER_AUTH_SECRET` 等 → 通过 `wrangler secret put` 或 `.dev.vars` 设置
- **Node.js 工具**：`CLOUDFLARE_ACCOUNT_ID` 等 → 放在 `.env.local`

### 10.3 类型生成

```bash
bun run cf-typegen   # 生成 worker-configuration.d.ts
```

---

## 11. 测试

### 11.1 当前状态

项目使用 `.http` 文件进行手动 API 测试（位于 `_test/` 目录）。

### 11.2 推荐：添加单元/集成测试

Hono 提供了零依赖的测试方式：

```ts
// __tests__/ideas.test.ts
import { describe, expect, it } from 'bun:test'
import app from '../src/index'

describe('GET /ping', () => {
  it('should return pong', async () => {
    const res = await app.request('/ping')
    expect(res.status).toBe(200)
    expect(await res.text()).toBe('pong')
  })
})
```

建议的测试目录结构：

```
src/
└── routes/
    └── ideas/
        ├── index.ts
        └── __tests__/
            └── ideas.test.ts
```

或使用顶层 `tests/` 目录：

```
tests/
├── routes/
│   ├── ideas.test.ts
│   └── auth.test.ts
└── helpers/
    └── setup.ts       # 测试辅助（mock env 等）
```

---

## 12. 代码风格与工具链

### 12.1 Biome 配置

```jsonc
{
  "formatter": { "indentStyle": "tab" },
  "linter": { "rules": { "recommended": true } },
  "javascript": { "formatter": { "quoteStyle": "double" } },
  "assist": { "actions": { "source": { "organizeImports": "on" } } }
}
```

### 12.2 Path Aliases

```jsonc
// tsconfig.json
{
  "paths": {
    "@/*": ["./src/*"],
    "@core/*": ["./src/core/*"],
    "@common/*": ["./src/common/*"],
    "@db/*": ["./src/db/*"]
  }
}
```

> ⚠️ 注意：已移除原冗余的 `@middleware/*` 别名，统一通过 `@common/middleware/*` 访问。

### 12.3 Git Hooks（建议添加）

```bash
# 安装 lefthook (推荐，比 husky 更轻量)
bun add -d lefthook
```

```yaml
# lefthook.yml
pre-commit:
  commands:
    lint:
      run: bunx biome check --apply .
```

---

## 13. 当前问题与优化建议

### 🔴 高优先级

#### 13.1 [已解决] `types.ts` 中的占位变量

**已完成重构**：删除了 `foo`/`bar` 占位符，并将分散在 `bearer-auth.ts`、`db.ts` 和 `types.ts` 中的 `ContextVariableMap` 统一收敛至 `HonoEnv.Variables`。所有中间件与路由通过 Factory 共享 `HonoEnv` 类型，消除了全局类型污染。

重构后的全局 `HonoEnv`：
```ts
export type HonoEnv = {
  Bindings: CloudflareBindings
  Variables: {
    db: DrizzleD1Database<typeof schema>
    session: Session
    user: User
  }
}
```

#### 13.2 [已解决] Auth 路由的 CORS origin 硬编码

**已完成优化**：已在 `authApp.ts` 中将 CORS 动态重构为从 `c.env.CORS_ORIGIN` 读取。

重构后的 CORS 挂载方式：
```ts
authApp.use("/api/auth/*", async (c, next) => {
  const corsMiddleware = cors({
    origin: c.env.CORS_ORIGIN || "http://localhost:3001",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["POST", "GET", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
    credentials: true,
  });
  return corsMiddleware(c, next);
});
```

#### 13.3 [暂缓处理] Auth 实例每次请求都重新创建

```ts
// 每次请求都会 new betterAuth({...})
const res = await auth(c).handler(c.req.raw)
```

**说明**：当前确实存在每次请求重新实例化 `betterAuth` 的情况。为了避免引入过于复杂的缓存逻辑，目前暂时保留原样。后续在熟悉 Better Auth 并对其进行更全面优化时，可结合官方的最佳实践一并进行性能优化。

### 🟡 中优先级

#### 13.4 全局 CORS 配置过于宽松

```ts
app.use('/*', cors())  // 允许所有 origin
```

**建议**：配置具体的 origin 列表，至少区分开发和生产环境。

#### 13.5 [已解决] 缺少 Logger 和安全头中间件

**已完成优化**：已在入口 `src/index.ts` 引入并挂载了 `requestId()`、`logger()` 和 `secureHeaders()` 中间件。

#### 13.6 [已解决] `onError` 缺少 `c` 参数

**已完成优化**：已修复为 `app.onError((error, c) => { ... })` 签名并采用 `c.json()` 统一返回格式。同时，在 `src/routes/ideas/index.ts` 挂载了 `/error-demo` 接口用于错误捕获验证。

#### 13.7 [已解决] 缺少 404 Not Found 处理

**已完成优化**：已在入口挂载了自定义的全局 `app.notFound((c) => { ... })` 处理函数，并统一以 JSON 格式返回 404。

#### 13.8 [已解决] `worker-configuration.d.ts` 应加入 `.gitignore`

**已完成配置**：已在 `.gitignore` 中将其排除，防止 wrangler 生成的本地声明文件被提交。

### 🟢 低优先级 / 建议

#### 13.9 [已解决] README 小问题

- 修正了 `bun run deplop` 拼写错误。
- 修复了重复和缺失的章节编号，使其连续（`0x01` 至 `0x06`）。

#### 13.10 `_test/` 目录命名

- 建议改名为 `http/` 或 `requests/`（更语义化），或放到 `docs/http/` 目录

#### 13.11 [已解决] 中间件命名更清晰

**已完成重构**：将 `bearerAuthMiddle` 更名为 `authMiddleware`，将 `dbMiddle` 更名为 `dbMiddleware`，使得整体命名规范更为地道和语义化。

#### 13.12 添加 `strict: true` 说明

`wrangler.jsonc` 中的 `strict: false` 使得路由匹配忽略尾部斜杠。这是有意为之，建议在注释中说明。

#### 13.13 考虑添加请求校验 (Validation)

Hono 生态支持 Zod / Valibot 等 Schema Validator：

```bash
bun add @hono/zod-validator zod
```

```ts
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'

ideasApp.post('/',
  zValidator('json', z.object({
    content: z.string().min(1).max(5000),
    threadId: z.string().optional(),
    tags: z.array(z.string()).optional(),
  })),
  async (c) => {
    const data = c.req.valid('json')
    // ...
  }
)
```

---

## 14. Get-Started 检查清单

新克隆项目后的启动步骤：

```bash
# 1. 安装依赖
bun install

# 2. 准备环境变量
cp .env.demo .dev.vars   # Wrangler 使用
cp .env.demo .env.local  # Drizzle Kit 等工具使用
# 然后填入实际值

# 3. 生成 Cloudflare Bindings 类型
bun run cf-typegen

# 4. 本地数据库迁移
bun db:migrate:local

# 5. 启动开发服务器
bun dev
# 服务运行在 http://localhost:3001

# 6. 部署
bun run deploy
```

### 新增功能时的工作流

```
1. 定义 Schema      → src/db/schema/{entity}-schema.ts
2. 生成迁移          → bun db:generate
3. 执行迁移          → bun db:migrate:local
4. 创建路由          → src/routes/{entity}/index.ts
5. 注册路由          → src/routes/index.ts
6. (可选) Service   → src/services/{entity}.service.ts
7. 测试              → _test/{entity}.http 或 bun test
```

---

## 附录：常用命令速查

| 命令                        | 说明                       |
| --------------------------- | -------------------------- |
| `bun dev`                   | 启动本地开发服务器         |
| `bun run deploy`            | 部署到 Cloudflare Workers  |
| `bun run cf-typegen`        | 生成 Bindings 类型         |
| `bun db:generate`           | 生成 Drizzle 迁移文件      |
| `bun db:migrate:local`      | 执行本地迁移               |
| `bun db:migrate:remote`     | 执行远程迁移               |
| `bun better-auth-gen-schema`| 生成 Better Auth Schema    |
| `bunx biome check .`        | 运行 Lint 检查             |
| `bunx biome check --apply .`| 运行 Lint 并自动修复       |
