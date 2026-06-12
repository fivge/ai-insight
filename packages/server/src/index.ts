import type { hc } from "hono/client";
import type { routes } from "./routes";

export type { IHttpError, IHttpResponse } from "./core/api";

// this is a trick to calculate the type when compiling
export type IHonoAppClient = ReturnType<typeof hc<typeof routes>>;

export type IHonoAppType = typeof routes;
