import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth-schema";

export const ideas = sqliteTable(
	"ideas",
	{
		id: text("id")
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, {}),
		parentId: text("parent_id"),
		content: text("content").notNull(),
		tags: text("tags", { mode: "json" }).$type<string[]>().default([]),
		createdAt: integer("created_at", { mode: "timestamp_ms" })
			.notNull()
			.$defaultFn(() => new Date()),
		updatedAt: integer("updated_at", { mode: "timestamp_ms" })
			.notNull()
			.$defaultFn(() => new Date())
			.$onUpdate(() => new Date()),
		deletedAt: integer("deleted_at", { mode: "timestamp_ms" }),
	},
	(table) => [
		// 索引 1: 优化 Timeline 查询，排除已删除的数据
		index("idx_ideas_timeline")
			.on(table.userId, table.parentId, table.createdAt)
			.where(sql`deleted_at IS NULL`),

		// 索引 2: 优化 Thread 查询，同样过滤
		index("idx_ideas_thread_id")
			.on(table.parentId)
			.where(sql`deleted_at IS NULL`),
	],
);
