# AI Insight — 测试开发规范与指南

本篇文档是 **AI Insight** 项目的测试用例编写指南与开发规范。在开发或调整接口/业务逻辑后，开发者及 AI 助手必须按照本规范更新/新增对应的测试用例。

---

## 1. 测试策略与分层

项目中主要存在两类测试：

| 测试类型 | 运行环境 (Vitest Env) | 适用场景 | 数据库与绑定 (Bindings) |
| :--- | :--- | :--- | :--- |
| **单元测试 (Unit Tests)** | 默认 Node/Bun 环境 | 工具函数、纯逻辑 Service、Schema 校验规则等。 | 无需任何 Cloudflare 绑定，无 `c.env` 依赖。 |
| **API/集成测试 (Integration Tests)** | `@cloudflare/vitest-pool-workers` | Hono 路由、中间件、Better Auth 登录鉴权流程、Drizzle SQL 查询。 | 真实加载本地迁移的 D1 数据库、KV 等绑定。 |

---

## 2. 目录与文件规范

为确保测试的整洁与隔离，所有测试用例必须遵循以下命名与存放规范：

- **单元测试**：放置于被测模块同级的 `__tests__` 目录下，文件命名为 `{name}.spec.ts`。
  - 示例：`src/core/api/__tests__/http.spec.ts`
- **集成测试**：统一放置于项目根目录下的 `test/routes/` 目录中，文件命名为 `{router}.spec.ts`。
  - 示例：`test/routes/auth.spec.ts`、`test/routes/ideas.spec.ts`
- **测试环境配置**：
  - [test/tsconfig.json](../test/tsconfig.json)：声明并加载 `@cloudflare/vitest-pool-workers/types` 以引入 `cloudflare:test` 和 `cloudflare:workers` 类型。
  - [test/apply-migrations.ts](../test/apply-migrations.ts)：测试专用的 D1 迁移执行器。每次测试启动前均会自动从零应用迁移以确保干净的内存数据库。

---

## 3. 测试用例设计准则 (Test Design Standards)

在编写集成测试（如 `test/routes/` 下的路由测试）时，必须严格遵守以下约定：

### 3.1 风格与结构
1. **统一使用 BDD 风格**：全部使用 `describe` 和 `it` 构建测试层次（例如 `describe("Module", () => { it("should...") })`）。
2. **鉴权场景拆分**：集成测试应明确拆分为 `Unauthenticated Requests`（验证未携带 Token 的 401 拦截等逻辑）和 `Authenticated Requests`（验证正常业务逻辑）的 `describe` 子分组。
3. **共享的 beforeAll 钩子**：已鉴权的测试组中，统一在 `beforeAll` 钩子中一次性调用注册辅助函数注册测试用户，并保持 `authHeaders` 在父作用域变量中，供该测试组内的子 `it` 用例顺序共享（减少频繁发起 HTTP 注册请求以提升运行效率）。

### 3.2 真实测试原则 (No Mocking of Database)
- 由于使用了 `@cloudflare/vitest-pool-workers` 提供的真实 V8 隔离环境（`workerd`），**禁止对数据库（`env.DB`）或 Drizzle 查询进行 Mock**。
- 测试代码应直接执行真实的数据库写入、修改与断言，以确保 SQL 语法与 Drizzle 对象的真实契合。

### 3.3 越权隔离验证 (Cross-User Isolation)
- 任何带有用户归属属性的业务模块（如 Ideas 想法模块），必须设计 `Cross-User Authorization` 场景，验证：
  - 用户 A 创建私有资源。
  - 用户 B 使用其 Bearer Token 尝试读取、更新或删除该资源时，接口均能正确拦截并返回 `404 Not Found`。

### 3.4 常用辅助函数
- 测试工具集已提供公共注册工具：
  - [test/helpers.ts](../test/helpers.ts) 导出的 `createTestUser(app, env)`。
  - 该函数会自动在内存数据库中注册一个随机邮箱的用户，并返回 `{ user, token, authHeaders }`。其中 `authHeaders` 可直接用于 Hono 客户端请求。

---

## 4. AI 协助开发与更新测试工作流 (AI Workflow)

当要求 AI 助手为你设计/更新测试时，必须提示 AI 阅读并遵守本规范。

### 4.1 提示词示例：
> “我已经调整了 `src/routes/ideas/index.ts` 中的 `POST /api/ideas` 的逻辑（附带代码细节）。请根据 [docs/Testing.md](Testing.md) 的开发准则，更新 [test/routes/ideas.spec.ts](../test/routes/ideas.spec.ts) 中对应的集成测试用例，并使用 `describe/it` 风格、避免 Mock 数据库，保持测试干净通过。”

### 4.2 审查检查清单 (Review Checklist)
在完成测试用例后，务必确认：
- [ ] 所有测试用例均通过 `describe/it` 风格定义。
- [ ] 边界与负面场景已包含（例如参数缺失校验报错、不存在的资源返回 404 等）。
- [ ] 代码通过了 `tsc --noEmit` 编译。
- [ ] 运行 `bun lint` 能够顺利通过 Biome 的格式化与 Import 自动排序。
- [ ] 运行 `bun run test --run` 结果为 All Green。
