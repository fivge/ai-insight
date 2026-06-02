import { env } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import app from "@/main";
import { createTestUser } from "../helpers";

describe("Auth Module", () => {
	it("should sign up a user successfully, and then sign in", async () => {
		const email = `test-${crypto.randomUUID()}@example.com`;
		const password = "password1234!";
		const name = "Test User";

		// 1. Sign Up
		const signUpRes = await app.request(
			"/api/auth/sign-up/email",
			{
				method: "POST",
				body: JSON.stringify({ email, name, password }),
				headers: new Headers({ "Content-Type": "application/json" }),
			},
			env,
		);
		const signUpData = (await signUpRes.json()) as { user: { email: string } };
		expect(signUpRes.status).toBe(200);
		expect(signUpData.user.email).toBe(email);

		// 2. Sign In
		const signInRes = await app.request(
			"/api/auth/sign-in/email",
			{
				method: "POST",
				body: JSON.stringify({ email, password }),
				headers: new Headers({ "Content-Type": "application/json" }),
			},
			env,
		);
		const signInData = (await signInRes.json()) as { user: { email: string } };
		expect(signInRes.status).toBe(200);
		expect(signInData.user.email).toBe(email);
	});
});

describe("Auth Helpers", () => {
	it("should create a test user via helper", async () => {
		const { user, token, authHeaders } = await createTestUser(app, env);
		expect(user.email).toContain("@example.com");
		expect(token).toBeDefined();
		expect(authHeaders.Authorization).toBe(`Bearer ${token}`);
	});
});
