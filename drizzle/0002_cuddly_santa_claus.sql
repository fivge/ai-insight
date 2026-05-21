CREATE TABLE `ideas` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`content` text NOT NULL,
	`thread_id` text,
	`tags` text DEFAULT '[]',
	`created_at` integer DEFAULT (strftime('%s%03d', 'now')) NOT NULL,
	`updated_at` integer DEFAULT (strftime('%s%03d', 'now')) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_ideas_timeline` ON `ideas` (`user_id`,`thread_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_ideas_thread_id` ON `ideas` (`thread_id`);