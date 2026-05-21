import { auth } from "@/core/auth";
import { honoFactory } from "@/core/factory";
import { HttpError } from "../api";

export const authMiddleware = honoFactory.createMiddleware(async (c, next) => {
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
});
