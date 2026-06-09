import { betterAuth } from "better-auth";
import type { Context } from "hono";
import type { HonoEnv } from "@/types";
import { betterAuthOptions } from "./options";

export const auth = (c: Context<HonoEnv>) =>
	betterAuth({
		...betterAuthOptions,
		// database: drizzleAdapter(drizzle(c.env.DB, { casing: "snake_case" }), {
		// 	provider: "sqlite",
		// 	schema: schema,
		// }),
		// * https://better-auth.com/blog/1-5#cloudflare-d1-support
		database: c.env.DB,
		// --- snake_case mapping ---
		user: {
			modelName: "user",
			fields: {
				emailVerified: "email_verified",
				createdAt: "created_at",
				updatedAt: "updated_at",
				displayUsername: "display_username",
			},
		},
		session: {
			modelName: "session",
			fields: {
				expiresAt: "expires_at",
				createdAt: "created_at",
				updatedAt: "updated_at",
				ipAddress: "ip_address",
				userAgent: "user_agent",
				userId: "user_id",
			},
		},
		account: {
			modelName: "account",
			fields: {
				accountId: "account_id",
				providerId: "provider_id",
				userId: "user_id",
				accessToken: "access_token",
				refreshToken: "refresh_token",
				idToken: "id_token",
				accessTokenExpiresAt: "access_token_expires_at",
				refreshTokenExpiresAt: "refresh_token_expires_at",
				createdAt: "created_at",
				updatedAt: "updated_at",
			},
		},
		verification: {
			modelName: "verification",
			fields: {
				expiresAt: "expires_at",
				createdAt: "created_at",
				updatedAt: "updated_at",
			},
		},
		// --- snake_case mapping end ---
		baseURL: c.env.BETTER_AUTH_URL,
		secret: c.env.BETTER_AUTH_SECRET,
		trustedOrigins: [c.env.WEB_URL],
	});
