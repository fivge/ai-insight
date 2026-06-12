import { createFileRoute, redirect } from "@tanstack/react-router";
import { authClient } from "@/core/auth";

export const Route = createFileRoute("/_authed")({
	beforeLoad: async ({ location }) => {
		const { data } = await authClient.getSession();

		if (!data) {
			throw redirect({
				to: "/login",
				search: {
					redirect: location.pathname,
				},
			});
		}

		return data;
	},
});
