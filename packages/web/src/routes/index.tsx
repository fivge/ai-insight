import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { authClient, DEFAULT_AUTH_REDIRECT } from "@/core/auth";

export const Route = createFileRoute("/")({
	component: HomeRedirect,
});

function HomeRedirect() {
	const navigate = useNavigate();
	const { data: session, isPending } = authClient.useSession();

	useEffect(() => {
		if (isPending) {
			return;
		}

		if (session) {
			void navigate({
				to: DEFAULT_AUTH_REDIRECT,
				replace: true,
			});
			return;
		}

		void navigate({
			to: "/login",
			search: {
				redirect: DEFAULT_AUTH_REDIRECT,
			},
			replace: true,
		});
	}, [isPending, navigate, session]);

	return null;
}
