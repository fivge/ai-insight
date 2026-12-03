# MD3 动效与形状变化（Motion & Shape Morphing）

本文记录前端如何落地 Material Design 3（含 M3 Expressive）的动效体系与形状变化，以及每个数值的出处。目标是**贴近官方规范，同时克制**：动效只用来表达状态变化，不做装饰。

## 1. 数值来源

M3 官网页面多为图片，第三方转述的数值互相矛盾（例如 Expressive 弹簧的阻尼比，有的写 0.73，有的写 0.8）。因此所有数值都直接取自 **Jetpack Compose Material 3 源码中的 token 文件**（AOSP `androidx-main`，`compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/`）：

| 文件 | 用途 |
| --- | --- |
| `MotionTokens.kt` | 缓动曲线（Easing）与时长（Duration）刻度 |
| `StandardMotionTokens.kt` / `ExpressiveMotionTokens.kt` | 两套 Motion Scheme 的弹簧参数 |
| `ButtonXSmall/Small/MediumTokens.kt` | 按钮尺寸、圆角、按压与选中形状 |
| `Filled/FilledTonal/Outlined/TextButtonTokens.kt` | 按钮与切换按钮的颜色角色 |
| `StateLayerTokens.kt` | 状态层透明度 |
| `ShapeTokens.kt` | Shape Scale（4 / 8 / 12 / 16 / 28 px） |
| `Button.kt` / `ToggleButton.kt` | 形变动画分别使用哪一个弹簧 |

## 2. 动效 Token

全部由 [md3-motion.ts](../packages/web/src/styles/md3-motion.ts) 在构建期生成并注册到 [panda.config.ts](../packages/web/panda.config.ts)，用法与颜色 token 一致（只写语义名）。

### 2.1 缓动 + 时长（用于"转场"）

| Token | 值 |
| --- | --- |
| `emphasized` / `standard` | `cubic-bezier(0.2, 0, 0, 1)` |
| `emphasizedDecelerate`（进入） | `cubic-bezier(0.05, 0.7, 0.1, 1)` |
| `emphasizedAccelerate`（退出） | `cubic-bezier(0.3, 0, 0.8, 0.15)` |
| `standardDecelerate` / `standardAccelerate` | `cubic-bezier(0, 0, 0, 1)` / `cubic-bezier(0.3, 0, 1, 1)` |
| `legacy*` / `linear` | 兼容旧版 M2 曲线 |
| `short1`–`short4` | 50 / 100 / 150 / 200ms |
| `medium1`–`medium4` | 250 / 300 / 350 / 400ms |
| `long1`–`long4` | 450 / 500 / 550 / 600ms |
| `extraLong1`–`extraLong4` | 700 / 800 / 900 / 1000ms |

原则：**进入用 decelerate、退出用 accelerate，退出比进入短**。

### 2.2 弹簧（用于"组件状态"）

M3 Expressive 用弹簧物理驱动组件动效。CSS 没有原生弹簧，因此在构建期对阻尼振子求解析解，采样为 CSS `linear()` 缓动，并计算收敛时长（偏差 < 0.1%）。同名的 `easings.X` 与 `durations.X` 需配对使用。

当前使用 **Expressive** 方案（切换方法：修改 `MD3_MOTION_SCHEME`）：

| Token | 阻尼比 / 刚度 | 生成时长 | 过冲 | 适用 |
| --- | --- | --- | --- | --- |
| `fastSpatial` | 0.6 / 800 | 360ms | ≈9.5% | 小组件的位置、尺寸、形状 |
| `defaultSpatial` | 0.8 / 380 | 435ms | ≈1.5% | 中等元素的位移 |
| `slowSpatial` | 0.8 / 200 | 600ms | ≈1.5% | 大面积位移 |
| `fastEffects` | 1 / 3800 | 150ms | 0 | 小范围颜色、透明度 |
| `defaultEffects` | 1 / 1600 | 231ms | 0 | 颜色、透明度、阴影 |
| `slowEffects` | 1 / 800 | 327ms | 0 | 大面积淡入淡出 |

规则：**Spatial 只用于会移动或形变的属性**（`transform`、`border-radius`、尺寸），**Effects 只用于颜色、透明度、阴影**。一个元素同时有两类属性时，按属性分别写：

```ts
transitionProperty: "opacity, transform",
transitionDuration: "token(durations.defaultEffects), token(durations.defaultSpatial)",
transitionTimingFunction: "token(easings.defaultEffects), token(easings.defaultSpatial)",
```

### 2.3 减少动态效果（`prefers-reduced-motion`）

在 token 层统一处理，组件无需单独判断：

- `durations.*Spatial` 在 reduced motion 下变为 `0ms`，位移和形变瞬间完成；`*Effects` 保持不变，颜色与淡入淡出依然平滑。
- `animations.focusRing` / `pageEnter` / `pageExit` 在 reduced motion 下为 `none`。
- 使用固定时长的转场（如 Dialog）需自行用 `_motionReduce` 去掉位移，只保留淡入淡出。
- 环形进度指示器不受影响，因为它的转动本身就是状态信息。

## 3. 交互状态（[md3-interaction.ts](../packages/web/src/styles/md3-interaction.ts)）

| 导出 | 规范 |
| --- | --- |
| `stateLayerClass` | 状态层：`currentColor` 覆盖层，悬停 8%、聚焦 10%、按下 10%（`opacity` token `state.*`）；只在支持悬停的设备上显示悬停态；禁用时不显示；随宿主圆角一起形变 |
| `focusRingClass` | 焦点环：3px `secondary` 描边，外偏移 2px；出现时先扩到 8px 再收回 3px（Material Web 的做法） |
| `pageTransitionClass` | 标记页面主内容区，用于页面切换动画 |

两者通过 `cx(recipe(), stateLayerClass, focusRingClass)` 组合到可交互的组件上，取代过去的 `filter: brightness()` 和自定义 hover 底色。

## 4. 形状变化（Shape Morphing）

### 4.1 按钮尺寸与形状

[Button.tsx](../packages/web/src/components/ui/Button.tsx) 导出的 `buttonShapeRecipe` 被 `Button` 与 `ToggleButton` 共用：

| `size` | MD3 尺寸 | 高度 | 圆形 round | 方形 square | 按下 pressed | 图标 |
| --- | --- | --- | --- | --- | --- | --- |
| `sm` | XS | 32px | 16px | 12px | 8px | 20px |
| `md` | S | 40px | 20px | 12px | 8px | 20px |
| `lg` | M | 56px | 28px | 16px | 12px | 24px |

- "圆形"使用**高度的一半（px）**而不是 `9999px`：从 `9999px` 过渡到 `8px` 时，前面绝大部分时间视觉上没有任何变化，形变会显得卡顿。
- **普通按钮**按下时用 `defaultEffects`（不回弹）收紧圆角，这与 Compose `Button.kt` 的实现一致，官方特意避免回弹。
- **切换按钮**用 `fastSpatial`（有回弹）：选中后圆形变方形、方形变圆形，按下时再收紧到 pressed 圆角。按下的选择器优先级更高，所以按下态总是优先于选中态。

### 4.2 颜色角色

| `Button` variant | MD3 组件 | 容器 / 内容 |
| --- | --- | --- |
| `primary` | Filled | `primary` / `onPrimary`，静止 Elevation 0，悬停 Elevation 1 |
| `tonal` | Filled tonal | `secondaryContainer` / `onSecondaryContainer` |
| `secondary` | Outlined | 透明 / `onSurfaceVariant`，描边 `outlineVariant` |
| `ghost` | Text | 透明 / `primary` |
| `danger` | Filled（error 角色） | `error` / `onError` |

| `ToggleButton` variant | 未选中 | 选中 |
| --- | --- | --- |
| `filled` | `surfaceContainer` / `onSurfaceVariant` | `primary` / `onPrimary` |
| `tonal` | `secondaryContainer` / `onSecondaryContainer` | `secondary` / `onSecondary` |
| `outlined` | 描边 `outlineVariant` / `onSurfaceVariant` | `inverseSurface` / `inverseOnSurface` |

禁用态统一为：容器 `onSurface` 12%、内容 `onSurface` 38%（不再整体降低 opacity）。

`ToggleButton` 基于 `@base-ui/react/toggle`，选中时带 `data-pressed`，即 Panda 的 `_pressed`。注意 Panda 中 `_pressed` 表示**选中**，物理上的"按下"对应 `_active`。

### 4.3 其他组件

| 组件 | 改动 |
| --- | --- |
| Tag（Chip） | 32px 高、8px 圆角、`labelLarge` 字号、左右 16px；tonal 使用 `secondaryContainer`，outlined 描边使用 `outlineVariant`；可移除的 chip 新增时淡入并从 80% 弹到 100%；移除按钮带圆形状态层 |
| TextField / TextArea | MD3 浮动标签：标签静止在框内，聚焦或有值时缩小上浮到描边缺口中（纯 CSS，见 [md3-components.md](md3-components.md) 2.4）；聚焦描边加粗到 2px，不撑大外框 |
| ConfirmDialog | `scrim` 32% 遮罩；弹窗进入 `medium4` + `emphasizedDecelerate`，退出 `short4` + `emphasizedAccelerate`；标题 `headlineSmall`；取消按钮改为文字按钮 |
| Alert | 出现时淡入并下移就位 |
| 想法列表卡片 | Outlined card：静止 Elevation 0，悬停 Elevation 1 并叠加状态层，带焦点环；新条目淡入并上浮 |
| Spinner | MD3 环形进度指示器：外圈匀速旋转，弧线长度周期性伸缩 |
| IconButton / FilterChip / Card / Snackbar / TopAppBar | 新增组件，用法见 [md3-components.md](md3-components.md) |

## 5. 进入/退出与页面切换

- **Base UI 弹层**（Dialog、Popover、Menu 等）：新增条件 `_startingStyle` / `_endingStyle`，对应 `data-starting-style` / `data-ending-style`。与 Panda 内置的 `_starting`（CSS `@starting-style`）不是一回事。
- **普通元素挂载**：用 `_starting`，即 `@starting-style`，零 JS。只用于"用户操作后新出现"的元素（新增标签、错误提示、加载出来的列表项），不用于首屏大面积内容。
- **页面切换**：开启 TanStack Router 的 `defaultViewTransition`（底层是 `document.startViewTransition`），实现 MD3 "fade through"：旧页面在 100ms 内淡出，新页面在 300ms 的后 65% 内淡入，同时从 92% 放大到 100%。根节点不做动画，只有挂了 `pageTransitionClass` 的主内容区参与，顶栏保持不动。
  - 没有使用 React 19.3 的 `<ViewTransition>`：它只对 `startTransition` 内的更新生效，需要和路由导航单独协调；Router 内置方案更简单，而且覆盖所有导航。

## 6. 使用约定

1. 新组件不写 `ms` 或 `cubic-bezier` 的硬编码值，只用上面的 token。
2. 可点击的自定义元素一律组合 `stateLayerClass` + `focusRingClass`，不再自己写 hover 底色和 outline。
3. 需要回弹的只有"移动或形变"（Spatial）；颜色与透明度不回弹（Effects）。
4. 形变的圆角用具体 px 值（圆形取高度的一半），不要从 `full`（9999px）开始过渡。
5. `/ui-demo` 的 2b、2c、2d 三节可以直接体验形状变化和各条弹簧曲线（点击 Play）。

## 7. 何时引入 JS 动画库（Motion）

**现状：不引入，纯 CSS 加 token 已能覆盖现有全部动效**，没有运行时开销，也与 Base UI 的 CSS 动画检测机制天然契合。出现下面任一需求时，直接引入 [Motion](https://motion.dev)（原 Framer Motion），不必再重新选型：

| 需求 | CSS 的局限 | Motion 的能力 |
| --- | --- | --- |
| 普通元素的**退出动画**（如删除想法时卡片淡出） | 元素从 React 树中移除后立即消失 | `<AnimatePresence>` + `exit` |
| **布局动画**（删除后其余卡片平滑补位、重新排序） | 位置跳变无法过渡 | `layout` 属性 |
| **可打断的弹簧**（快速连点时保持速度连贯） | `linear()` 是固定曲线，中途反向会从当前值重新走完整条曲线，丢失速度 | 真实物理模拟，反向时保留速度 |
| **手势**（拖拽排序、滑动删除、下拉关闭抽屉） | 无法跟随手指，也无法利用松手时的速度 | `drag`，以及根据松手速度继续运动的惯性效果 |

Base UI 组件（Dialog、Popover、Menu 等）的进入和退出**继续使用 CSS**；Motion 只用于上表中 CSS 做不到的场景。

### 7.1 接入步骤

1. 安装：`cd packages/web && bun add motion`
2. 在应用根部（如 [router.tsx](../packages/web/src/router.tsx) 的 `Wrap`）包一层配置：

   ```tsx
   import { LazyMotion, MotionConfig, domMax } from "motion/react";

   <MotionConfig reducedMotion="user">
     {/* domMax 含 layout 与 drag；只需要 exit 和手势时可换成更小的 domAnimation */}
     <LazyMotion features={domMax} strict>
       {children}
     </LazyMotion>
   </MotionConfig>
   ```

   - `reducedMotion="user"`：在减少动态效果模式下自动关闭 transform 和 layout 动画，保留 opacity 和颜色变化，与第 2.3 节的 CSS 规则一致。
   - `LazyMotion` 搭配 `m` 组件，首屏约 5kb（完整的 `motion` 组件约 43kb）；`strict` 会阻止误用整包 `motion.*` 组件。features 也可以写成异步加载。
3. 组件中使用 `m.*` 组件，弹簧参数**一律取自** [md3-motion.ts](../packages/web/src/styles/md3-motion.ts) 的 `createMd3MotionSprings()`，不要手写 stiffness 和 damping：

   ```tsx
   import { AnimatePresence } from "motion/react";
   import * as m from "motion/react-m";
   import { createMd3MotionSprings } from "@/styles/md3-motion";

   const md3Springs = createMd3MotionSprings();

   <AnimatePresence initial={false}>
     {ideas.map((idea) => (
       <m.li
         key={idea.id}
         layout
         initial={{ opacity: 0, y: 12 }}
         animate={{ opacity: 1, y: 0 }}
         exit={{ opacity: 0, scale: 0.96 }}
         transition={{
           default: md3Springs.defaultSpatial, // 位移、尺寸、layout
           opacity: md3Springs.defaultEffects, // 透明度、颜色不回弹
         }}
       />
     ))}
   </AnimatePresence>
   ```

4. 用 Motion 接管的元素，要删掉它原有的 CSS `transition` 和 `_starting`，避免 CSS 和 JS 同时驱动同一个属性。

### 7.2 参数换算

MD3（Compose）的弹簧用**阻尼比 ζ**，Motion 用**绝对阻尼系数 c**：`c = 2 · ζ · √(k · m)`，由 `toMotionSpring()` 完成换算，并有单元测试覆盖。当前 Expressive 方案换算结果（m = 1）：

| Token | stiffness | damping |
| --- | --- | --- |
| `fastSpatial` | 800 | ≈33.9 |
| `defaultSpatial` | 380 | ≈31.2 |
| `slowSpatial` | 200 | ≈22.6 |
| `fastEffects` | 3800 | ≈123.3 |
| `defaultEffects` | 1600 | 80 |
| `slowEffects` | 800 | ≈56.6 |

切换 `MD3_MOTION_SCHEME` 时，CSS token 和 Motion 参数会一起更新。

### 7.3 如果要做 Base UI 弹层的 JS 动画

一般不需要。确实需要时按 Base UI 官方文档（`node_modules/@base-ui/react/docs/react/handbook/animation.md`）处理：把组件改为受控（`open`），在 `<Portal>` 上加 `keepMounted`，外层用 `<AnimatePresence>`；Base UI 会检测包含 `opacity` 的 Motion 动画，等它播放结束再卸载。

## 8. 未做 / 后续可选

- **Ripple 水波纹**：需要 JS 记录按下位置。M3 Expressive 已经主要用形变和状态层表达按压，暂不引入。
- **Button Group / 分段按钮的联动形变**（相邻按钮被挤压）：项目目前没有使用场景。
- **Wavy 进度条**等 Expressive 新组件：按需引入。
