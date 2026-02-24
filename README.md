# AI insight

## quick start

```bash
bun i

bun dev

bun run deplop
```

## env

### `Bindings` type

```bash
bun run cf-typegen
```

<https://hono.dev/docs/helpers/factory>

## db

```bash
# local
bunx wrangler d1 execute DB --local --file=./db/demo.sql
bunx wrangler d1 execute DB --local --command="SELECT * FROM Customers"

# remote
bunx wrangler d1 execute DB --remote --file=./db/demo.sql
```

```bash
# delete db
bunx wrangler d1 delete DB

# delete worker
bunx wrangler delete ai-insight
```
