import { HTTPException } from "hono/http-exception";
import type { ContentfulStatusCode } from "hono/utils/http-status";

export type IHttpResponse<T> = {
	success: boolean;
	data?: T;
	message?: string;
};

export interface IHttpError<T = unknown> {
	success: boolean;
	message?: string;
	errors?: T;
}

export const HttpResponse = <T>({
	data,
	message,
}: {
	data?: T;
	message?: string;
}): IHttpResponse<T> => ({
	success: true,
	data,
	message,
});

export const HttpError = <T>({
	code,
	message,
	errors,
}: {
	code?: ContentfulStatusCode;
	message?: string;
	errors?: T;
}) => {
	const data: IHttpError<T> = { success: false, message, errors };
	const errorResponse = new Response(JSON.stringify(data));

	return new HTTPException(code ?? 400, {
		res: errorResponse,
		// cause,
		// message,
	});
};
