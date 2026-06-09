import type { TypedResponse } from "hono";
import { createMiddleware } from "hono/factory";
import type { ContentfulStatusCode } from "hono/utils/http-status";

type IResponseBean<T> = {
	success: true;
	data?: T;
	message?: string;
};
declare module "hono" {
	interface Context {
		ok: <T>(
			data?: T,
			options?: {
				code?: ContentfulStatusCode;
				message?: string;
			},
		) => Response & TypedResponse<IResponseBean<T>>;
	}
}

export const httpResponseMiddleware = createMiddleware(async (c, next) => {
	c.ok = (data, options) => {
		const { code, message } = options ?? {};

		return c.json(
			{
				success: true as const,
				data,
				message,
			},
			code ?? 200,
		);
	};

	await next();
});
