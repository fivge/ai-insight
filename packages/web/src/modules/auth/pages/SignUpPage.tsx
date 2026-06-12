import { Button } from "@react-spectrum/s2/Button";
import { Form } from "@react-spectrum/s2/Form";
import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import { TextField } from "@react-spectrum/s2/TextField";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { authClient } from "@/core/auth";

export default function SignUpPage() {
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setIsLoading(true);
		setError(null);

		setIsLoading(false);
		const target = event.target as HTMLFormElement;
		const formData = new FormData(target);
		const email = formData.get("email") as string;
		const username = formData.get("username") as string;
		const password = formData.get("password") as string;
		const confirmPassword = formData.get("confirmPassword") as string;

		if (!email || !username || !password || !confirmPassword) {
			setError("All fields are required.");
			return;
		}

		if (password !== confirmPassword) {
			setError("Passwords do not match.");
			return;
		}

		const { data, error } = await authClient.signUp.email(
			{
				email, // user email address
				password, // user password -> min 8 characters by default
				name: username, // user display name
				// image, // User image URL (optional)
				callbackURL: "/about", // A URL to redirect to after the user verifies their email (optional)
			},
			{
				onRequest: () => {
					//show loading
				},
				onSuccess: () => {
					//redirect to the dashboard or sign in page
				},
				onError: (ctx) => {
					// display the error message
					alert(ctx.error.message);
				},
			},
		);

		console.log("Sign Up Response:", { data, error });

		// Mock registration submit representation
		// alert(`Mock Registration Submitted for: ${username} (${email})`);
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
						size="L"
						placeholder="Choose a username"
						styles={style({ width: "full" })}
					/>
					<TextField
						name="password"
						label="Password"
						type="password"
						isRequired
						size="L"
						placeholder="Create a password"
						styles={style({ width: "full" })}
					/>
					<TextField
						name="confirmPassword"
						label="Confirm Password"
						type="password"
						isRequired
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
