-- CMS v2 (TanStack): auth endurecido. Ver src/server/auth.ts.
--
-- rate_limit:  límite de intentos de login de Better Auth (storage: 'database').
--              En memoria no sirve en Workers: cada isolate tendría su contador.
-- access_log:  una fila por inicio de sesión (quién, desde qué IP, cuándo). Las
--              sesiones caducan y se purgan; esto queda.
-- invitations: links de un solo uso para fijar contraseña (alta y reset). Solo
--              se guarda el SHA-256 del token, nunca el token.
--
-- Roles: 'user' pasa a llamarse 'editor' (ver src/admin/lib/permissions.ts).

CREATE TABLE `rate_limit` (
	`id` text PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`count` integer NOT NULL,
	`last_request` integer NOT NULL
);
CREATE UNIQUE INDEX `rate_limit_key_unique` ON `rate_limit` (`key`);

CREATE TABLE `access_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text NOT NULL,
	`ip_address` text,
	`user_agent` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
CREATE INDEX `access_log_user_idx` ON `access_log` (`user_id`, `created_at`);

CREATE TABLE `invitations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`created_by` text NOT NULL,
	`expires_at` integer NOT NULL,
	`used_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
CREATE UNIQUE INDEX `invitations_token_hash_unique` ON `invitations` (`token_hash`);

UPDATE `user` SET `role` = 'editor' WHERE `role` = 'user';
