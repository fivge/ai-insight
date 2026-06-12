import type {
	IHonoAppClient,
	IHonoAppType,
	IHttpError,
	IHttpResponse,
} from "@ai-insight/server";
import type { ClientResponse } from "hono/client";
import { hc } from "hono/client";
import ky from "ky";

// ---------------------------------------------------------------------------
// Type-level: recursively unwrap the Hono RPC client
// ---------------------------------------------------------------------------

/** Extract the `data` field from `IHttpResponse<T>` */
type ExtractData<T> = T extends IHttpResponse<infer D> ? D : T;

/** Unwrap a single RPC method: `(...args) => Promise<ClientResponse<IHttpResponse<T>>>` → `(...args) => Promise<T>` */
type UnwrapRpcMethod<T> = T extends (
	...args: infer A
) => Promise<ClientResponse<infer O, infer _S, infer _F>>
	? (...args: A) => Promise<ExtractData<O>>
	: T;

/** Recursively walk the client object and unwrap every `$get / $post / …` leaf */
type UnwrapClient<T> = {
	[K in keyof T]: K extends `$${string}`
		? UnwrapRpcMethod<T[K]>
		: UnwrapClient<T[K]>;
};

// ---------------------------------------------------------------------------
// Runtime: ky instance + error handling
// ---------------------------------------------------------------------------

const toast = {
	error: (msg: string) => {
		if (typeof window !== "undefined") {
			console.error(msg);
		}
	},
};

const apiKy = ky.create({
	credentials: "include",
	hooks: {
		beforeRequest: [() => {}],
		afterResponse: [
			async (state) => {
				const res = state.response;

				if (!res.ok) {
					const errorData = (await res
						.clone()
						.json()
						.catch(() => null)) as IHttpError;

					const errorMsg = errorData.message ?? res.statusText;

					toast.error(errorMsg);

					if (res.status === 401) {
						// TODO 401
						// window.location.href = "/login";
					}
				}
			},
		],
	},
});

// ---------------------------------------------------------------------------
// Runtime: recursive Proxy that auto-unwraps `.json().data`
// ---------------------------------------------------------------------------

const RPC_METHODS = new Set([
	"$get",
	"$post",
	"$put",
	"$delete",
	"$patch",
	"$options",
	"$head",
]);

function createUnwrapProxy(target: unknown): unknown {
	return new Proxy(target as object, {
		get(obj, prop, receiver) {
			const value = Reflect.get(obj, prop, receiver);

			// Intercept $get / $post / … calls: auto .json() then unwrap .data
			if (typeof prop === "string" && RPC_METHODS.has(prop)) {
				return async (...args: unknown[]) => {
					const res = await (value as (...a: unknown[]) => Promise<Response>)(
						...args,
					);
					const json = (await res.json()) as IHttpResponse<unknown>;
					return json.data;
				};
			}

			// For nested path segments (e.g. `api.ideas[":id"]`), keep proxying
			if (typeof value === "object" && value !== null) {
				return createUnwrapProxy(value);
			}

			return value;
		},
	});
}

// ---------------------------------------------------------------------------
// Build & export
// ---------------------------------------------------------------------------

const hcWithType = (...args: Parameters<typeof hc>): IHonoAppClient =>
	hc<IHonoAppType>(...args);

const rawClient = hcWithType(import.meta.env.VITE_SERVER_URL, {
	fetch: apiKy,
});

/** Type-safe HTTP client — every `$get / $post / …` auto-unwraps `IHttpResponse` and returns `data` directly. */
export const httpClient = createUnwrapProxy(rawClient.api) as UnwrapClient<
	IHonoAppClient["api"]
>;
