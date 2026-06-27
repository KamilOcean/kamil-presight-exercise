PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`avatar` text NOT NULL,
	`first_name` text NOT NULL,
	`last_name` text NOT NULL,
	`age` integer NOT NULL,
	`nationality` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	CONSTRAINT "users_age_check" CHECK("__new_users"."age" BETWEEN 0 AND 120),
	CONSTRAINT "users_first_name_not_empty" CHECK(length("__new_users"."first_name") > 0),
	CONSTRAINT "users_last_name_not_empty" CHECK(length("__new_users"."last_name") > 0)
);
--> statement-breakpoint
INSERT INTO `__new_users`("id", "avatar", "first_name", "last_name", "age", "nationality", "created_at") SELECT "id", "avatar", "first_name", "last_name", "age", "nationality", "created_at" FROM `users`;--> statement-breakpoint
DROP TABLE `users`;--> statement-breakpoint
ALTER TABLE `__new_users` RENAME TO `users`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `users_first_name_idx` ON `users` (`first_name`);--> statement-breakpoint
CREATE INDEX `users_last_name_idx` ON `users` (`last_name`);--> statement-breakpoint
CREATE INDEX `users_age_idx` ON `users` (`age`);--> statement-breakpoint
CREATE INDEX `users_nationality_idx` ON `users` (`nationality`);