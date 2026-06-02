import { env } from "cloudflare:workers";
import { beforeAll, describe, expect, it } from "vitest";
import app from "@/main";
import { createTestUser } from "../helpers";

describe("Ideas Module", () => {
	describe("Unauthenticated Requests", () => {
		it("should return 401 Unauthorized when requesting ideas without authentication", async () => {
			const res = await app.request("/api/ideas", {}, env);
			expect(res.status).toBe(401);
		});
	});

	describe("Authenticated Requests", () => {
		let authHeaders: Record<string, string>;
		let createdIdeaId: string;

		beforeAll(async () => {
			const testUser = await createTestUser(app, env);
			authHeaders = testUser.authHeaders;
		});

		it("should return an empty list initially", async () => {
			const res = await app.request(
				"/api/ideas",
				{
					method: "GET",
					headers: new Headers(authHeaders),
				},
				env,
			);
			expect(res.status).toBe(200);
			const listData = (await res.json()) as {
				success: boolean;
				data: { list: unknown[] };
			};
			expect(listData.success).toBe(true);
			expect(listData.data.list).toHaveLength(0);
		});

		it("should create a new idea", async () => {
			const content = "This is a test idea content";
			const tags = ["testing", "ai"];
			const res = await app.request(
				"/api/ideas",
				{
					method: "POST",
					body: JSON.stringify({ content, tags }),
					headers: new Headers(authHeaders),
				},
				env,
			);
			expect(res.status).toBe(201);
			const data = (await res.json()) as {
				success: boolean;
				data: { id: string; content: string; tags: string[] };
			};
			expect(data.success).toBe(true);
			expect(data.data.content).toBe(content);
			expect(data.data.tags).toEqual(tags);
			createdIdeaId = data.data.id;
		});

		it("should read the created idea details", async () => {
			expect(createdIdeaId).toBeDefined();
			const res = await app.request(
				`/api/ideas/${createdIdeaId}`,
				{
					method: "GET",
					headers: new Headers(authHeaders),
				},
				env,
			);
			expect(res.status).toBe(200);
			const data = (await res.json()) as {
				success: boolean;
				data: { id: string; content: string };
			};
			expect(data.success).toBe(true);
			expect(data.data.content).toBe("This is a test idea content");
		});

		it("should update the created idea", async () => {
			expect(createdIdeaId).toBeDefined();
			const content = "Updated test idea content";
			const res = await app.request(
				`/api/ideas/${createdIdeaId}`,
				{
					method: "PUT",
					body: JSON.stringify({
						content,
						tags: ["testing", "ai"],
					}),
					headers: new Headers(authHeaders),
				},
				env,
			);
			expect(res.status).toBe(200);
			const data = (await res.json()) as {
				success: boolean;
				data: { content: string };
			};
			expect(data.success).toBe(true);
			expect(data.data.content).toBe(content);
		});

		it("should delete the created idea", async () => {
			expect(createdIdeaId).toBeDefined();
			const res = await app.request(
				`/api/ideas/${createdIdeaId}`,
				{
					method: "DELETE",
					headers: new Headers(authHeaders),
				},
				env,
			);
			expect(res.status).toBe(200);
			const data = (await res.json()) as {
				success: boolean;
				data: { id: string[] };
			};
			expect(data.success).toBe(true);
			expect(data.data.id).toContain(createdIdeaId);
		});

		it("should return 404 after deletion", async () => {
			expect(createdIdeaId).toBeDefined();
			const res = await app.request(
				`/api/ideas/${createdIdeaId}`,
				{
					method: "GET",
					headers: new Headers(authHeaders),
				},
				env,
			);
			expect(res.status).toBe(404);
		});
	});

	describe("Cross-User Authorization", () => {
		let userAHeaders: Record<string, string>;
		let userBHeaders: Record<string, string>;
		let userAIdeaId: string;

		beforeAll(async () => {
			const userA = await createTestUser(app, env);
			const userB = await createTestUser(app, env);
			userAHeaders = userA.authHeaders;
			userBHeaders = userB.authHeaders;

			// User A creates an idea
			const res = await app.request(
				"/api/ideas",
				{
					method: "POST",
					body: JSON.stringify({
						content: "User A private idea",
						tags: ["private"],
					}),
					headers: new Headers(userAHeaders),
				},
				env,
			);
			const data = (await res.json()) as { data: { id: string } };
			userAIdeaId = data.data.id;
		});

		it("should prevent User B from reading User A's idea", async () => {
			const res = await app.request(
				`/api/ideas/${userAIdeaId}`,
				{
					method: "GET",
					headers: new Headers(userBHeaders),
				},
				env,
			);
			expect(res.status).toBe(404);
		});

		it("should prevent User B from updating User A's idea", async () => {
			const res = await app.request(
				`/api/ideas/${userAIdeaId}`,
				{
					method: "PUT",
					body: JSON.stringify({
						content: "Hacked content",
						tags: ["private"],
					}),
					headers: new Headers(userBHeaders),
				},
				env,
			);
			expect(res.status).toBe(404);
		});

		it("should prevent User B from deleting User A's idea", async () => {
			const res = await app.request(
				`/api/ideas/${userAIdeaId}`,
				{
					method: "DELETE",
					headers: new Headers(userBHeaders),
				},
				env,
			);
			expect(res.status).toBe(404);
		});
	});

	describe("Thread Operations", () => {
		let authHeaders: Record<string, string>;
		let rootIdeaId: string;

		beforeAll(async () => {
			const testUser = await createTestUser(app, env);
			authHeaders = testUser.authHeaders;

			// Create a root idea
			const res = await app.request(
				"/api/ideas",
				{
					method: "POST",
					body: JSON.stringify({
						content: "Root idea for thread testing",
						tags: ["root"],
					}),
					headers: new Headers(authHeaders),
				},
				env,
			);
			const data = (await res.json()) as { data: { id: string } };
			rootIdeaId = data.data.id;
		});

		it("should create a new thread under the root idea", async () => {
			const res = await app.request(
				`/api/ideas/${rootIdeaId}/thread`,
				{
					method: "POST",
					body: JSON.stringify({
						content: "This is a child thread content",
						tags: ["thread"],
					}),
					headers: new Headers(authHeaders),
				},
				env,
			);
			expect(res.status).toBe(201);
			const data = (await res.json()) as {
				success: boolean;
				data: { id: string; isThread: boolean; content: string };
			};
			expect(data.success).toBe(true);
			expect(data.data.isThread).toBe(true);
			expect(data.data.content).toBe("This is a child thread content");
		});

		it("should retrieve all threads under the root idea", async () => {
			const res = await app.request(
				`/api/ideas/${rootIdeaId}/thread`,
				{
					method: "GET",
					headers: new Headers(authHeaders),
				},
				env,
			);
			expect(res.status).toBe(200);
			const data = (await res.json()) as {
				success: boolean;
				data: Array<{ id: string; content: string; isThread: boolean }>;
			};
			expect(data.success).toBe(true);
			expect(data.data).toHaveLength(2); // Root + Child Thread
			expect(data.data[0].id).toBe(rootIdeaId);
			expect(data.data[0].isThread).toBe(false);
			expect(data.data[1].isThread).toBe(true);
		});

		it("should return 404 when trying to add a thread to a non-existent root idea", async () => {
			const nonExistentId = crypto.randomUUID();
			const res = await app.request(
				`/api/ideas/${nonExistentId}/thread`,
				{
					method: "POST",
					body: JSON.stringify({
						content: "Thread on non-existent root",
						tags: ["thread"],
					}),
					headers: new Headers(authHeaders),
				},
				env,
			);
			expect(res.status).toBe(404);
		});

		it("should delete the root idea and verify cascade deletion of threads", async () => {
			const deleteRes = await app.request(
				`/api/ideas/${rootIdeaId}`,
				{
					method: "DELETE",
					headers: new Headers(authHeaders),
				},
				env,
			);
			expect(deleteRes.status).toBe(200);

			// Fetching threads under the deleted root idea should return 404
			const fetchRes = await app.request(
				`/api/ideas/${rootIdeaId}/thread`,
				{
					method: "GET",
					headers: new Headers(authHeaders),
				},
				env,
			);
			expect(fetchRes.status).toBe(404);
		});
	});
});
