import { betterAuth } from "better-auth";
import type { Context } from "hono";
import type { HonoEnv } from "@/types";
import { betterAuthOptions } from "./options";

export const auth = (c: Context<HonoEnv>) =>
	betterAuth({
		...betterAuthOptions,
		// * https://better-auth.com/blog/1-5#cloudflare-d1-support
		database: c.env.DB,
		baseURL: c.env.BETTER_AUTH_URL,
		secret: c.env.BETTER_AUTH_SECRET,
	});
