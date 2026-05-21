import { type DrizzleD1Database, drizzle } from "drizzle-orm/d1";
import { honoFactory } from "@/core/factory";
import * as schema from "@/db/schema";

declare module "hono" {
	interface ContextVariableMap {
		db: DrizzleD1Database<typeof schema>;
	}
}

export const dbMiddle = honoFactory.createMiddleware(async (c, next) => {
	if (!c.var.db) {
		// { casing: "snake_case" }
		const db = drizzle(c.env.DB, { schema });
		c.set("db", db);
	}

	await next();
});
