CREATE TABLE `hobbies` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `hobbies_name_unique` ON `hobbies` (`name`);--> statement-breakpoint
CREATE TABLE `seed_metadata` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `user_hobbies` (
	`user_id` integer NOT NULL,
	`hobby_id` integer NOT NULL,
	PRIMARY KEY(`user_id`, `hobby_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`hobby_id`) REFERENCES `hobbies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_hobbies_hobby_id_user_id_idx` ON `user_hobbies` (`hobby_id`,`user_id`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`avatar` text,
	`first_name` text NOT NULL,
	`last_name` text NOT NULL,
	`age` integer NOT NULL,
	`nationality` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	CONSTRAINT "users_age_check" CHECK("users"."age" BETWEEN 0 AND 120),
	CONSTRAINT "users_first_name_not_empty" CHECK(length("users"."first_name") > 0),
	CONSTRAINT "users_last_name_not_empty" CHECK(length("users"."last_name") > 0)
);
--> statement-breakpoint
CREATE INDEX `users_first_name_idx` ON `users` (`first_name`);--> statement-breakpoint
CREATE INDEX `users_last_name_idx` ON `users` (`last_name`);--> statement-breakpoint
CREATE INDEX `users_age_idx` ON `users` (`age`);--> statement-breakpoint
CREATE INDEX `users_nationality_idx` ON `users` (`nationality`);