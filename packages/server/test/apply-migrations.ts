import { applyD1Migrations } from "cloudflare:test";
import { env } from "cloudflare:workers";

// Setup files run outside the per-test-file storage isolation, and may be run
// multiple times. `applyD1Migrations()` only applies migrations that haven't
// already been applied, therefore it is safe to call this function here.
const db = env.DB;
if (!db) {
	throw new Error("DB binding is not defined");
}
await applyD1Migrations(db, env.TEST_MIGRATIONS);
