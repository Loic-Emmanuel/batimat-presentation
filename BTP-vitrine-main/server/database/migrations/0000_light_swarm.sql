CREATE TABLE `articles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`titre` varchar(200) NOT NULL,
	`slug` varchar(200) NOT NULL,
	`extrait` varchar(300),
	`contenu` text NOT NULL,
	`image` varchar(255),
	`categorie_id` int,
	`auteur_id` int,
	`publie` boolean DEFAULT false,
	`publie_le` timestamp,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `articles_id` PRIMARY KEY(`id`),
	CONSTRAINT `articles_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(100) NOT NULL,
	`slug` varchar(100) NOT NULL,
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_nom_unique` UNIQUE(`nom`),
	CONSTRAINT `categories_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `contacts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(100) NOT NULL,
	`email` varchar(150) NOT NULL,
	`telephone` varchar(20),
	`sujet` enum('devis','information','partenariat','autre') NOT NULL DEFAULT 'information',
	`message` text NOT NULL,
	`lu` boolean DEFAULT false,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `contacts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `projets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`titre` varchar(200) NOT NULL,
	`slug` varchar(200) NOT NULL,
	`description` text NOT NULL,
	`image_principale` varchar(255),
	`localisation` varchar(255),
	`type_travaux_id` int,
	`date_realisation` date,
	`publie` boolean DEFAULT false,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `projets_id` PRIMARY KEY(`id`),
	CONSTRAINT `projets_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `projets_images` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projet_id` int NOT NULL,
	`url` varchar(255) NOT NULL,
	`alt` varchar(150),
	`ordre` int DEFAULT 0,
	CONSTRAINT `projets_images_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `services` (
	`id` int AUTO_INCREMENT NOT NULL,
	`titre` varchar(200) NOT NULL,
	`description` text NOT NULL,
	`icone` varchar(100),
	`ordre` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `services_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `type_travaux` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(100) NOT NULL,
	`slug` varchar(100) NOT NULL,
	CONSTRAINT `type_travaux_id` PRIMARY KEY(`id`),
	CONSTRAINT `type_travaux_nom_unique` UNIQUE(`nom`),
	CONSTRAINT `type_travaux_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(30) NOT NULL,
	`prenom` varchar(100) NOT NULL,
	`email` varchar(150) NOT NULL,
	`password` varchar(255) NOT NULL,
	`role` enum('admin','editeur') DEFAULT 'editeur',
	`token` varchar(255),
	`remember_me` boolean DEFAULT false,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
ALTER TABLE `articles` ADD CONSTRAINT `articles_categorie_id_categories_id_fk` FOREIGN KEY (`categorie_id`) REFERENCES `categories`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `articles` ADD CONSTRAINT `articles_auteur_id_users_id_fk` FOREIGN KEY (`auteur_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `projets` ADD CONSTRAINT `projets_type_travaux_id_type_travaux_id_fk` FOREIGN KEY (`type_travaux_id`) REFERENCES `type_travaux`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `projets_images` ADD CONSTRAINT `projets_images_projet_id_projets_id_fk` FOREIGN KEY (`projet_id`) REFERENCES `projets`(`id`) ON DELETE no action ON UPDATE no action;