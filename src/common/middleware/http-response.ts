import { createMiddleware } from "hono/factory";

export const httpResponseMiddleware = createMiddleware(async (c, next) => {
	c.ok = <T>(data: T, message?: string) => {
		return c.json({
			success: true,
			data,
			message,
		});
	};
	await next();
});
