/// <reference types="bun-types" />
/**
 * Better Auth CLI configuration file
 *
 * Docs: https://www.better-auth.com/docs/concepts/cli
 */
import { Database } from "bun:sqlite";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/bun-sqlite";

import { betterAuthOptions } from "./options";

const db = drizzle(new Database(":memory:"));

export const auth = betterAuth({
	...betterAuthOptions,
	database: drizzleAdapter(db, {
		provider: "sqlite",
	}),
});
