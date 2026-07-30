import { Button } from "@react-spectrum/s2/Button";
import { Form } from "@react-spectrum/s2/Form";
import { Content, Heading, InlineAlert } from "@react-spectrum/s2/InlineAlert";
import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import { TextField } from "@react-spectrum/s2/TextField";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { authClient } from "@/core/auth";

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

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (isLoading) {
			return;
		}

		const formData = new FormData(event.currentTarget);
		const email = String(formData.get("email") ?? "").trim();
		const username = String(formData.get("username") ?? "").trim();
		const submittedPassword = String(formData.get("password") ?? "");
		const confirmPassword = String(formData.get("confirmPassword") ?? "");

		if (submittedPassword !== confirmPassword) {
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
			className={style({
				display: "flex",
				flexDirection: "column",
				justifyContent: "center",
				alignItems: "center",
				height: "full",
				width: "full",
				backgroundColor: "base",
				padding: 24,
			})}
		>
			<div
				className={style({
					display: "flex",
					flexDirection: "column",
					width: 380,
					maxWidth: "full",
					padding: 32,
					backgroundColor: "elevated",
					borderRadius: "lg",
					boxShadow: "elevated",
				})}
			>
				<div
					className={style({
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						marginBottom: 28,
					})}
				>
					<h1
						className={style({
							font: "heading-xl",
							fontWeight: "bold",
							margin: 0,
							marginBottom: 8,
							color: "neutral",
						})}
					>
						AI Insight
					</h1>
					<p
						className={style({
							font: "body-sm",
							color: "neutral-subdued",
							textAlign: "center",
							margin: 0,
						})}
					>
						Create an account to start organizing your thoughts.
					</p>
				</div>

				<Form onSubmit={handleSubmit}>
					{error && (
						<InlineAlert
							variant="negative"
							autoFocus
							styles={style({ width: "full" })}
						>
							<Heading>Unable to create account</Heading>
							<Content>{error}</Content>
						</InlineAlert>
					)}
					<TextField
						name="email"
						label="Email"
						type="email"
						isRequired
						size="L"
						placeholder="Enter your email"
						styles={style({ width: "full" })}
					/>
					<TextField
						name="username"
						label="Username"
						isRequired
						minLength={3}
						maxLength={30}
						pattern="[A-Za-z0-9_.]+"
						description="Use 3-30 letters, numbers, underscores, or periods."
						size="L"
						placeholder="Choose a username"
						styles={style({ width: "full" })}
					/>
					<TextField
						name="password"
						label="Password"
						type="password"
						isRequired
						minLength={8}
						value={password}
						onChange={setPassword}
						description="Use at least 8 characters."
						size="L"
						placeholder="Create a password"
						styles={style({ width: "full" })}
					/>
					<TextField
						name="confirmPassword"
						label="Confirm Password"
						type="password"
						isRequired
						minLength={8}
						validate={(value) =>
							value === password ? null : "Passwords do not match."
						}
						size="L"
						placeholder="Re-enter your password"
						styles={style({ width: "full" })}
					/>

					<Button
						type="submit"
						variant="accent"
						size="L"
						isPending={isLoading}
						styles={style({ width: "full" })}
					>
						Sign Up
					</Button>
				</Form>

				<div
					className={style({
						display: "flex",
						justifyContent: "center",
						marginTop: 24,
						font: "body-sm",
						color: "neutral-subdued",
					})}
				>
					<span>Already have an account?</span>
					<Link
						to="/login"
						search={{ redirect }}
						className={style({
							color: "accent",
							textDecoration: "none",
							marginStart: 4,
							fontWeight: "bold",
						})}
					>
						Sign In
					</Link>
				</div>
			</div>
		</div>
	);
}
