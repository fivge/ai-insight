import { css } from "@styled-system/css";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
	createFileRoute,
	useNavigate,
	useRouter,
} from "@tanstack/react-router";
import { useState } from "react";
import { Alert, Button } from "@/components/ui";
import { ApiError, httpClient } from "@/core/api";
import { authClient, DEFAULT_AUTH_REDIRECT } from "@/core/auth";
import { queries } from "@/core/queries";

export const Route = createFileRoute("/about")({
	component: About,
});

function About() {
	const navigate = useNavigate();
	const router = useRouter();
	const queryClient = useQueryClient();
	const { data: session } = authClient.useSession();
	const [isSigningOut, setIsSigningOut] = useState(false);
	const [signOutError, setSignOutError] = useState<string | null>(null);
	const {
		isPending,
		error: queryError,
		data,
	} = useQuery({
		...queries.ideas.ideasById("71212e07-9a6a-4e54-8ed2-1e83fc4d94a1"),
	});

	const handleSignOut = async () => {
		if (isSigningOut) {
			return;
		}

		setIsSigningOut(true);
		setSignOutError(null);

		try {
			const result = await authClient.signOut();

			if (result.error) {
				setSignOutError(result.error.message || "Unable to sign out.");
				return;
			}

			queryClient.clear();
			await router.invalidate();
			await navigate({
				to: "/login",
				search: { redirect: DEFAULT_AUTH_REDIRECT },
				replace: true,
			});
		} catch (error) {
			setSignOutError(
				error instanceof Error && error.message
					? error.message
					: "Unable to reach the authentication service. Please try again.",
			);
		} finally {
			setIsSigningOut(false);
		}
	};

	const onClick1 = async (id: string) => {
		try {
			const data = await httpClient.ideas[":id"].$get({
				param: { id },
			});

			console.log("******** data", data, data.id);
		} catch (error) {
			if (error instanceof ApiError) {
				console.log(error.status, error.message, error.errors);
			}
		}
	};

	console.log("******** useQuery", isPending, queryError, data);

	return (
		<div
			className={css({
				flexGrow: 1,
				backgroundColor: "md.surface",
				padding: "24px",
				display: "flex",
				flexDirection: "column",
				gap: "16px",
			})}
		>
			<div
				className={css({
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					gap: "24px",
				})}
			>
				<div className={css({ display: "flex", gap: "12px" })}>
					<Button
						onClick={() => onClick1("71212e07-9a6a-4e54-8ed2-1e83fc4d94a1")}
					>
						Test 1
					</Button>
					<Button variant="secondary" onClick={() => onClick1("foo")}>
						Test 2
					</Button>
				</div>
				{session && (
					<Button
						variant="secondary"
						onClick={handleSignOut}
						isPending={isSigningOut}
					>
						Sign Out
					</Button>
				)}
			</div>
			{signOutError && (
				<Alert title="Unable to sign out" autoFocus>
					{signOutError}
				</Alert>
			)}
		</div>
	);
}
