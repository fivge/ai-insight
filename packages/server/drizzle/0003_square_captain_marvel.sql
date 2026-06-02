PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_ideas` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`content` text NOT NULL,
	`thread_id` text,
	`tags` text DEFAULT '[]',
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_ideas`("id", "user_id", "content", "thread_id", "tags", "created_at", "updated_at") SELECT "id", "user_id", "content", "thread_id", "tags", "created_at", "updated_at" FROM `ideas`;--> statement-breakpoint
DROP TABLE `ideas`;--> statement-breakpoint
ALTER TABLE `__new_ideas` RENAME TO `ideas`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `idx_ideas_timeline` ON `ideas` (`user_id`,`thread_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_ideas_thread_id` ON `ideas` (`thread_id`);