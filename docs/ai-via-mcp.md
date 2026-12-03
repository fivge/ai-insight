# AI 能力接入方案：Claude CLI + MCP

> 状态：调研 / 方案待确认（2026-12）

## 1. 结论

**项目本身不做任何模型推理**，只负责数据的记录、存储与展示。AI 能力由本地的 Claude Code（或 Claude Desktop 等任何 MCP 客户端）提供：服务端在现有 Worker 上新增一个 `/mcp` 端点，把"搜索、读取、记录、更新状态"暴露为 MCP 工具，再把常用的 AI 工作流做成 MCP Prompt（在 Claude Code 中表现为斜杠命令）。

| 项 | 成本 |
| --- | --- |
| 模型推理 | 0：使用已有的 Claude 订阅，在本地 CLI 中运行 |
| 服务端 | 0：复用现有 Worker 与 D1，免费额度内（Workers 每天 10 万次请求、D1 每天 500 万行读取） |
| 新增依赖 | `@modelcontextprotocol/server`（MCP TypeScript SDK v2）、`@better-auth/api-key` |
| 不需要 | Workers AI、Vectorize、AI Gateway、模型 API Key、队列、Durable Object |

## 2. 为什么是"远程 MCP 端点"而不是本地 stdio 脚本

| 方案 | 优点 | 缺点 |
| --- | --- | --- |
| **A. Worker 上的 `/mcp` 端点（推荐）** | 数据就在 D1 旁边，直接复用 Drizzle schema、校验规则和鉴权；任何机器、任何 MCP 客户端都能连；工具定义随服务端一起部署和版本化 | 需要为 MCP 设计鉴权 |
| B. 仓库里的本地 stdio 脚本，调用现有 REST API | 服务端零改动 | 要在本地保存会话凭据（会过期）；业务规则在两处各写一份；只能在装了仓库的机器上用 |

## 3. 架构

```
Claude Code（本地，用户的订阅）
   │  Streamable HTTP + x-api-key
   ▼
Cloudflare Worker（现有 server 包）
   ├─ /api/auth/*   Better Auth（新增 api-key 插件）
   ├─ /api/ideas/*  REST，给 web 用
   └─ /mcp          MCP 端点（无状态：每个请求新建 McpServer）
          │
          ▼  共享的 ideas service（查询逻辑从路由中抽出）
        D1
```

### 3.1 MCP 端点

MCP TypeScript SDK v2（2026-07 发布，实现 2026-07-28 版规范）拆分为 `@modelcontextprotocol/server` 等多个包，并提供 Web 标准的无状态处理器，可以直接跑在 Workers 上：

```ts
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";

// 每个请求新建 server：无状态 transport 只能使用一次，不能放在模块顶层
const mcpHandler = (userId: string, db: Db) =>
	createMcpHandler(() => {
		const server = new McpServer({ name: "ai-insight", version: "1.0.0" });
		registerIdeaTools(server, { userId, db });
		registerIdeaPrompts(server);
		return server;
	});

app.all("/mcp", apiKeyAuth, dbMiddleware, (c) =>
	mcpHandler(c.get("user").id, c.get("db")).fetch(c.req.raw),
);
```

- 不需要 `McpAgent` / Durable Object：所有工具都是"一次请求一次查询"，没有会话状态。
- `@modelcontextprotocol/hono` 只是帮忙解析 JSON body 的薄封装，可以不引入。
- 工具的 `inputSchema` 直接复用 `ideas.schema.ts` 中的 zod v4 schema。

### 3.2 鉴权：API Key（第一阶段）

| 方案 | 说明 | 结论 |
| --- | --- | --- |
| **`@better-auth/api-key`** | 用户在 web 的设置页生成 Key；Claude Code 通过请求头携带。可设置权限（`ideas: ["read", "write"]`）、过期时间和限流，Key 在库中哈希存储 | **第一阶段采用**：实现最简单，适合个人使用 |
| `@better-auth/mcp` + `jwt` + `cimd` | 标准 MCP OAuth：客户端自动发现授权服务器，跳转浏览器登录并授权 | 第二阶段可选：需要额外的授权同意页；只有接入 claude.ai 网页版自定义连接器（不能自带请求头）时才必须 |
| 复用现有 `bearer` 插件 + 会话 token | 零开发 | 不采用：会话 token 会过期，泄露后等同于完整登录态，也无法限制权限 |

接入命令：

```bash
claude mcp add --transport http ai-insight https://<server-host>/mcp \
  --header "x-api-key: <在 web 设置页生成的 key>"
```

接入 API Key 后，web 端没有用到的 `bearer` 插件可以一并移除，减少一种认证入口。

## 4. 数据模型调整

定位与生命周期见 [ai-scenarios.md](ai-scenarios.md)。在现有 `ideas` 表上增加状态，不新建表：

| 字段 | 说明 |
| --- | --- |
| `status` | `open`（默认，放着）/ `project`（发展为项目）/ `superseded`（被取代）/ `dropped`（不需要了） |
| `supersededBy` | 可空，取代它的记录 ID；仅在 `superseded` 时有值 |
| `link` | 可空，项目所在的位置（repo、issue 或文档的 URL）；仅在 `project` 时有值 |

- 状态变更时，服务端在同一批写入中追加一条回复，记录"状态从 X 变为 Y，原因：……"。这样历史就保存在线索里，不需要额外的历史表。
- 状态只放在根记录上，回复没有状态。
- 列表接口默认只返回 `open` 和 `project`，加参数才返回过时的记录。

## 5. 工具设计

原则：工具少而粗粒度；返回紧凑的 JSON，每条记录带 web 链接 `url`；用 annotations 标注只读或写入，让 Claude Code 的权限提示有意义；不提供删除工具。

| 工具 | 类型 | 说明 |
| --- | --- | --- |
| `search_ideas` | 只读 | 关键词、标签、状态筛选；结果中被取代的记录附带取代者的摘要，方便沿"取代"链找到当前结论。第一阶段用 `LIKE`，数据多了再换成 FTS5（trigram 分词器支持中文） |
| `list_ideas` | 只读 | 按状态、标签、时间（`since` / `staleFor`）列出；`preview` 模式下正文只返回前 200 字符 |
| `get_thread` | 只读 | 给任意记录 ID，返回根记录、全部回复，以及状态和链接 |
| `list_tags` | 只读 | 所有标签及其使用次数 |
| `capture` | 写入 | 新建一条根记录；可选 `supersedes: id`，在同一批写入中把旧记录标记为被取代 |
| `append` | 写入 | 在已有记录下追加一条回复（进展、补充） |
| `update_idea` | 写入 | 修改正文或标签 |
| `set_status` | 写入 | 设置状态：`project` 需要 `link`，`superseded` 需要 `supersededBy`，`dropped` 需要 `reason` |
| `rename_tag` | 写入 | 批量重命名或合并标签 |

"语义检索"在这一阶段由 Claude 自己完成：用 `search_ideas` / `list_ideas` 把候选拉回来，在上下文里判断是否相关。个人记录的规模完全够用，不需要向量库。

## 6. 工作流：MCP Prompts

Prompt 在服务端定义，随部署一起更新，在 Claude Code 中显示为 `/mcp__ai-insight__<name>`：

| Prompt | 做什么 |
| --- | --- |
| `capture` | 从当前对话中提炼值得保留的内容，写成自包含的短记录；先查相关的旧记录，提议新建、追加或取代，确认后写入 |
| `recall <topic>` | 回想某个主题的已有记录，沿"取代"链给出当前有效的结论和对应的项目链接 |
| `promote <id>` | 把记录发展为项目（issue、文档或开始实现），完成后设为 `project` 并附上链接 |
| `triage` | 逐条过一遍放置较久的 `open` 记录，提议继续放着、推进或不需要了，确认后执行 |
| `tidy-tags` | 合并近义标签，确认后执行 |

此外在全局 `CLAUDE.md` 中加一条约定，让 Claude 在开工前主动回想、在对话出现结论时提醒记录（见 [ai-scenarios.md](ai-scenarios.md) 4.2）。

## 7. 实施步骤

| 阶段 | 内容 | 验证 |
| --- | --- | --- |
| P0 验证可行性 | 接入 api-key 插件；搭建 `/mcp` 端点和只读工具；把查询逻辑从路由抽到 `ideas.service` 供 REST 和 MCP 共用 | 本地 `claude mcp add` 连上 dev server，能搜索和读取记录；为 MCP 端点写集成测试 |
| P1 记录与生命周期 | `status` / `supersededBy` / `link` 迁移；写入类工具；5 个 Prompt；web 端 API Key 管理页、状态展示与筛选、"被取代"和"项目"链接 | 跑通一次完整流程：capture → recall → promote / supersede → web 上可见 |
| P2 可选 | FTS5 全文检索；OAuth 以接入 claude.ai 网页版；向量检索（Workers AI `bge-m3` 加 Vectorize，免费额度内） | 只在数据量大到关键词检索不够用时再做 |

## 8. 风险与待确认

- **规范版本**：SDK v2 实现的是 2026-07-28 版规范，Cloudflare 文档说明同一端点也能服务旧版的无状态客户端。P0 需要实测当前版本的 Claude Code 能否正常连接。
- **Workers 兼容性**：SDK v2 官方提供了 Workers 示例，但仍要确认打包体积，以及在 `nodejs_compat` 下没有问题。
- **工具输出里的提示注入**：想法内容都是用户自己写的，风险低；但工具返回的内容应放在明确的数据字段里，不拼进说明文字。
- **API Key 泄露**：权限只给 `ideas` 的读写；设置过期时间；web 端可以随时吊销。

## 参考

- [MCP TypeScript SDK v2](https://ts.sdk.modelcontextprotocol.io/v2/)、[Hono 适配说明](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/serving/hono.md)
- [Cloudflare：MCP handler API](https://developers.cloudflare.com/agents/model-context-protocol/apis/handler-api/)、[Agents SDK v0.20 / MCP SDK v2 更新日志](https://developers.cloudflare.com/changelog/post/2026-07-27-agents-sdk-v0.20.0-mcp-sdk-v2/)
- Better Auth：[API Key 插件](https://better-auth.com/docs/plugins/api-key)、[MCP 插件](https://better-auth.com/docs/plugins/mcp)
- [Workers AI 定价](https://developers.cloudflare.com/workers-ai/platform/pricing/)、[Vectorize 定价](https://developers.cloudflare.com/vectorize/platform/pricing/)
