import { drizzle } from "drizzle-orm/d1";
import type { Context } from "hono";

import type { HonoEnv } from "@/types";

export const getDb = (c: Context<HonoEnv>) => {
	//   return drizzle(c.env.DB, { schema });
	return drizzle(c.env.DB, { casing: "snake_case" });
};
