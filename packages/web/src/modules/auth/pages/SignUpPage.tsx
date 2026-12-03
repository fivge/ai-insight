import { css, cx } from "@styled-system/css";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { Alert, Button, TextField } from "@/components/ui";
import { authClient } from "@/core/auth";
import { pageTransitionClass } from "@/styles/md3-interaction";

interface SignUpPageProps {
	redirect: string;
}

function getErrorMessage(error: unknown, fallback: string) {
	return error instanceof Error && error.message ? error.message : fallback;
}

export default function SignUpPage({ redirect }: SignUpPageProps) {
	const navigate = useNavigate();
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");

	const passwordMismatch =
		confirmPassword.length > 0 && confirmPassword !== password;

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (isLoading) {
			return;
		}

		const formData = new FormData(event.currentTarget);
		const email = String(formData.get("email") ?? "").trim();
		const username = String(formData.get("username") ?? "").trim();
		const submittedPassword = String(formData.get("password") ?? "");
		const submittedConfirm = String(formData.get("confirmPassword") ?? "");

		if (submittedPassword !== submittedConfirm) {
			setError("Passwords do not match.");
			return;
		}

		setIsLoading(true);
		setError(null);

		try {
			const result = await authClient.signUp.email({
				email,
				password: submittedPassword,
				name: username,
				username,
			});

			if (result.error) {
				setError(result.error.message || "Unable to create your account.");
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
						Create an account to start organizing your thoughts.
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
						<Alert title="Unable to create account" autoFocus>
							{error}
						</Alert>
					)}
					<TextField
						name="email"
						label="Email"
						type="email"
						required
						size="lg"
						autoComplete="email"
						placeholder="Enter your email"
					/>
					<TextField
						name="username"
						label="Username"
						required
						minLength={3}
						maxLength={30}
						pattern="[A-Za-z0-9_.]+"
						autoComplete="username"
						description="Use 3-30 letters, numbers, underscores, or periods."
						size="lg"
						placeholder="Choose a username"
					/>
					<TextField
						name="password"
						label="Password"
						type="password"
						required
						minLength={8}
						autoComplete="new-password"
						value={password}
						onValueChange={setPassword}
						description="Use at least 8 characters."
						size="lg"
						placeholder="Create a password"
					/>
					<TextField
						name="confirmPassword"
						label="Confirm Password"
						type="password"
						required
						minLength={8}
						autoComplete="new-password"
						value={confirmPassword}
						onValueChange={setConfirmPassword}
						isInvalid={passwordMismatch}
						errorMessage={
							passwordMismatch ? "Passwords do not match." : undefined
						}
						size="lg"
						placeholder="Re-enter your password"
					/>

					<Button
						type="submit"
						variant="primary"
						size="lg"
						fullWidth
						isPending={isLoading}
					>
						Sign Up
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
					<span>Already have an account?</span>
					<Link
						to="/login"
						search={{ redirect }}
						className={css({
							color: "md.primary",
							textDecoration: "none",
							marginLeft: "4px",
							fontWeight: 600,
							_hover: { textDecoration: "underline" },
						})}
					>
						Sign In
					</Link>
				</div>
			</div>
		</div>
	);
}
