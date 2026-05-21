import { drizzle } from "drizzle-orm/d1";
import { honoFactory } from "@/core/factory";
import * as schema from "@/db/schema";

export const dbMiddleware = honoFactory.createMiddleware(async (c, next) => {
	if (!c.var.db) {
		// { casing: "snake_case" }
		const db = drizzle(c.env.DB, { schema });
		c.set("db", db);
	}

	await next();
});
