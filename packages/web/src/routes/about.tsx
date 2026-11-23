import { Button } from "@react-spectrum/s2/Button";
import { Content, Heading, InlineAlert } from "@react-spectrum/s2/InlineAlert";
import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
	createFileRoute,
	useNavigate,
	useRouter,
} from "@tanstack/react-router";
import { useState } from "react";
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
		<div className={style({ flexGrow: 1, backgroundColor: "red-100" })}>
			<div
				className={style({
					padding: 24,
					display: "flex",
					flexDirection: "column",
					gap: 16,
				})}
			>
				<div
					className={style({
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						gap: 24,
					})}
				>
					<div className={style({ display: "flex", gap: 24 })}>
						<Button
							onPress={() => onClick1("71212e07-9a6a-4e54-8ed2-1e83fc4d94a1")}
						>
							Test 1
						</Button>
						<Button onPress={() => onClick1("foo")}>Test 2</Button>
					</div>
					{session && (
						<Button
							variant="secondary"
							onPress={handleSignOut}
							isPending={isSigningOut}
						>
							Sign Out
						</Button>
					)}
				</div>
				{signOutError && (
					<InlineAlert
						variant="negative"
						autoFocus
						styles={style({ width: "full" })}
					>
						<Heading>Unable to sign out</Heading>
						<Content>{signOutError}</Content>
					</InlineAlert>
				)}
			</div>
			<div
				className={style({
					height: 600,
					borderWidth: 1,
					borderColor: "gray-400",
					borderStyle: "solid",
				})}
			></div>
			<div
				className={style({
					height: 600,
					borderWidth: 1,
					borderColor: "gray-400",
					borderStyle: "solid",
				})}
			></div>
			<div
				className={style({
					height: 600,
					borderWidth: 1,
					borderColor: "gray-400",
					borderStyle: "solid",
				})}
			></div>
		</div>
	);
}
