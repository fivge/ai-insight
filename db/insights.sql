-- 表 1: 核心灵感表 (insights)
CREATE TABLE insights (
    id TEXT PRIMARY KEY,               -- 唯一ID (nanoid或uuid)
    title TEXT NOT NULL,               -- 提炼的标题
    prompt_context TEXT,               -- 用户当时的提问/背景 (可为空)
    ai_content TEXT NOT NULL,          -- AI 回答的精华内容 (Markdown格式)
    content_type TEXT DEFAULT 'text',  -- 内容类型 (text, code, dialogue)
    is_archived INTEGER DEFAULT 0,     -- 是否归档
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 表 2: 标签表 (tags)
CREATE TABLE tags (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,         -- 标签名 (如: #React, #架构)
    color TEXT                         -- 标签颜色 (UI渲染用)
);

-- 表 3: 灵感-标签 关联表 (insight_tags - 多对多)
CREATE TABLE insight_tags (
    insight_id TEXT,
    tag_id TEXT,
    PRIMARY KEY (insight_id, tag_id),
    FOREIGN KEY (insight_id) REFERENCES insights(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

-- 表 4: 全文检索虚拟表 (使用 FTS5 引擎)
CREATE VIRTUAL TABLE insights_fts USING fts5(
    title,
    ai_content,
    prompt_context,
    content='insights',
    content_rowid='rowid'
);
-- 触发器：当 insights 表更新时，自动同步到 fts 虚拟表 (略，详见 SQLite FTS5 文档)
