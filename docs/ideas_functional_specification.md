# Ideas (想法) 模块功能说明书

`ideas` 模块是 AI Insight 的核心功能模块，为用户提供轻量级想法记录、知识整理、以及双层线索（Parent-Child Threads）的归档管理。

---

## 1. 业务概念设计

`ideas` 采用扁平与两级层级的混合设计：
* **Root Idea (根想法)**：用户直接发布的主体想法，可包含多个标签 (`tags`)。
* **Thread Reply (子想法/讨论线索)**：归属于某一 Root Idea 的补充或跟进想法。通过 `parentId` 关联 Root Idea。
* **双层级约束**：不支持多级嵌套。只有 Root Idea (即 `parentId` 为空的记录) 才能拥有子 Thread。

---

## 2. 数据库设计 (Drizzle Schema)

数据表 `ideas` 定义如下：

| 字段名 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | `text` | Primary Key, Default: UUID | 唯一标识符 |
| `userId` | `text` | Not Null, References `user.id` | 所属用户 ID |
| `parentId` | `text` | Nullable, References `ideas.id` | 父想法 ID。若为空则为主想法；若非空则为回复 |
| `content` | `text` | Not Null | 想法内容（1 ~ 5000 字符） |
| `tags` | `text` (JSON) | Mode: JSON, Default: `[]` | 标签数组 (`string[]`) |
| `createdAt` | `integer` | Not Null, Timestamp | 创建时间 |
| `updatedAt` | `integer` | Not Null, Timestamp | 修改时间（自动触发更新） |
| `deletedAt` | `integer` | Nullable, Timestamp | 软删除时间 |

### 数据库索引
1. `idx_ideas_timeline`：基于 `(userId, parentId, createdAt)` 并在 `deleted_at IS NULL` 条件下建立的索引，用于优化 Timeline 分页列表查询。
2. `idx_ideas_thread_id`：基于 `parentId` 并在 `deleted_at IS NULL` 条件下建立的索引，用于快速检索某个根想法下的所有线程讨论。

---

## 2.1 客户端响应模型 (Client Response Model)

所有向客户端返回想法数据（单个或列表）的接口，均会通过 Service 层进行统一格式转换，使底层数据库模型转为更加安全的扁平化客户端数据结构。

**转换规则**：
* **内部敏感字段过滤**：移除 `userId`（所有权信息）、`parentId`（父子级联主键）、`deletedAt`（软删除标记时间）。
* **新增业务派生字段**：增加布尔值字段 `isThread`，以判断想法是否为子讨论线索（若数据库中原 `parentId` 非空则为 `true`，否则为 `false`）。

**客户端数据模型结构**：

| 属性名 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | `string` | 想法唯一 UUID 标识 |
| `content` | `string` | 想法正文内容 |
| `tags` | `string[]` | 标签数组 |
| `createdAt` | `Date` | 创建时间 |
| `updatedAt` | `Date` | 最后修改时间 |
| `isThread` | `boolean` | 是否为子回复/讨论线索（`true` 表示子回复，`false` 表示主想法） |

---

## 3. 接口规范 (API Endpoints)

所有 API 均经过 `authMiddleware` (鉴权) 和 `dbMiddleware` (绑定数据库实例)，接口均以 `/api/ideas` 开头。

### 3.1 获取想法列表 (支持标签过滤与游标分页)
* **路径**：`GET /`
* **参数**：
  * Query: `tag` (可选，字符串，用于按标签过滤)
  * Query: `cursor` (可选，毫秒时间戳，如 `?cursor=1716880000000`，只拉取该时间戳之前的数据)
  * Query: `limit` (可选，整数，默认为 `PAGE_SIZE` = 20，最大值为 `MAX_PAGE_SIZE` = 100)
* **行为**：
  * 获取当前登录用户拥有的、`parentId` 为空且未删除的 Root Ideas。
  * 默认按 `createdAt` 降序排列。
  * **标签检索**：利用 SQLite 的 `json_each` 函数精确过滤包含指定标签的想法。
  * **游标分页 (Limit+1 模式)**：
    * 服务端在查询数据库时，实际请求 `limit + 1` 条数据。
    * 若返回数据条数大于 `limit`，说明仍有下一页，此时对数据裁剪至 `limit` 大小，并将裁剪后最后一条数据（即第 `limit` 条想法）的创建时间戳作为 `nextCursor` 返回给客户端。
    * 若返回数据条数小于或等于 `limit`，说明已无下一页，返回的 `nextCursor` 为 `null`。
* **响应**：`200 OK`，返回结构如下：
  ```json
  {
    "list": [
      // 想法对象数组
    ],
    "nextCursor": 1716880000000 // 下一页的标识游标（时间戳毫秒数），若无下一页则为 null
  }
  ```

### 3.2 获取单个想法
* **路径**：`GET /:id`
* **参数**：
  * Param: `id` (必填，UUID)
* **行为**：
  * 获取当前登录用户拥有的、指定 ID 且未删除的想法（可以是 Root 也可以是 Thread）。
* **响应**：`200 OK`，返回单个想法对象；不存在或无权限返回 `404 Idea not found`。

### 3.3 创建根想法 (带输入校验与 Trim)
* **路径**：`POST /`
* **请求体**：
  ```json
  {
    "content": "想法内容",
    "tags": [" 标签1 ", " 标签2 "]
  }
  ```
* **行为**：
  * 创建一条根想法记录（`parentId` 自动置为 `null`）。
  * **标签校验与清洗**：
    * 单个想法最多支持绑定 10 个标签。
    * 对传入的 `tags` 执行首尾 `.trim()` 去除空格处理。
    * 过滤后单个标签长度必须在 1 ~ 50 字符之间。
* **响应**：`201 Created`，返回创建成功的想法对象。

### 3.4 修改想法
* **路径**：`PUT /:id`
* **参数**：
  * Param: `id` (必填，UUID)
* **请求体**：支持局部更新 (`Partial`)，但至少需提供一个更新字段。
  ```json
  {
    "content": "修改后的内容",
    "tags": ["新标签"]
  }
  ```
* **行为**：
  * 更新指定 ID 且未删除的想法，标签同样执行相同的校验与首尾 Trim 清洗。
* **响应**：`200 OK`，返回修改后的想法对象；未找到或无权限返回 `404 Idea not found or you do not have permission to update it`。

### 3.5 删除想法 (级联软删除)
* **路径**：`DELETE /:id`
* **参数**：
  * Param: `id` (必填，UUID)
* **行为**：
  * 软删除指定 ID 的想法（将 `deletedAt` 设为当前时间）。
  * **级联逻辑**：如果被删除的是 Root Idea，则会同时软删除其关联的所有子 Thread (`parentId = id`)。
* **响应**：`200 OK`，返回被软删除的 ID 列表 `{ id: [deleted_ids] }`；未找到或无权限返回 `404 Idea not found or you do not have permission to delete it`
。

### 3.6 获取指定想法的讨论线索 (智能溯源)
* **路径**：`GET /:id/thread`
* **参数**：
  * Param: `id` (必填，想法 UUID，支持 Root ID 或任意子 Thread ID)
* **行为**：
  * **智能溯源**：检查指定 ID 节点，若其为子 Thread (即 `parentId` 非空)，则自动将其追溯定位至根节点，确保返回整条线索链。
  * 返回根想法本身以及所有该根节点下的子想法。
  * 按 `createdAt` 升序排列。
* **响应**：`200 OK`，返回线索数组；如果该想法不存在，返回 `404 Idea not found`。

### 3.7 在指定想法下创建子 Thread
* **路径**：`POST /:id/thread`
* **参数**：
  * Param: `id` (必填，根想法 UUID)
* **请求体**：
  ```json
  {
    "content": "跟进想法内容",
    "tags": ["标签"]
  }
  ```
* **行为**：
  * 校验目标根想法 `id` 是否存在、且其 `parentId` 是否为空（确保非嵌套）。
  * 创建一条子 Thread 记录，`parentId` 设为 `id`。
* **响应**：`201 Created`，返回新创建 of 子 Thread 对象。
