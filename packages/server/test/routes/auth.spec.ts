import { env } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import app from "@/main";
import { createTestUser } from "../helpers";

type AuthResponse = {
	token: string;
	user: {
		email: string;
		username?: string | null;
	};
};

function getSessionCookie(response: Response) {
	const setCookie = response.headers.get("set-cookie");

	expect(setCookie).toBeTruthy();

	return setCookie?.split(";", 1)[0] ?? "";
}

function createUsername() {
	return `user_${crypto.randomUUID().replaceAll("-", "").slice(0, 20)}`;
}

describe("Auth Module", () => {
	it("should sign up with a username and sign in with email or username", async () => {
		const email = `test-${crypto.randomUUID()}@example.com`;
		const username = createUsername();
		const password = "password1234!";
		const name = "Test User";

		const signUpRes = await app.request(
			"/api/auth/sign-up/email",
			{
				method: "POST",
				body: JSON.stringify({ email, name, password, username }),
				headers: new Headers({ "Content-Type": "application/json" }),
			},
			env,
		);
		const signUpData = (await signUpRes.json()) as AuthResponse;
		expect(signUpRes.status).toBe(200);
		expect(signUpData.user.email).toBe(email);
		expect(signUpData.user.username).toBe(username);

		const emailSignInRes = await app.request(
			"/api/auth/sign-in/email",
			{
				method: "POST",
				body: JSON.stringify({ email, password }),
				headers: new Headers({ "Content-Type": "application/json" }),
			},
			env,
		);
		const emailSignInData = (await emailSignInRes.json()) as AuthResponse;
		expect(emailSignInRes.status).toBe(200);
		expect(emailSignInData.user.email).toBe(email);

		const usernameSignInRes = await app.request(
			"/api/auth/sign-in/username",
			{
				method: "POST",
				body: JSON.stringify({ username, password }),
				headers: new Headers({ "Content-Type": "application/json" }),
			},
			env,
		);
		const usernameSignInData = (await usernameSignInRes.json()) as AuthResponse;
		expect(usernameSignInRes.status).toBe(200);
		expect(usernameSignInData.user.email).toBe(email);
		expect(usernameSignInData.user.username).toBe(username);
	});

	it("should invalidate the session after signing out", async () => {
		const email = `test-${crypto.randomUUID()}@example.com`;
		const username = createUsername();
		const password = "password1234!";
		const signUpRes = await app.request(
			"/api/auth/sign-up/email",
			{
				method: "POST",
				body: JSON.stringify({
					email,
					name: username,
					password,
					username,
				}),
				headers: new Headers({ "Content-Type": "application/json" }),
			},
			env,
		);

		expect(signUpRes.status).toBe(200);
		const sessionCookie = getSessionCookie(signUpRes);
		const sessionHeaders = new Headers({
			Cookie: sessionCookie,
			Origin: env.WEB_URL,
		});

		const sessionBeforeSignOut = await app.request(
			"/api/auth/get-session",
			{ headers: sessionHeaders },
			env,
		);
		expect(sessionBeforeSignOut.status).toBe(200);
		expect(await sessionBeforeSignOut.json()).toMatchObject({
			user: { email, username },
		});

		const signOutRes = await app.request(
			"/api/auth/sign-out",
			{
				method: "POST",
				headers: sessionHeaders,
			},
			env,
		);
		expect(signOutRes.status).toBe(200);

		const sessionAfterSignOut = await app.request(
			"/api/auth/get-session",
			{ headers: sessionHeaders },
			env,
		);
		expect(sessionAfterSignOut.status).toBe(200);
		expect(await sessionAfterSignOut.json()).toBeNull();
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
