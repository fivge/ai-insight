import { honoFactory } from "@core/factory";
import { users } from "@db/schema";
import { drizzle } from "drizzle-orm/d1";
import { nanoid } from "nanoid";

const insights = honoFactory.createApp();

/**
 * 核心接口 1：获取灵感列表 (支持瀑布流分页与标签过滤)
 */
insights.get("/", async (c) => {
  const db = c.env.DB;
  const limit = parseInt(c.req.query("limit") || "20", 10);
  const offset = parseInt(c.req.query("offset") || "0", 10);
  const tag = c.req.query("tag");

  let query = `
    SELECT i.id, i.title, i.ai_content, i.created_at, 
           GROUP_CONCAT(t.name) as tags
    FROM insights i
    LEFT JOIN insight_tags it ON i.id = it.insight_id
    LEFT JOIN tags t ON it.tag_id = t.id
  `;
  const params: any[] = [];

  // 如果传了 tag，则进行过滤
  if (tag) {
    query += ` WHERE i.id IN (
      SELECT insight_id FROM insight_tags it2 
      JOIN tags t2 ON it2.tag_id = t2.id 
      WHERE t2.name = ?
    )`;
    params.push(tag);
  }

  query += ` GROUP BY i.id ORDER BY i.created_at DESC LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  try {
    const { results } = await db
      .prepare(query)
      .bind(...params)
      .all();

    // 简单的数据清洗，把逗号分隔的 tags 变成数组返回给前端
    const formattedResults = results.map((row: any) => ({
      ...row,
      tags: row.tags ? row.tags.split(",") : [],
    }));

    return c.json({ success: true, data: formattedResults });
  } catch (e: any) {
    return c.json({ success: false, error: e.message }, 500);
  }
});

/**
 * 核心接口 2：全文检索 (利用 SQLite FTS5，速度极快)
 */
insights.get("/search", async (c) => {
  const keyword = c.req.query("q");
  if (!keyword) return c.json({ success: true, data: [] });

  // 使用 FTS5 MATCH 语法
  const query = `
    SELECT id, title, snippet(insights_fts, 1, '<b>', '</b>', '...', 64) as match_content
    FROM insights_fts 
    WHERE insights_fts MATCH ? 
    ORDER BY rank 
    LIMIT 10
  `;

  // 在 SQLite fts 中，搜索关键字加上 * 号实现前缀匹配
  const ftsKeyword = `"${keyword}"*`;

  const { results } = await c.env.DB.prepare(query).bind(ftsKeyword).all();
  return c.json({ success: true, data: results });
});

/**
 * 核心接口 3：创建一条新灵感记录
 */
insights.post("/", async (c) => {
  const body = await c.req.json();
  const db = c.env.DB;

  const insightId = nanoid(10);
  const { title, prompt_context, ai_content, tags = [] } = body;

  // 因为涉及多表插入 (主表和标签关联表)，最好使用 D1 的批量执行保证一致性
  const statements = [];

  // 1. 插入主表
  statements.push(
    db
      .prepare(
        `INSERT INTO insights (id, title, prompt_context, ai_content) VALUES (?, ?, ?, ?)`,
      )
      .bind(insightId, title, prompt_context, ai_content),
  );

  // 2. 处理标签 (简化版：假设前端传来的 tags 已经是存在的 tag_id 或者我们需要先检查。
  // 严谨的做法是先 INSERT IGNORE tags 表，这里仅展示关联逻辑)
  for (const tagName of tags) {
    const tagId = nanoid(8); // 临时假设新建 tag
    statements.push(
      db
        .prepare(`INSERT OR IGNORE INTO tags (id, name) VALUES (?, ?)`)
        .bind(tagId, tagName),
    );
    statements.push(
      db
        .prepare(
          `INSERT INTO insight_tags (insight_id, tag_id) VALUES (?, (SELECT id FROM tags WHERE name = ?))`,
        )
        .bind(insightId, tagName),
    );
  }

  try {
    // 批量执行
    await db.batch(statements);
    return c.json({ success: true, id: insightId }, 201);
  } catch (e: any) {
    return c.json({ success: false, error: e.message }, 500);
  }
});

insights.get("/user", async (c) => {
  const db = drizzle(c.env.DB);
  const result = await db.select().from(users).all();
  return c.json({ foo: "bar", result });
});

export { insights };
