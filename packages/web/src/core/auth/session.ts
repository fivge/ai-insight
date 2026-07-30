import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { authClient } from "./auth-client";

export const hasAuthSession = createServerFn({ method: "GET" }).handler(
	async () => {
		const { data } = await authClient.getSession({
			fetchOptions: {
				headers: getRequestHeaders(),
			},
		});

		return Boolean(data);
	},
);
