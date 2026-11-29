import { css } from "@styled-system/css";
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
import { Alert, Button } from "@/components/ui";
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
			className={css({
				width: "100%",
				flexGrow: 1,
				display: "flex",
				flexDirection: "column",
				backgroundColor: "md.surface",
			})}
		>
			<header
				className={css({
					width: "100%",
					backgroundColor: "md.surfaceContainerLowest",
					borderBottomWidth: "1px",
					borderBottomStyle: "solid",
					borderColor: "md.outlineVariant",
					paddingInline: { base: "16px", sm: "24px", lg: "32px" },
					paddingBlock: "12px",
				})}
			>
				<div
					className={css({
						width: "100%",
						maxWidth: "960px",
						marginInline: "auto",
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						gap: "16px",
					})}
				>
					<Link
						to="/dashboard"
						className={css({
							fontSize: "17px",
							fontWeight: 600,
							letterSpacing: "-0.01em",
							color: "md.onSurface",
							textDecoration: "none",
							_hover: { color: "md.primary" },
						})}
					>
						AI Insight
					</Link>
					<div
						className={css({
							display: "flex",
							alignItems: "center",
							gap: "12px",
						})}
					>
						{userLabel && (
							<span
								className={css({
									fontSize: "13px",
									color: "md.onSurfaceVariant",
								})}
							>
								{userLabel}
							</span>
						)}
						<Button
							variant="secondary"
							size="sm"
							onClick={handleSignOut}
							isPending={isSigningOut}
						>
							Sign Out
						</Button>
					</div>
				</div>
			</header>
			{signOutError && (
				<div
					className={css({
						width: "100%",
						maxWidth: "960px",
						marginInline: "auto",
						paddingInline: { base: "16px", sm: "24px", lg: "32px" },
						paddingTop: "16px",
					})}
				>
					<Alert title="Unable to sign out" autoFocus>
						{signOutError}
					</Alert>
				</div>
			)}
			<Outlet />
		</div>
	);
}
