import type { Session, User } from "better-auth";
import { auth } from "@/core/auth";
import { honoFactory } from "@/core/factory";
import { HttpError } from "../api";

declare module "hono" {
	interface ContextVariableMap {
		session: Session;
		user: User;
	}
}

export const bearerAuthMiddle = honoFactory.createMiddleware(
	async (c, next) => {
		const headers = c.req.header();
		const authData = await auth(c).api.getSession({
			headers,
		});

		const isAuth = !!authData?.session && !!authData?.user;

		if (!isAuth) {
			throw HttpError({ code: 401, message: "Unauthorized" });
		}

		c.set("session", authData.session);
		c.set("user", authData.user);

		await next();
	},
);
