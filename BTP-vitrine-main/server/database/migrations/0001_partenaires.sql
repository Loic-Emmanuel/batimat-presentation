CREATE TABLE `partenaires` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(160) NOT NULL,
	`description` text NOT NULL,
	`logo` varchar(255),
	`site_web` varchar(255),
	`type_collaboration` varchar(120),
	`localisation` varchar(150),
	`ordre` int DEFAULT 0,
	`mise_en_avant` boolean DEFAULT false,
	`actif` boolean DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `partenaires_id` PRIMARY KEY(`id`)
);
