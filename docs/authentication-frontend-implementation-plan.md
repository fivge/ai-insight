# 登录、注册与退出登录完善计划

## 概要

- 保留现有 Better Auth 服务端运行配置；D1、邮箱密码、username、bearer 和字段映射已经满足需求。
- 按 Better Auth 官方用法补齐客户端插件、认证状态、错误反馈与跳转逻辑。
- `/about` 保持公开，仅登录用户显示退出按钮。
- 暂不调整全局 CORS；仅补充认证集成测试。当前宽松配置仍作为后续安全优化项保留。

参考文档：

- [Better Auth 基础用法](https://better-auth.com/docs/basic-usage)
- [Better Auth Username 插件](https://better-auth.com/docs/plugins/username)
- [TanStack Start Authentication Overview](https://tanstack.com/start/latest/docs/framework/react/guide/authentication-overview)
- [TanStack Router Authenticated Routes](https://tanstack.com/router/latest/docs/framework/react/guide/authenticated-routes)

## 实现改动

### 认证客户端

- 为 `authClient` 注册 `usernameClient()`，使客户端类型和方法与服务端 `username()` 插件一致。
- 不改变服务端接口、数据库结构或公开 API。

### 登录与注册

- 为 `/login`、`/signup` 增加经过校验的 `redirect` 搜索参数；只接受站内绝对路径，非法值回退到 `/about`。
- 登录时根据输入是否为邮箱，分别调用 `signIn.email` 或 `signIn.username`。
- 注册时同时提交 `name`、`username`、`email` 和 `password`；当前用户名同时作为显示名称。
- 移除无邮件验证场景下无效的 `callbackURL` 依赖；成功后主动刷新 Router 认证状态并跳转到 `redirect` 或 `/about`。
- 登录、注册页面之间跳转时保留 `redirect`。
- 已登录用户访问登录或注册页时直接返回目标地址。
- 使用 `try/finally` 正确维护提交状态，防止重复提交；展示 Better Auth 返回的错误或网络错误。
- 补齐密码最小长度、用户名长度与字符规则、确认密码校验。
- 按 React Spectrum S2 规范使用 `InlineAlert` 聚合提交错误，并保留按钮的 `isPending` 无障碍状态。

### 退出登录

- `/about` 通过 `authClient.useSession()` 获取实时认证状态。
- 仅在存在会话时显示退出按钮；点击后调用 `authClient.signOut()`。
- 退出成功后刷新 Router 状态并替换导航到 `/login`，避免后退回到旧认证状态。
- 退出失败时保留当前页面并显示错误，按钮加载态始终在结束后恢复。
- 现有 `/_authed` 路由守卫继续负责 `/dashboard` 等私有页面，并将完整站内地址作为登录后的返回目标。

## 服务端评估

现有 Better Auth 服务端已包含以下能力，本次无需修改运行代码：

- D1 数据库存储。
- Email/Password 登录注册。
- Username 与 Bearer 插件。
- Better Auth 表字段的 snake_case 映射。
- `trustedOrigins` 与凭据型认证请求支持。
- 业务 API 的会话鉴权中间件。

全局 CORS 当前会回显任意 Origin，项目架构文档也已将其记录为待优化项。根据本次确认的范围，暂不改变这一运行行为，后续应单独收紧为明确的可信来源列表。

## 测试与验收

### 服务端集成测试

扩充 `packages/server/test/routes/auth.spec.ts`：

- 注册时提交并验证 username。
- 分别验证邮箱和用户名登录。
- 验证退出登录后原会话无法再通过 `get-session`。

### 前端验收场景

- 邮箱登录和用户名登录均能成功。
- 注册成功后自动登录并进入目标地址。
- 密码不一致、服务端错误和网络错误均显示明确反馈。
- 提交期间按钮进入 pending 状态，不能重复提交。
- 未登录访问 `/dashboard` 后，登录或注册能返回原地址。
- `/about` 未登录时不显示退出按钮，登录后显示。
- 退出成功后跳转 `/login`，会话状态同步更新。
- 直接构造外部或非法 `redirect` 时不会产生开放重定向。

### 验证命令

```bash
bun lint

cd packages/server
bun run test --run

cd ../web
bun run build
```

当前基线 `bun lint` 已通过。服务端测试在受限沙箱中可能因 Wrangler 日志目录和本地端口权限无法启动，需要在允许监听端口的环境中完成验证。

## 假设与边界

- `/about` 继续是公开页面，不移入 `/_authed`。
- 注册成功沿用 Better Auth 默认的自动登录行为。
- 用户名同时作为 Better Auth 必填的 `name`，本次不新增独立“显示名称”字段。
- 退出后默认进入 `/login`。
- 本次不修改 CORS、Cookie 策略、认证实例创建方式、迁移文件或接口实现。
