# Ideas 前端与 UI 样式指南

前端采用 **Panda CSS v2 + `@base-ui/react` + Material Design 3 语义色表**（烟灰玫瑰主色 `#B84A6E`），零运行时 CSS，支持 Light / Dark 自动切换。

## 从哪些文件开始看

| 修改目标 | 文件 |
| --- | --- |
| MD3 语义色表生成（唯一色板源） | [md3-theme.ts](../packages/web/src/styles/md3-theme.ts) |
| Panda 全局 Token、圆角与 Elevation 阴影 | [panda.config.ts](../packages/web/panda.config.ts) |
| MD3 动效 Token（缓动、时长、弹簧 → CSS `linear()`） | [md3-motion.ts](../packages/web/src/styles/md3-motion.ts) |
| 状态层、焦点环、页面切换标记 | [md3-interaction.ts](../packages/web/src/styles/md3-interaction.ts) |
| 共享基础 UI 原语（Button / Field / AlertDialog 等） | [components/ui/index.ts](../packages/web/src/components/ui/index.ts) |
| 全套组件效果与配色质感演示页 | [ui-demo.tsx](../packages/web/src/routes/ui-demo.tsx)（访问 `/ui-demo`） |
| 列表、标签筛选和分页 | [IdeaListPage.tsx](../packages/web/src/modules/ideas/pages/IdeaListPage.tsx) |
| 创建、编辑想法 | [IdeaCreatePage.tsx](../packages/web/src/modules/ideas/pages/IdeaCreatePage.tsx)、[IdeaEditPage.tsx](../packages/web/src/modules/ideas/pages/IdeaEditPage.tsx) |
| 讨论线索、添加回复、删除后的跳转 | [IdeaPreviewPage.tsx](../packages/web/src/modules/ideas/pages/IdeaPreviewPage.tsx) |
| 正文、标签输入与提交校验 | [IdeaForm.tsx](../packages/web/src/modules/ideas/components/IdeaForm.tsx) |
| 单条想法卡片与删除确认弹窗 | [IdeaEntry.tsx](../packages/web/src/modules/ideas/components/IdeaEntry.tsx) |
| 页面宽度、间距和标题布局 | [IdeaPage.tsx](../packages/web/src/modules/ideas/components/IdeaPage.tsx) |
| HTTP 请求 | [api.ts](../packages/web/src/modules/ideas/api.ts) |
| 查询缓存键 | [queries/index.ts](../packages/web/src/core/queries/index.ts) |

## 样式与组件约定

1. **MD3 Tokens 集中管理**：[md3-theme.ts](../packages/web/src/styles/md3-theme.ts) 在构建期通过 Google 官方 `@material/material-color-utilities` 生成全套 Light / Dark 语义色，由 [panda.config.ts](../packages/web/panda.config.ts) 注册为 `md.*` 语义 Token。组件中只写语义名（如 `md.primary`、`md.surfaceContainerLowest`、`elevation1`），不写散落硬编码色值。
2. **克制使用 Panda CSS**：只使用 `css()` 与 `cva()`（标准 CSS 属性名 + TypeScript 自动补全），不引入 JSX style props、`styled()` factory 或 `slotRecipes` 等复杂抽象。
3. **行为与无障碍交由 Base UI**：表单字段绑定使用 `@base-ui/react/field`，删除二次确认弹窗使用 `@base-ui/react/alert-dialog`；后续新增 Dialog、Combobox、Menu、Popover、Tabs、Toast 等复杂交互组件时直接从 `@base-ui/react` 按需引入。
4. **MD3 组件与字体**：组件清单、用法与 `textStyle` 字体阶梯见 [md3-components.md](md3-components.md)，新代码优先使用其中的组件。
5. **MD3 动效与形状变化**：只使用 `easings` / `durations` / `animations` token，可交互元素组合 `stateLayerClass` + `focusRingClass`，详见 [md3-motion-and-shape.md](md3-motion-and-shape.md)。
6. **MD3 Shape Scale 与层级**：严格遵循 Google Material Design 3 Shape Scale（`none 0px` / `xs 4px` 输入框 / `sm 8px` 标签 Chip / `md 12px` 卡片与提示条 / `lg 16px` 独立容器 / `xl 28px` 弹窗 / `full` 按钮）与 MD3 Elevation 1~3 阴影阶梯。

## 数据与交互

- 列表按标签分别缓存，并使用接口返回的 `cursor` 加载下一页。
- Ideas 页面重新进入时刷新过期缓存；成功退出登录后清除缓存，避免换账号时复用上一位用户的数据。
- 新建和编辑提交正文及标签，成功后刷新列表；编辑也会刷新讨论线索。
- 详情接口允许使用回复 ID 查询整条线索；添加回复始终使用根想法 ID，保持两级结构。
- 删除请求使用服务端返回的 ID 列表清理缓存。删除根想法返回列表页，删除当前回复返回根想法。
- 标签逐个添加，保留标签中的逗号；自动去除首尾空格，避免重复标签，并校验最多 10 个、每个最多 50 字符。

## 验证

在仓库根目录运行：
- `bun lint`（构建服务端类型 + 生成 Panda `styled-system` + TypeScript 7 类型检查 + Biome 检查）
- `bun run test`（服务端真实 D1 集成测试 + 前端 Vitest/JSDOM 单测）
- `bun run build:web`（前端 Vite 8 生产构建与 SPA 预渲染）

## MD3 动效与形状变化

已完成，规范、数值来源与使用约定见 [md3-motion-and-shape.md](md3-motion-and-shape.md)。

- [x] **MD3 Motion（动效体系）**：缓动与时长 token；Expressive 弹簧在构建期编译为 CSS `linear()`；Dialog 进入和退出；TanStack Router View Transition 实现 fade through 页面切换；`prefers-reduced-motion` 在 token 层统一处理。
- [x] **MD3 Shape Morphing（形状变化）**：按钮按下时圆角收紧（effects 弹簧）；`ToggleButton` 选中时圆形与方形互换（spatial 弹簧），基于 `@base-ui/react/toggle` 的 `data-pressed`。
- [x] **MD3 组件补齐**：字体 textStyles、`IconButton`、`Card`、`FilterChip`、`Snackbar`、`TopAppBar`，`TextField` / `TextArea` 改为浮动标签，详见 [md3-components.md](md3-components.md)。
- [ ] **业务页面改用新组件**：见 [md3-components.md](md3-components.md) 第 4 节。
