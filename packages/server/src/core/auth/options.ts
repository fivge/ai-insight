import type { BetterAuthOptions } from "better-auth";
import { bearer, username } from "better-auth/plugins";

/**
 * Custom options for Better Auth
 *
 * Docs: https://www.better-auth.com/docs/reference/options
 */
export const betterAuthOptions: BetterAuthOptions = {
	emailAndPassword: {
		enabled: true,
	},
	plugins: [
		username({
			schema: {
				user: {
					fields: {
						username: "username",
						displayUsername: "display_username",
					},
				},
			},
		}),
		bearer(),
	],
};
