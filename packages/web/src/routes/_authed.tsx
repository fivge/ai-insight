import { Button } from "@react-spectrum/s2/Button";
import { Content, Heading, InlineAlert } from "@react-spectrum/s2/InlineAlert";
import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import { useQueryClient } from "@tanstack/react-query";
import {
	createFileRoute,
	Link,
	Outlet,
	redirect,
	useNavigate,
	useRouter,
} from "@tanstack/react-router";
import { useState } from "react";
import { authClient, DEFAULT_AUTH_REDIRECT, hasAuthSession } from "@/core/auth";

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
	component: AuthedLayout,
});

function AuthedLayout() {
	const navigate = useNavigate();
	const router = useRouter();
	const queryClient = useQueryClient();
	const { data: session } = authClient.useSession();
	const [isSigningOut, setIsSigningOut] = useState(false);
	const [signOutError, setSignOutError] = useState<string | null>(null);

	const userLabel =
		session?.user.displayUsername ||
		session?.user.username ||
		session?.user.name ||
		session?.user.email;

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

	return (
		<div
			className={style({
				width: "full",
				flexGrow: 1,
				display: "flex",
				flexDirection: "column",
			})}
		>
			<header
				className={style({
					width: "full",
					borderBottomWidth: 1,
					borderBottomStyle: "solid",
					borderColor: "gray-200",
					paddingX: { default: 16, sm: 24, lg: 32 },
					paddingY: 12,
				})}
			>
				<div
					className={style({
						width: "full",
						maxWidth: 960,
						marginX: "auto",
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						gap: 16,
					})}
				>
					<Link
						to="/dashboard"
						className={style({
							font: "heading-sm",
							color: "neutral",
							textDecoration: "none",
						})}
					>
						AI Insight
					</Link>
					<div
						className={style({
							display: "flex",
							alignItems: "center",
							gap: 12,
						})}
					>
						{userLabel && (
							<span
								className={style({
									font: "body-sm",
									color: "neutral-subdued",
								})}
							>
								{userLabel}
							</span>
						)}
						<Button
							variant="secondary"
							onPress={handleSignOut}
							isPending={isSigningOut}
						>
							Sign Out
						</Button>
					</div>
				</div>
			</header>
			{signOutError && (
				<div
					className={style({
						width: "full",
						maxWidth: 960,
						marginX: "auto",
						paddingX: { default: 16, sm: 24, lg: 32 },
						paddingTop: 16,
					})}
				>
					<InlineAlert
						variant="negative"
						autoFocus
						styles={style({ width: "full" })}
					>
						<Heading>Unable to sign out</Heading>
						<Content>{signOutError}</Content>
					</InlineAlert>
				</div>
			)}
			<Outlet />
		</div>
	);
}
