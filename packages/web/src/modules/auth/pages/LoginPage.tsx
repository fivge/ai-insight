import { css, cx } from "@styled-system/css";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { Alert, Button, TextField } from "@/components/ui";
import { authClient } from "@/core/auth";
import { pageTransitionClass } from "@/styles/md3-interaction";

interface LoginPageProps {
	redirect: string;
}

function getErrorMessage(error: unknown, fallback: string) {
	return error instanceof Error && error.message ? error.message : fallback;
}

export default function LoginPage({ redirect }: LoginPageProps) {
	const navigate = useNavigate();
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (isLoading) {
			return;
		}

		const formData = new FormData(event.currentTarget);
		const identifier = String(formData.get("identifier") ?? "").trim();
		const password = String(formData.get("password") ?? "");

		setIsLoading(true);
		setError(null);

		try {
			const result = identifier.includes("@")
				? await authClient.signIn.email({ email: identifier, password })
				: await authClient.signIn.username({ username: identifier, password });

			if (result.error) {
				setError(result.error.message || "Unable to sign in.");
				return;
			}

			await router.invalidate();
			await navigate({ to: redirect, replace: true });
		} catch (error) {
			setError(
				getErrorMessage(
					error,
					"Unable to reach the authentication service. Please try again.",
				),
			);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div
			className={cx(
				css({
					display: "flex",
					flexDirection: "column",
					justifyContent: "center",
					alignItems: "center",
					flexGrow: 1,
					width: "100%",
					backgroundColor: "md.surface",
					padding: "24px",
				}),
				pageTransitionClass,
			)}
		>
			<div
				className={css({
					display: "flex",
					flexDirection: "column",
					width: "400px",
					maxWidth: "100%",
					padding: { base: "24px", sm: "32px" },
					backgroundColor: "md.surfaceContainerLowest",
					borderRadius: "lg",
					borderWidth: "1px",
					borderStyle: "solid",
					borderColor: "md.outlineVariant",
					boxShadow: "elevation2",
				})}
			>
				<div
					className={css({
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						marginBottom: "24px",
					})}
				>
					<h1
						className={css({
							fontSize: "24px",
							fontWeight: 700,
							letterSpacing: "-0.02em",
							margin: 0,
							marginBottom: "8px",
							color: "md.onSurface",
						})}
					>
						AI Insight
					</h1>
					<p
						className={css({
							fontSize: "13px",
							lineHeight: "1.5",
							color: "md.onSurfaceVariant",
							textAlign: "center",
							margin: 0,
						})}
					>
						Capture raw thoughts. Thread them into structured insights.
					</p>
				</div>

				<form
					onSubmit={handleSubmit}
					className={css({
						display: "flex",
						flexDirection: "column",
						gap: "16px",
					})}
				>
					{error && (
						<Alert title="Unable to sign in" autoFocus>
							{error}
						</Alert>
					)}
					<TextField
						name="identifier"
						label="Username or Email"
						required
						minLength={3}
						size="lg"
						autoComplete="username"
						placeholder="Enter your username or email"
					/>
					<TextField
						name="password"
						label="Password"
						type="password"
						required
						minLength={8}
						size="lg"
						autoComplete="current-password"
						placeholder="Enter your password"
					/>

					<Button
						type="submit"
						variant="primary"
						size="lg"
						fullWidth
						isPending={isLoading}
					>
						Sign In
					</Button>
				</form>

				<div
					className={css({
						display: "flex",
						justifyContent: "center",
						marginTop: "20px",
						fontSize: "13px",
						color: "md.onSurfaceVariant",
					})}
				>
					<span>Don't have an account?</span>
					<Link
						to="/signup"
						search={{ redirect }}
						className={css({
							color: "md.primary",
							textDecoration: "none",
							marginLeft: "4px",
							fontWeight: 600,
							_hover: { textDecoration: "underline" },
						})}
					>
						Sign Up
					</Link>
				</div>
			</div>
		</div>
	);
}
