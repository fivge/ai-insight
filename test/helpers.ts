import type app from "@/main";

/**
 * Creates a new test user by calling the real sign-up endpoint.
 * Returns the registered user information, the bearer token, and a pre-configured auth headers object.
 */
export async function createTestUser(
	appInstance: typeof app,
	env: CloudflareBindings,
) {
	const email = `test-${crypto.randomUUID()}@example.com`;
	const password = "password1234!";
	const name = "Test User";

	const res = await appInstance.request(
		"/api/auth/sign-up/email",
		{
			method: "POST",
			body: JSON.stringify({ email, name, password }),
			headers: new Headers({ "Content-Type": "application/json" }),
		},
		env,
	);

	if (res.status !== 200) {
		throw new Error(`Failed to create test user: ${await res.text()}`);
	}

	const data = (await res.json()) as {
		token: string;
		user: {
			id: string;
			email: string;
			name: string;
			createdAt: string;
			updatedAt: string;
		};
	};

	return {
		user: data.user,
		token: data.token,
		authHeaders: {
			Authorization: `Bearer ${data.token}`,
			"Content-Type": "application/json",
		},
	};
}
