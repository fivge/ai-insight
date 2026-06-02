ALTER TABLE `ideas` RENAME COLUMN "thread_id" TO "parent_id";--> statement-breakpoint
DROP INDEX `idx_ideas_timeline`;--> statement-breakpoint
DROP INDEX `idx_ideas_thread_id`;--> statement-breakpoint
ALTER TABLE `ideas` ADD `deleted_at` integer;--> statement-breakpoint
CREATE INDEX `idx_ideas_timeline` ON `ideas` (`user_id`,`parent_id`,`created_at`) WHERE deleted_at IS NULL;--> statement-breakpoint
CREATE INDEX `idx_ideas_thread_id` ON `ideas` (`parent_id`) WHERE deleted_at IS NULL;