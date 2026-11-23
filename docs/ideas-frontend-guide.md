# Ideas 前端与 S2 阅读说明

Ideas 页面使用 React Spectrum S2。页面代码负责数据与导航，组件代码负责表单和内容展示。

## 从哪些文件开始看

| 修改目标 | 文件 |
| --- | --- |
| 列表、标签筛选和分页 | [IdeaListPage.tsx](../packages/web/src/modules/ideas/pages/IdeaListPage.tsx) |
| 创建、编辑想法 | [IdeaCreatePage.tsx](../packages/web/src/modules/ideas/pages/IdeaCreatePage.tsx)、[IdeaEditPage.tsx](../packages/web/src/modules/ideas/pages/IdeaEditPage.tsx) |
| 讨论线索、添加回复、删除后的跳转 | [IdeaPreviewPage.tsx](../packages/web/src/modules/ideas/pages/IdeaPreviewPage.tsx) |
| 正文、标签输入与提交校验 | [IdeaForm.tsx](../packages/web/src/modules/ideas/components/IdeaForm.tsx) |
| 单条想法的外观、删除确认框 | [IdeaEntry.tsx](../packages/web/src/modules/ideas/components/IdeaEntry.tsx) |
| 页面宽度、间距和标题布局 | [IdeaPage.tsx](../packages/web/src/modules/ideas/components/IdeaPage.tsx) |
| HTTP 请求 | [api.ts](../packages/web/src/modules/ideas/api.ts) |
| 查询缓存键 | [queries/index.ts](../packages/web/src/core/queries/index.ts) |

## 如何读 S2 样式

普通 HTML 元素用 `className={style({...})}`。属性大多与 CSS 对应：`display: "flex"`、`gap: 24`、`padding: 16`。

```tsx
<div className={style({
  display: "flex",
  flexDirection: { default: "column", sm: "row" },
  gap: 16,
})} />
```

这表示默认纵向布局，达到 `sm` 断点后横向布局，元素间距为 16。常用特殊值：`width: "full"` 表示占满宽度，`font: "body-lg"` 是正文排版，`backgroundColor: "layer-1"` 是随配色模式变化的背景 token。

S2 组件用 `styles`（复数）调整宽度、间距等布局，内部视觉由 S2 提供：

```tsx
<TextArea label="Idea" styles={style({ width: "full" })} />
<Button variant="accent" isPending={isSaving}>Save</Button>
```

组件上的 `label`、`description`、`errorMessage` 分别提供标签、说明、错误信息；`isInvalid` 表示校验失败；`isDisabled` 阻止操作；`isPending` 显示按钮加载状态。按钮使用 `onPress`，文本框使用 `onChange(value)`。

`Heading`、`Content` 等是特定组件的插槽，例如 `InlineAlert` 内部的标题与正文。页面自己的标题使用 `h1`、`h2`，配合 `style({ font: ... })`。

## 数据与交互

- 列表按标签分别缓存，并使用接口返回的 `cursor` 加载下一页。
- Ideas 页面重新进入时刷新过期缓存；成功退出登录后清除缓存，避免换账号时复用上一位用户的数据。
- 新建和编辑提交正文及标签，成功后刷新列表；编辑也会刷新讨论线索。
- 详情接口允许使用回复 ID 查询整条线索；添加回复始终使用根想法 ID，保持两级结构。
- 删除请求使用服务端返回的 ID 列表清理缓存。删除根想法返回列表页，删除当前回复返回根想法。
- 标签逐个添加，保留标签中的逗号；自动去除首尾空格，避免重复标签，并校验最多 10 个、每个最多 50 字符。

## 验证

在仓库根目录运行 `bun lint`；在 `packages/web` 运行 `bun run test --run` 和 `bun run build`；在 `packages/server` 运行 `bun run test --run`。

前端测试使用真实 S2 组件验证表单和删除确认交互，HTTP 响应使用测试数据。JSDOM 不实现真实布局，因此手机排版、滚动分页和视觉效果仍需在浏览器中检查。

官方参考：[S2 样式](https://react-spectrum.adobe.com/styling)、[Style Macro](https://react-spectrum.adobe.com/style-macro)。
