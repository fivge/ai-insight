import { Button } from "@react-spectrum/s2/Button";
import { Form } from "@react-spectrum/s2/Form";
import { Content, Heading, InlineAlert } from "@react-spectrum/s2/InlineAlert";
import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import { TextField } from "@react-spectrum/s2/TextField";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { authClient } from "@/core/auth";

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
						<InlineAlert
							variant="negative"
							autoFocus
							styles={style({ width: "full" })}
						>
							<Heading>Unable to sign in</Heading>
							<Content>{error}</Content>
						</InlineAlert>
					)}
					<TextField
						name="identifier"
						label="Username or Email"
						isRequired
						minLength={3}
						size="L"
						placeholder="Enter your username or email"
						styles={style({ width: "full" })}
					/>
					<TextField
						name="password"
						label="Password"
						type="password"
						isRequired
						minLength={8}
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
						search={{ redirect }}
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
