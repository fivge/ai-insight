import { createMiddleware } from "hono/factory";

export const httpResponseMiddleware = createMiddleware(async (c, next) => {
	c.ok = (data, options) => {
		const { code, message } = options ?? {};

		return c.json(
			{
				success: true,
				data,
				message,
			},
			code ?? 200,
		);
	};
	await next();
});
