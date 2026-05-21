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
		content: text("content").notNull(),
		// 4. Thread 关系 (单表结构的核心)
		threadId: text("thread_id"), // 为空 (null) 表示是 Root Idea；有值表示是依附于某 Root 的 Append Idea
		tags: text("tags", { mode: "json" }).$type<string[]>().default([]),
		createdAt: integer("created_at", { mode: "timestamp_ms" })
			.notNull()
			.default(sql`(strftime('%s%03d', 'now'))`), // D1 毫秒级时间戳兼容写法
		updatedAt: integer("updated_at", { mode: "timestamp_ms" })
			.notNull()
			.default(sql`(strftime('%s%03d', 'now'))`)
			.$onUpdate(() => new Date()), // Drizzle 魔法：更新这条数据时，自动将当前时间写入
	},
	(table) => [
		// 索引 1: 优化 Timeline (主页) 查询
		// 场景: "查找当前用户的所有 Root Idea，并按创建时间倒序排"
		// SQL 对应: WHERE user_id = ? AND thread_id IS NULL ORDER BY created_at DESC
		index("idx_ideas_timeline").on(
			table.userId,
			table.threadId,
			table.createdAt,
		),
		// 索引 2: 优化 Thread (展开流) 查询
		// 场景: "点击某卡片后，查找它下面挂载的所有追加想法"
		// SQL 对应: WHERE thread_id = ? ORDER BY created_at ASC
		index("idx_ideas_thread_id").on(table.threadId),
	],
);
