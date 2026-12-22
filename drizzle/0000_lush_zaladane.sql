CREATE TABLE `bottles` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`appellation` text NOT NULL,
	`region` text NOT NULL,
	`year` text NOT NULL,
	`color` text NOT NULL,
	`pairing` text NOT NULL,
	`bought_at` text NOT NULL,
	`tasted_at` text,
	`note` text NOT NULL,
	`image` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `user_bottles` (
	`user_id` text NOT NULL,
	`bottle_id` text NOT NULL,
	`shelf` text NOT NULL,
	`consumed_at` integer,
	`recommended_from_bottle_id` text,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `bottle_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`bottle_id`) REFERENCES `bottles`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`recommended_from_bottle_id`) REFERENCES `bottles`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "user_bottles_shelf_check" CHECK("user_bottles"."shelf" in ('cellar', 'drunk', 'wishlist'))
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);