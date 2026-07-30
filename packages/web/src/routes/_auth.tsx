import { createFileRoute, redirect } from "@tanstack/react-router";
import { hasAuthSession, sanitizeAuthRedirect } from "@/core/auth";

export const Route = createFileRoute("/_auth")({
	validateSearch: (search: Record<string, unknown>) => ({
		redirect: sanitizeAuthRedirect(search.redirect),
	}),
	beforeLoad: async ({ search }) => {
		if (await hasAuthSession()) {
			throw redirect({
				to: search.redirect,
				replace: true,
			});
		}
	},
});
