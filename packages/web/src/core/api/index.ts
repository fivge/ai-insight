import type {
	IHonoAppClient,
	IHonoAppType,
	IHttpError,
	IHttpResponse,
} from "@ai-insight/server";
import type { ClientResponse } from "hono/client";
import { hc } from "hono/client";

type ExtractResponseData<T> = T extends IHttpResponse<infer Data> ? Data : T;

type UnwrapRpcMethod<T> = T extends (
	...args: infer Args
) => Promise<ClientResponse<infer Output, infer _Status, infer _Format>>
	? (...args: Args) => Promise<ExtractResponseData<Output>>
	: T;

type UnwrapClient<T> = {
	[Key in keyof T]: Key extends `$${string}`
		? UnwrapRpcMethod<T[Key]>
		: UnwrapClient<T[Key]>;
};

export type HttpClient = UnwrapClient<IHonoAppClient["api"]>;

export class ApiError<Errors = unknown> extends Error {
	readonly status: number;
	readonly errors: Errors | undefined;

	constructor(
		message: string,
		options: {
			status: number;
			errors?: Errors;
			cause?: unknown;
		},
	) {
		super(message, { cause: options.cause });
		this.name = "ApiError";
		this.status = options.status;
		this.errors = options.errors;
	}
}

type HttpClientOptions = {
	baseUrl: string;
	fetch?: typeof globalThis.fetch;
};

const RPC_METHODS = new Set([
	"$get",
	"$post",
	"$put",
	"$delete",
	"$patch",
	"$options",
	"$head",
]);

function isObject(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

function isHttpError(value: unknown): value is IHttpError {
	return isObject(value) && value.success === false;
}

async function readResponseBody(response: Response): Promise<unknown> {
	const text = await response.text();

	if (!text) {
		return undefined;
	}

	try {
		return JSON.parse(text);
	} catch {
		return text;
	}
}

async function unwrapResponse(response: Response): Promise<unknown> {
	const body = await readResponseBody(response);

	if (!response.ok) {
		const error = isHttpError(body) ? body : undefined;

		throw new ApiError(
			error?.message ||
				response.statusText ||
				`Request failed with status ${response.status}`,
			{
				status: response.status,
				errors: error?.errors,
			},
		);
	}

	if (isObject(body) && body.success === true) {
		return body.data;
	}

	return body;
}

function isProxyTarget(
	value: unknown,
): value is object | ((...args: unknown[]) => unknown) {
	return (
		(typeof value === "object" && value !== null) || typeof value === "function"
	);
}

function createClientProxy(target: object): unknown {
	return new Proxy(target, {
		get(object, property, receiver) {
			const value = Reflect.get(object, property, receiver);

			if (
				typeof property === "string" &&
				RPC_METHODS.has(property) &&
				typeof value === "function"
			) {
				return async (...args: unknown[]) => {
					try {
						const response = (await Reflect.apply(
							value,
							object,
							args,
						)) as Response;

						return await unwrapResponse(response);
					} catch (error) {
						if (error instanceof ApiError) {
							throw error;
						}

						throw new ApiError(
							error instanceof Error ? error.message : "Network request failed",
							{
								status: 0,
								cause: error,
							},
						);
					}
				};
			}

			return isProxyTarget(value) ? createClientProxy(value) : value;
		},
	});
}

export function createHttpClient({
	baseUrl,
	fetch: customFetch,
}: HttpClientOptions): HttpClient {
	const rawClient = hc<IHonoAppType>(baseUrl, {
		fetch: customFetch,
		init: {
			credentials: "include",
		},
	}) as IHonoAppClient;

	return createClientProxy(rawClient.api) as HttpClient;
}

export const httpClient = createHttpClient({
	baseUrl: import.meta.env.VITE_SERVER_URL ?? "",
});
