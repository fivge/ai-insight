import { and, desc, eq, isNull } from "drizzle-orm";
import { validator } from "@/common/middleware";
import { honoFactory } from "@/core/factory";
import { ideas } from "@/db/schema/ideas-schema";
import { createIdeaSchema } from "./idea";

const ideasApp = honoFactory.createApp();

ideasApp.get("/", async (c) => {
	const db = c.get("db");
	const user = c.get("user");

	const timelineRows = await db.query.ideas.findMany({
		where: and(eq(ideas.userId, user.id), isNull(ideas.threadId)),
		orderBy: [desc(ideas.createdAt)],
		limit: 50,
	});

	return c.ok(timelineRows);
});

ideasApp.post("/", validator("json", createIdeaSchema), async (c) => {
	const db = c.get("db");
	const user = c.get("user");
	const body = c.req.valid("json");

	const { content, threadId, tags } = body;

	const [result] = await db
		.insert(ideas)
		.values({
			userId: user.id,
			content,
			threadId: threadId || null,
			tags,
		})
		.returning();

	// TODO: data handle
	return c.ok(result, { code: 201 });
});

export { ideasApp };
