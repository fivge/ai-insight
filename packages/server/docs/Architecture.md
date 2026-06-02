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
ai-insight/                       # 根目录 (Bun Workspace)
├── package.json                  # 根目录配置与代理脚本
├── packages/
│   └── server/                   # 后端 API 服务子包
│       ├── src/                  # 业务逻辑代码
│       │   ├── main.ts           # 应用入口
│       │   ├── types.ts          # 全局类型 (HonoEnv)
│       │   ├── core/             # 核心与基础设施层
│       │   │   ├── api/          #   HTTP 响应与错误工具
│       │   │   ├── consts/       #   全局常量
│       │   │   ├── middleware/   #   中间件服务
│       │   │   ├── auth/         #   Better Auth 集成
│       │   │   └── factory/      #   Hono Factory (Env 类型绑定)
│       │   ├── db/               # 数据层
│       │   │   └── schema/       # Drizzle 表定义
│       │   └── routes/           # 路由定义
│       │       ├── index.ts      # 路由聚合 (/api)
│       │       ├── auth/         # 认证路由
│       │       └── ideas/        # 业务路由
│       ├── drizzle/              # 迁移文件 (自动生成)
│       ├── scripts/              # 辅助脚本
│       ├── docs/                 # 项目文档
│       ├── biome.json            # Biome 配置
│       ├── drizzle.config.ts     # Drizzle Kit 配置
│       ├── tsconfig.json         # TypeScript 配置
│       ├── wrangler.jsonc        # Cloudflare Workers 配置
│       └── package.json          # 子包配置及本地脚本
```

### 推荐的演进结构

随着业务增长，建议按 **feature module** 组织代码：

```
src/
├── main.ts                   # 应用入口 & 全局中间件
├── types.ts                  # 全局 Env 类型
├── core/                     # 核心与基础设施层
│   ├── api/                  #   统一响应与错误定义
│   │   └── http.ts
│   ├── consts/               #   全局常量
│   │   └── index.ts
│   ├── middleware/           #   核心中间件服务
│   │   ├── bearer-auth.ts
│   │   └── db.ts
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
├── routes/                   # 路由层（做路由注册与业务收拢）
│   ├── index.ts              #   路由聚合
│   ├── auth/
│   │   └── index.ts
│   └── ideas/                #   想法（Feature Module 结构）
│       ├── index.ts          #     想法路由与处理器
│       ├── ideas.schema.ts   #     想法请求校验与类型定义
│       └── ideas.service.ts  #     想法数据转换与服务层
```

> **原则**：当一个路由文件内的业务逻辑较多时，将其抽取到同级目录下的 `*.service.ts` 中以维护代码整洁性。

---

## 3. 命名规范

### 文件命名

| 类型          | 风格            | 示例                            |
| ------------- | --------------- | ------------------------------- |
| 路由模块      | kebab-case      | `ideas/index.ts`                |
| 数据库 Schema | kebab-case      | `ideas-schema.ts`               |
| 中间件        | kebab-case      | `bearer-auth.ts`                |
| 工具/Helper   | kebab-case      | `http.ts`                       |
| 类型文件      | kebab-case      | `types.ts`                      |
| 配置文件      | kebab-case      | `drizzle.config.ts`             |
| 校验 Schema  | dot-notation    | `ideas.schema.ts`               |
| 业务服务层    | dot-notation    | `ideas.service.ts`              |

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

项目已正确使用 ✅ — 在 `src/main.ts` 中有统一的 `app.onError` 处理。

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

### 5.2 全局类型定义与扩展规范

项目中的所有全局类型扩展均应存放在 [src/types.ts](../src/types.ts) 中，以保持类型定义集中、清晰，避免副作用分散在不同的业务文件中。

#### 5.2.1 Context 变量扩展 (`c.get` / `c.set`)

对于通过中间件注入并在请求生命周期中传递的上下文变量（如 `db`、`user`、`session`），统一通过 `HonoEnv.Variables` 类型进行定义。不依赖 `declare module "hono"` 扩展全局 `ContextVariableMap`：

```ts
// src/types.ts
export type HonoEnv = {
  Bindings: CloudflareBindings
  Variables: {
    db: DrizzleD1Database<typeof schema>
    session: Session
    user: User
  }
}
```

#### 5.2.2 Context 助手函数类型扩展 (Custom Helpers)

对于注入到 Hono `Context` 中的自定义助手函数（例如 `c.ok`），使用 `declare module "hono"` 扩展 `Context` 接口的类型声明。此类声明必须统一写在 [src/types.ts](../src/types.ts) 中：

```ts
// src/types.ts
import type { ContentfulStatusCode } from "hono/utils/http-status";

declare module "hono" {
  interface Context {
    ok: <T>(
      data: T,
      options?: { code?: ContentfulStatusCode; message?: string },
    ) => Response;
  }
}
```

---

## 6. 中间件规范

### 6.1 编写自定义中间件

1. 统一使用 `honoFactory.createMiddleware()` 创建，保证类型传递：

```ts
import { honoFactory } from '@/core/factory'

export const myMiddleware = honoFactory.createMiddleware(async (c, next) => {
  // before handler
  await next()
  // after handler
})
```

2. **单一职责原则**：文件划分要职责单一。严禁将中间件定义、Hono Context 扩展实现和响应模型工具类杂糅在同一个文件中（例如 `src/core/api/http.ts` 仅应包含 HTTP 响应和错误定义；自定义中间件和 Context 扩展实现应放置在 `src/core/middleware/` 目录下，如 `http-response.ts`）。
3. **类型与实现分离**：对应的接口/方法类型扩展（如 `declare module "hono"`）须声明在统一的 [src/types.ts](../src/types.ts) 中，而在中间件文件中仅实现业务逻辑。

### 6.2 中间件粒度

- **全局中间件**：CORS、Logger、SecureHeaders → 在 `src/main.ts` 挂载
- **路由组中间件**：Auth、DB → 在 `src/routes/index.ts` 按前缀挂载
- **单路由中间件**：特定校验 → 直接写在路由定义处

### 6.3 中间件执行顺序

Hono 的中间件遵循洋葱模型（Onion Model）：

```
Request → Logger → CORS → Auth → DB → Handler
                                        ↓
Response ← Logger ← CORS ← Auth ← DB ← Handler
```

### 6.4 动态 CORS 配置

对于需要特定跨域策略的路由组（例如 Auth 接口，需支持 credentials 和特定 origin），在路由模块内声明局部的 CORS 中间件，并动态读取环境变量：

```ts
// src/routes/auth/index.ts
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

### 6.5 请求校验中间件 (Validator)

项目使用 `zod` 和 `@hono/zod-validator` 封装了统一的 `validator` 中间件，支持在路由级别对请求数据（如 `json`, `query`, `param` 等）进行类型校验，校验失败时会自动抛出包含错误详情的 `HttpError`。

```ts
import { validator } from "@/core/middleware";
import { createIdeaSchema } from "./idea";

// 示例：在路由中声明 json 体校验
ideasApp.post("/", validator("json", createIdeaSchema), async (c) => {
  const body = c.req.valid("json"); // 此时 body 具有 createIdeaSchema 推导出的强类型
  // ...
});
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
import { honoFactory } from '@/core/factory'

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
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date())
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
import { HttpError } from '@/core/api'

// 在 handler 或 middleware 中
if (!isAuth) {
  throw HttpError({ code: 401, message: 'Unauthorized' })
}
```

### 9.2 全局错误捕获

```ts
// src/main.ts
app.onError((error, c) => {
  if (error instanceof HTTPException) {
    return error.getResponse();
  }

  return c.json(
    {
      success: false,
      message: error.message || "Internal Server Error",
    },
    500,
  );
});
```

### 9.3 404 处理

全局的 404 处理同样需要在入口挂载，以保证未匹配路由统一以 JSON 格式返回：

```ts
// src/main.ts
app.notFound((c) => {
  return c.json(
    {
      success: false,
      message: "Not Found",
    },
    404,
  );
});
```

### 9.4 统一响应格式

项目规范约定了统一的的 HTTP 响应体格式。

#### 9.4.1 成功响应 (优先且强制使用 `c.ok()`)

> [!IMPORTANT]
> **在绝大多数成功响应场景下，必须优先使用封装好的 Context 助手函数 `c.ok(data, options)`。**
> 绝对禁止在路由中手动构造 `{ success: true, data }` 并通过 `c.json(...)` 返回。这不仅能减少样板代码，也能强制保证成功响应格式的统一。

```ts
// 成功响应体结构：
// { success: true, data: T, message?: string }

// 路由中推荐写法：
return c.ok(timelineRows); // 默认无 message 返回，状态码为 200
return c.ok(timelineRows, { message: "数据获取成功" }); // 返回自定义 message
return c.ok(result, { code: 201 }); // 返回自定义状态码 (例如 201 Created)
```

#### 9.4.2 失败响应 (使用 `HttpError()`)

```ts
// 失败响应体结构：
// { success: false, message: string, errors?: T }

// 路由中推荐写法（通过抛出异常由全局 onError 处理）：
throw HttpError({ code: 400, message: "参数校验失败" });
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

> [!NOTE]
> `worker-configuration.d.ts` 是由 wrangler 自动生成的本地声明文件，已被加入 `.gitignore`，请勿提交。

### 10.4 多环境配置与运行

在 `wrangler.jsonc` 中配置了多环境（`env`）节点：
- **`local`**：用于本地开发和测试，绑定本地 D1 数据库 `ai-insight-d1-local`。
- **`production`**：用于线上部署，绑定线上 D1 数据库 `ai-insight-d1`。

在运行 Wrangler 原生命令时需显式传入 `--env <env>`（已在 `package.json` 的 NPM 脚本中配置，通过 `bun dev` 等指令自动匹配）：
- 本地开发：`bun dev` (对应 `wrangler dev --env local`)
- 本地数据库迁移：`bun db:migrate:local` (对应 `bunx wrangler d1 migrations apply DB --local --env local`)
- 线上部署：`bun run deploy` (对应 `wrangler deploy --minify --env production`)

---

## 11. 测试

### 11.1 测试环境与工具
项目使用 **Vitest** 结合 **`@cloudflare/vitest-pool-workers`** 进行单元与集成测试。所有的集成测试均运行在模拟的 `workerd` (Cloudflare Worker 隔离环境) 下，可以调用真实的 D1 内存数据库而无需过度 Mock。

### 11.2 测试规范指南 (CRITICAL)
关于具体的测试用例编写模式（如 `describe/it` 结构、鉴权与非鉴权组的隔离、`beforeAll` 钩子复用 token 等）、目录规范及 AI 协助指南，请**务必仔细阅读并遵循 [docs/Testing.md](Testing.md)**。

> [!IMPORTANT]
> **AI 助手与开发者规范**：
> 1. 每当开发新接口或修改现有接口逻辑时，必须在 `test/routes/` 目录下创建或更新对应的集成测试用例。
> 2. 严禁通过 Mock 数据库的方法测试 SQL，一律对虚拟 D1 数据库执行真实 SQL 断言。
> 3. 所有测试需通过 `bun run test --run` 保证 100% 成功。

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
    "@/*": ["./src/*"]
  }
}
```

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

## 13. 待办事项与后续优化建议 (TODOs)

### 🔴 高优先级

#### 13.1 [暂缓处理] Auth 实例每次请求都重新创建

```ts
// 每次请求都会 new betterAuth({...})
const res = await auth(c).handler(c.req.raw)
```

**说明**：目前暂时保留原样以避免引入过于复杂的缓存逻辑。后续在熟悉 Better Auth 并对其进行更全面优化时，可结合官方的最佳实践一并进行性能/内存优化。

### 🟡 中优先级

#### 13.2 [TODO] 全局 CORS 配置过于宽松

```ts
app.use('/*', cors())  // 允许所有 origin
```

**建议**：在 `src/main.ts` 中配置具体的 origin 列表，至少区分开发和生产环境，防止 CSRF 或其他跨站请求安全隐患。

### 🟢 低优先级 / 建议

#### 13.3 [TODO] `_test/` 目录命名与整理

- 建议改名为 `http/` 或 `requests/`（更语义化），或放到 `docs/http/` 目录中。

#### 13.4 [TODO] 添加 `strict: false` 注释说明

- `src/main.ts` 中配置的 `strict: false` 使得路由匹配忽略尾部斜杠（例如 `/api/ideas` 和 `/api/ideas/` 等同）。建议在代码注释中补充说明，防止他人误改。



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
