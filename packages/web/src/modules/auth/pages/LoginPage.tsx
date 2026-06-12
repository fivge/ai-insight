import { Button } from "@react-spectrum/s2/Button";
import { Form } from "@react-spectrum/s2/Form";
import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import { TextField } from "@react-spectrum/s2/TextField";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { authClient } from "@/core/auth";

export default function LoginPage() {
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setIsLoading(true);
		setError(null);

		setIsLoading(false);
		const target = event.target as HTMLFormElement;
		const formData = new FormData(target);
		const identifier = formData.get("identifier") as string;
		const password = formData.get("password") as string;

		if (!identifier || !password) {
			setError("Username/Email and password are required.");
			return;
		}

		const { data, error } = await authClient.signIn.email(
			{
				/**
				 * The user email
				 */
				email: identifier,
				/**
				 * The user password
				 */
				password,
				/**
				 * A URL to redirect to after the user verifies their email (optional)
				 */
				// callbackURL: "/about",
				/**
				 * remember the user session after the browser is closed.
				 * @default true
				 */
				// rememberMe: false,
			},
			{
				//callbacks
			},
		);

		console.log("Login Response:", { data, error });
		// router.history.push(search.redirect)
		// Mock login submit representation
		// alert(`Mock Login Submitted for: ${identifier}`);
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
						Capture raw thoughts. Thread them into structured insights.
					</p>
				</div>

				<Form onSubmit={handleSubmit}>
					{error && (
						<div
							className={style({
								font: "body-sm",
								color: "negative",
								backgroundColor: "negative-subtle",
								padding: 12,
								borderRadius: "sm",
								marginBottom: 16,
							})}
						>
							{error}
						</div>
					)}
					<TextField
						name="identifier"
						label="Username or Email"
						isRequired
						size="L"
						placeholder="Enter your username or email"
						styles={style({ width: "full" })}
					/>
					<TextField
						name="password"
						label="Password"
						type="password"
						isRequired
						size="L"
						placeholder="Enter your password"
						styles={style({ width: "full" })}
					/>

					<Button
						type="submit"
						variant="accent"
						size="L"
						isPending={isLoading}
						styles={style({ width: "full" })}
					>
						Sign In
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
					<span>Don't have an account?</span>
					<Link
						to="/signup"
						className={style({
							color: "accent",
							textDecoration: "none",
							marginStart: 4,
							fontWeight: "bold",
						})}
					>
						Sign Up
					</Link>
				</div>
			</div>
		</div>
	);
}
