import { drizzle } from "drizzle-orm/d1";
import { honoFactory } from "@/core/factory";
import * as schema from "@/db/schema";

export const dbMiddleware = honoFactory.createMiddleware(async (c, next) => {
	if (!c.var.db && c.env.DB) {
		// { casing: "snake_case" }
		const isDev = !c.env.PROD;
		const db = drizzle(c.env.DB, { schema, logger: isDev });
		c.set("db", db);
	}

	await next();
});
