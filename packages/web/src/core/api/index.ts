import type { IHonoAppClient, IHonoAppType } from "@ai-insight/server";
import { hc } from "hono/client";
import ky from "ky";

const apiKy = ky.create({
	credentials: "include",
	hooks: {
		beforeRequest: [(req) => {}],
		afterResponse: [(req) => {}],
	},
});

const hcWithType = (...args: Parameters<typeof hc>): IHonoAppClient =>
	hc<IHonoAppType>(...args);

export const httpClient = hcWithType(import.meta.env.VITE_SERVER_URL, {
	fetch: apiKy,
});
