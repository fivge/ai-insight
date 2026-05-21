# AI insight

## 0x01 quick start

```bash
bun i

bun dev

bun run deplop
```

## 0x02 env

<https://developers.cloudflare.com/workers/configuration/environment-variables/>

### process.env

`.dev.vars`

When you enable nodejs_compat and the nodejs_compat_populate_process_env compatibility flag (enabled by default for compatibility dates on or after 2025-04-01), environment variables are available via the global process.env.

### `Bindings` type

```bash
bun run cf-typegen
```

<https://hono.dev/docs/helpers/factory>

## 0x03 cloudflare worker

> nodejs compat

<https://developers.cloudflare.com/workers/runtime-apis/nodejs/>

```jsonc
 "compatibility_flags": ["nodejs_compat"],
```

## 0x03 db & ORM

### 1. d1

#### 1.1 update db

```bash
# local
bunx wrangler d1 execute DB --local --file=./db/demo.sql
bunx wrangler d1 execute DB --local --command="SELECT * FROM Customers"

# remote
bunx wrangler d1 execute DB --remote --file=./db/demo.sql
```

```bash
# delete db local
rm -rf .wrangler/state/v3/d1

# delete db remote
bunx wrangler d1 delete DB

# delete worker
bunx wrangler delete ai-insight
```

#### 1.2 update db with ORM

add/edit a schema in `src/db/schema`, and update db local/remote

```bash
bun db:generate
bun db:migrate:local
bun db:migrate:remote
```

### 2. ORM

> demo

```typescript
app.get("/user", async (c) => {
  const db = drizzle(c.env.DB);
  const result = await db.select().from(users).all();
  return c.json({ foo: "bar", result });
});
```

## 0x04 middleware

### 1. auth

#### `better-auth` integrations

<https://github.com/better-auth/better-auth>

1. update config
2. generate ORM schema
3. update db
4. snake case mapping

> create secret

```bash
bunx auth secret
# or like
openssl rand -base64 32
```

> generate schema

```bash
bun better-auth-gen-schema
# or
bunx --bun auth generate --config src/core/auth/config.cli.ts --output ./src/db/schema/auth-schema.ts --yes
```

```bash
bunx --bun auth@latest generate --config src/core/auth/auth-config.ts --output ./src/db/schema/
bunx --bun auth generate --config src/core/auth/config.cli.ts --output ./src/db/schema/auth-schema.ts
```

> snake case mapping

```bash
bun run scripts/generate-mapping.ts
```

update `src/core/auth/index.ts`

## 0x06 upgrade

```bash
bun x auth upgrade
```