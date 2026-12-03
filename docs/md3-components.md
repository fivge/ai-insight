# MD3 组件清单（components/ui）

共享 UI 原语全部位于 [components/ui](../packages/web/src/components/ui)，统一从 [index.ts](../packages/web/src/components/ui/index.ts) 导出。动效、形状、状态层的规范与数值来源见 [md3-motion-and-shape.md](md3-motion-and-shape.md)；所有组件都可以在 `/ui-demo` 页面直接体验。

## 1. 字体（Type Scale）

[md3-typography.ts](../packages/web/src/styles/md3-typography.ts) 是 MD3 字号阶梯的唯一来源（数值取自 Compose Material 3 的 `TypeScaleTokens`），由 [panda.config.ts](../packages/web/panda.config.ts) 注册为 Panda `textStyles`：

| 角色 | 用途示例 |
| --- | --- |
| `displayLarge/Medium/Small` | 极少使用的大号展示文字 |
| `headlineLarge/Medium/Small` | 页面主标题；`headlineSmall` 用于弹窗标题 |
| `titleLarge/Medium/Small` | 顶栏标题（`titleLarge`）、卡片和区块标题（`titleMedium`）、Alert 标题（`titleSmall`） |
| `bodyLarge/Medium/Small` | 正文、输入框文字（`bodyLarge`）、说明文字（`bodyMedium`、`bodySmall`） |
| `labelLarge/Medium/Small` | 按钮、Chip（`labelLarge`）、小标签 |

每个角色还有 M3 Expressive 的加粗版本 `<role>Emphasized`（如 `titleMediumEmphasized`）。

```ts
css({ textStyle: "titleMedium" });
```

约定：新代码不再写 `fontSize` / `fontWeight` / `lineHeight` 组合，一律使用 `textStyle`。

## 2. 组件一览

| 组件 | 基于 | 要点 |
| --- | --- | --- |
| `Button` | 原生 `button` | `variant`：primary / tonal / secondary / danger / ghost；`size`：sm 32px / md 40px / lg 56px；`shape`：round / square；按下时圆角收紧 |
| `ToggleButton` | Base UI `Toggle` | 选中时圆形与方形互换（spatial 弹簧） |
| `IconButton` | 原生 `button` 或 Base UI `Toggle` | 见 2.1 |
| `Card` | Base UI `useRender` | 见 2.2 |
| `FilterChip` | Base UI `Toggle` | 见 2.3 |
| `Tag` / `TagList` | — | 只读或可移除的 Chip（tonal / outlined） |
| `TextField` / `TextArea` | Base UI `Field` | 见 2.4 |
| `Snackbar` | Base UI `Toast` | 见 2.5 |
| `TopAppBar` | — | 见 2.6 |
| `Alert` / `EmptyState` / `ConfirmDialog` / `Spinner` | — | 见 [md3-motion-and-shape.md](md3-motion-and-shape.md) 4.3 |

### 2.1 IconButton

```tsx
<IconButton aria-label="Edit"><Pencil /></IconButton>
<IconButton variant="tonal" size="lg" shape="square" aria-label="Add"><Plus /></IconButton>
<IconButton aria-label="Bookmark" pressed={saved} onPressedChange={setSaved}><Bookmark /></IconButton>
```

- `aria-label` 为必填（类型层面强制），因为没有可见文字。
- `variant`：standard / filled / tonal / outlined；`size` 和 `shape` 与 `Button` 共用 [button-shape.ts](../packages/web/src/components/ui/button-shape.ts)，所以宽高、圆角、按下形变完全一致。
- 传入 `pressed`、`defaultPressed` 或 `onPressedChange` 任意一个即成为切换按钮，选中时使用 Expressive 的 `Selected*` 配色，并与 `ToggleButton` 一样做圆形与方形互换。

### 2.2 Card

```tsx
<Card variant="outlined">静态内容</Card>
<Card interactive render={<Link to="/ideas/$id" params={{ id }} />}>可点击卡片</Card>
```

- `variant`：elevated（`surfaceContainerLow` + Elevation 1）/ filled（`surfaceContainerHighest`）/ outlined（`surface` + `outlineVariant` 描边）；圆角统一为 `md`（12px）。
- `padding`：none / md（16px）/ lg（移动端 16px，`sm` 以上 24px）。
- `interactive` 会追加状态层、焦点环和按钮样式重置，悬停时抬升一级阴影；必须配合可聚焦的 `render`（`<button>` 或路由 `<Link>`），否则键盘用户无法到达。

### 2.3 FilterChip

```tsx
<FilterChip pressed={active} onPressedChange={setActive}>roadmap</FilterChip>
```

未选中时为 `outlineVariant` 描边；选中后填充 `secondaryContainer`，左侧对勾从 0 展开到 18px，同时左内边距从 16px 收到 8px（spatial 弹簧），整体宽度平滑变化。对勾为装饰元素（`aria-hidden`），选中状态通过 `aria-pressed` 暴露。

### 2.4 TextField / TextArea（浮动标签）

MD3 Outlined text field：标签静止时位于输入框内；聚焦或有值时缩小到 75% 并移到上边框的缺口（notch）中。

- 实现完全依赖 CSS，不需要 JS 维护"是否有值"：输入框总是带 `placeholder`（调用方未传时为 `" "`），用 `:is(input, textarea):is(:focus, :not(:placeholder-shown)) ~ label` 判断浮动，因此受控值、默认值和浏览器自动填充都能正确浮动。
- 描边是一对 `fieldset` / `legend`（与 MUI 相同的做法），`legend` 中放一份不可见的标签文字来撑出缺口宽度；整个 `fieldset` 带 `aria-hidden`，不会产生额外的 `group` 角色。
- 有真实 `placeholder` 时，未聚焦状态只显示标签，聚焦后标签上浮、占位文字出现，与 MD3 规范一致。
- `size`：md 为 40px 紧凑高度（列表页内联表单），lg 为规范的 56px 高度（登录注册等表单）。
- 状态色：聚焦 `primary` 2px 描边、错误 `error`、禁用 `onSurface` 38%；悬停描边变为 `onSurface`。
- 公共 props 未变（`label`、`description`、`errorMessage`、`isInvalid`、`required`、`value` / `onValueChange` 等），业务代码无需修改即可获得新外观。

### 2.5 Snackbar

```tsx
// 根部包一次
<SnackbarProvider>{children}</SnackbarProvider>

// 任意组件内
const snackbar = useSnackbar();
snackbar.show({ message: "Idea deleted", actionLabel: "Undo", onAction: restore });
snackbar.show({ message: "You are offline", dismissible: true, timeout: 0, priority: "high" });
```

- 外观：`inverseSurface` 背景、`xs` 圆角、Elevation 3，宽 288–568px，底部居中，距底 16px；操作按钮使用 `inversePrimary` 文字色。
- 同一时间只显示一条（`limit={1}`），新消息会替换旧消息；点击操作按钮后自动关闭。
- 进入时从下方 24px 淡入，退出淡出；支持向下或向右滑动关闭。
- `priority: "high"` 用于错误类消息（屏幕阅读器以 assertive 方式播报）。
- Base UI 会给关闭按钮（`Toast.Close`）加 `aria-hidden`：它仍可通过键盘聚焦，通知区域本身可以用 F6 到达；测试中请用 `getByLabelText("Dismiss")` 查询。

### 2.6 TopAppBar

```tsx
<TopAppBar
	title="Ideas"
	navigation={<IconButton aria-label="Back" onClick={goBack}><ArrowLeft /></IconButton>}
	actions={<IconButton aria-label="Sign out" onClick={signOut}><LogOut /></IconButton>}
/>
```

- 64px 高、吸顶；标题渲染为 `<h1>`（`titleLarge`）。
- `variant`：small（标题居左）/ centerAligned（标题居中）。
- 页面滚动后自动带上 `data-scrolled`，背景从 `surface` 过渡到 `surfaceContainer`（MD3 规定不加阴影）；内部区域滚动时可用 `scrolled` 手动控制。

## 3. 样式实现约定

1. **一个 CSS 属性只由一个 recipe 负责**。Panda 生成的是原子类，两个 recipe 同时设置同一属性时，生效的是样式表中靠后的那个，与 `cx()` 的参数顺序无关。例如边框颜色只由颜色 recipe 设置，形状 recipe 不碰它；同时依赖两个维度的属性（如"尺寸 × 内容类型"决定的内边距）只写在 `compoundVariants` 中。
2. **跨文件共享样式用导出的 `css()` 类或 `cva` 函数**，不要导出常量再在别的文件里拼进 `css()` 的键或值，Panda 的静态提取看不到它们。
3. **测试中的冲突检查**：[atomic-classes.ts](../packages/web/src/components/ui/__tests__/atomic-classes.ts) 提供 `conflictsInTree(container)`，检查同一元素上是否有两个原子类设置了同一属性；新组件的测试应覆盖各个 variant 组合。

## 4. 第 2 步：业务代码迁移（待做）

组件层已就绪，业务页面尚未改用新组件，后续逐项替换：

- 手写的 `fontSize` / `fontWeight` 改为 `textStyle`。
- 各页面顶栏改为 `TopAppBar`，返回、退出等图标按钮改为 `IconButton`。
- 想法列表卡片改为 `<Card variant="outlined" interactive render={<Link … />}>`。
- 标签筛选改为 `FilterChip`。
- 保存、删除等操作结果改用 `Snackbar` 提示（删除可提供"撤销"）。
- 检查各处 `TextField` 的 `size` 是否合适（登录注册用 lg，列表内联表单用 md）。
