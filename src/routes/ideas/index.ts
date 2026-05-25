import { and, desc, eq, isNull } from "drizzle-orm";
import { HttpError } from "@/common/api";
import { honoFactory } from "@/core/factory";
import { ideas } from "@/db/schema/ideas-schema";

const ideasApp = honoFactory.createApp();

ideasApp.get("/", async (c) => {
	const db = c.get("db");
	const user = c.get("user");

	const timelineRows = await db.query.ideas.findMany({
		where: and(eq(ideas.userId, user.id), isNull(ideas.threadId)),
		orderBy: [desc(ideas.createdAt)],
		limit: 50,
	});

	return c.json({ success: true, data: timelineRows });
});

export { ideasApp };
