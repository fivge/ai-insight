import { createFileRoute, redirect } from "@tanstack/react-router";
import { hasAuthSession } from "@/core/auth";

export const Route = createFileRoute("/_authed")({
	beforeLoad: async ({ location }) => {
		if (!(await hasAuthSession())) {
			throw redirect({
				to: "/login",
				search: {
					redirect: location.href,
				},
			});
		}
	},
});
