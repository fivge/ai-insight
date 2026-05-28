import { and, asc, desc, eq, isNull, lt, or, sql } from "drizzle-orm";
import { HttpError } from "@/common/api";
import { validator } from "@/common/middleware";
import { honoFactory } from "@/core/factory";
import { ideas } from "@/db/schema/ideas-schema";
import {
	createIdeaSchema,
	getIdeasQuerySchema,
	ideaIdSchema,
	updateIdeaSchema,
} from "./ideas.schema";
import { ideasService } from "./ideas.service";

const ideasApp = honoFactory.createApp();

// get all root ideas
ideasApp.get("/", validator("query", getIdeasQuerySchema), async (c) => {
	const db = c.get("db");
	const user = c.get("user");
	const { tag, cursor, limit } = c.req.valid("query");

	const rows = await db.query.ideas.findMany({
		where: and(
			eq(ideas.userId, user.id),
			isNull(ideas.parentId),
			isNull(ideas.deletedAt),
			tag
				? sql`exists (select 1 from json_each(${ideas.tags}) where value = ${tag})`
				: undefined,
			cursor ? lt(ideas.createdAt, new Date(cursor)) : undefined,
		),
		orderBy: [desc(ideas.createdAt)],
		limit: limit + 1,
	});

	const hasNext = rows.length > limit;
	const list = hasNext ? rows.slice(0, limit) : rows;
	const nextCursor = hasNext ? list[list.length - 1].createdAt.getTime() : null;

	return c.ok({
		list: ideasService.transformIdeas(list),
		cursor: nextCursor,
	});
});

// get root idea
ideasApp.get("/:id", validator("param", ideaIdSchema), async (c) => {
	const db = c.get("db");
	const user = c.get("user");

	const { id } = c.req.valid("param");

	const row = await db.query.ideas.findFirst({
		where: and(
			eq(ideas.userId, user.id),
			eq(ideas.id, id),
			isNull(ideas.deletedAt),
		),
	});

	if (!row) {
		throw HttpError({ code: 404, message: "Idea not found" });
	}

	return c.ok(ideasService.transformIdea(row));
});

// add root idea
ideasApp.post("/", validator("json", createIdeaSchema), async (c) => {
	const db = c.get("db");
	const user = c.get("user");

	const { content, tags } = c.req.valid("json");

	const [row] = await db
		.insert(ideas)
		.values({
			userId: user.id,
			content,
			tags,
		})
		.returning();

	// TODO: data handle
	return c.ok(ideasService.transformIdea(row), { code: 201 });
});

// update root idea / thread
ideasApp.put(
	"/:id",
	validator("param", ideaIdSchema),
	validator("json", updateIdeaSchema),
	async (c) => {
		const db = c.get("db");
		const user = c.get("user");

		const { id } = c.req.valid("param");
		const { content, tags } = c.req.valid("json");

		const [row] = await db
			.update(ideas)
			.set({
				content,
				tags,
			})
			.where(
				and(
					eq(ideas.userId, user.id),
					eq(ideas.id, id),
					isNull(ideas.deletedAt),
				),
			)
			.returning();

		if (!row) {
			throw HttpError({
				code: 404,
				message: "Idea not found or you do not have permission to update it",
			});
		}

		return c.ok(ideasService.transformIdea(row));
	},
);

// delete root idea / thread
ideasApp.delete("/:id", validator("param", ideaIdSchema), async (c) => {
	const db = c.get("db");
	const user = c.get("user");

	const { id } = c.req.valid("param");

	const rows = await db
		.update(ideas)
		.set({ deletedAt: new Date() })
		.where(
			and(
				eq(ideas.userId, user.id),
				// 级联软删除：删 Root 会把底下的 Thread 一起软删除
				or(eq(ideas.id, id), eq(ideas.parentId, id)),
				isNull(ideas.deletedAt),
			),
		)
		.returning({ id: ideas.id });

	if (!rows || rows.length === 0) {
		throw HttpError({
			code: 404,
			message: "Idea not found or you do not have permission to delete it",
		});
	}

	return c.ok({ id: rows.map((row) => row.id) });
});

// get threads by root idea id
ideasApp.get("/:id/thread", validator("param", ideaIdSchema), async (c) => {
	const db = c.get("db");
	const user = c.get("user");

	const { id } = c.req.valid("param");

	const targetIdea = await db.query.ideas.findFirst({
		where: and(
			eq(ideas.userId, user.id),
			eq(ideas.id, id),
			isNull(ideas.deletedAt),
		),
	});

	if (!targetIdea) {
		throw HttpError({ code: 404, message: "Idea not found" });
	}

	const rootId = targetIdea.parentId || targetIdea.id;

	const rows = await db.query.ideas.findMany({
		where: and(
			eq(ideas.userId, user.id),
			or(eq(ideas.id, rootId), eq(ideas.parentId, rootId)),
			isNull(ideas.deletedAt),
		),
		orderBy: [asc(ideas.createdAt)],
	});

	return c.ok(ideasService.transformIdeas(rows));
});

// add thread
ideasApp.post(
	"/:id/thread",
	validator("param", ideaIdSchema),
	validator("json", createIdeaSchema),
	async (c) => {
		const db = c.get("db");
		const user = c.get("user");

		const { id } = c.req.valid("param");
		const { content, tags } = c.req.valid("json");

		const idea = await db.query.ideas.findFirst({
			where: and(
				eq(ideas.userId, user.id),
				eq(ideas.id, id),
				isNull(ideas.parentId),
				isNull(ideas.deletedAt),
			),
		});

		if (!idea) {
			throw HttpError({ code: 404, message: "Root idea not found" });
		}

		const [result] = await db
			.insert(ideas)
			.values({
				userId: user.id,
				parentId: id,
				content,
				tags,
			})
			.returning();

		// TODO: data handle
		return c.ok(ideasService.transformIdea(result), { code: 201 });
	},
);

export { ideasApp };
