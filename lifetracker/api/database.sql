-- LifeTracker: komplette Datenbank
-- Import in phpMyAdmin (Importieren) oder mit:
--   C:\xampp\mysql\bin\mysql.exe -u root < database.sql
--
-- Enthält alle Tabellen und die Stammdaten für den Skill-Tree.
-- Benutzer, Lernkarten usw. werden in der App angelegt.

CREATE DATABASE IF NOT EXISTS lifetracker CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE lifetracker;

-- Tabellen in beliebiger Reihenfolge anlegen, Fremdschlüssel erst am Ende prüfen
SET FOREIGN_KEY_CHECKS = 0;


CREATE TABLE IF NOT EXISTS `calendar_events` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `event_date` date NOT NULL,
  `event_time` varchar(5) DEFAULT '',
  `color` varchar(20) DEFAULT '#6366f1',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `calendar_events_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `decks` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `color` varchar(100) DEFAULT 'linear-gradient(135deg, #6366f1, #818cf8)',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `decks_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `flashcards` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `deck_id` int(11) NOT NULL,
  `front` text NOT NULL,
  `back` text NOT NULL,
  `difficulty` enum('new','easy','okay','hard') DEFAULT 'new',
  `next_review` datetime DEFAULT current_timestamp(),
  `times_reviewed` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `deck_id` (`deck_id`),
  CONSTRAINT `flashcards_ibfk_1` FOREIGN KEY (`deck_id`) REFERENCES `decks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `journal_entries` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `content` text NOT NULL,
  `mood` varchar(10) DEFAULT '',
  `entry_date` date NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_date` (`user_id`,`entry_date`),
  CONSTRAINT `journal_entries_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `personal_records` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `exercise_name` varchar(100) NOT NULL,
  `weight_kg` decimal(6,1) NOT NULL,
  `record_date` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `personal_records_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `savings_goals` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `target_amount` decimal(10,2) NOT NULL,
  `current_amount` decimal(10,2) DEFAULT 0.00,
  `icon` varchar(10) DEFAULT '',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `savings_goals_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `skill_categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `icon` varchar(10) DEFAULT '',
  `color` varchar(100) DEFAULT '',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `skills` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `category_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `skills_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `skill_categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `transactions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `type` enum('income','expense') NOT NULL,
  `category` varchar(50) NOT NULL,
  `description` varchar(200) DEFAULT '',
  `transaction_date` date NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `transactions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `travel_markers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `country` varchar(100) NOT NULL,
  `country_flag` varchar(10) DEFAULT '?️',
  `lat` decimal(10,6) NOT NULL,
  `lng` decimal(10,6) NOT NULL,
  `visit_date` varchar(50) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `type` enum('city','landmark','nature') DEFAULT 'city',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `travel_markers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `user_skills` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `skill_id` int(11) NOT NULL,
  `completed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_skill` (`user_id`,`skill_id`),
  KEY `skill_id` (`skill_id`),
  CONSTRAINT `user_skills_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_skills_ibfk_2` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `level` int(11) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `week_plan` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `day_of_week` tinyint(4) NOT NULL,
  `label` varchar(100) DEFAULT '',
  `is_rest` tinyint(1) DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_day` (`user_id`,`day_of_week`),
  CONSTRAINT `week_plan_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `workout_exercises` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `workout_id` int(11) NOT NULL,
  `exercise_name` varchar(100) NOT NULL,
  `sets_count` int(11) DEFAULT 0,
  `reps` int(11) DEFAULT 0,
  `weight_kg` decimal(6,1) DEFAULT 0.0,
  PRIMARY KEY (`id`),
  KEY `workout_id` (`workout_id`),
  CONSTRAINT `workout_exercises_ibfk_1` FOREIGN KEY (`workout_id`) REFERENCES `workouts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `workouts` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `duration_minutes` int(11) DEFAULT 0,
  `workout_date` date NOT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `workouts_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Stammdaten: Skill-Kategorien und Skills (Skill-Tree)
INSERT  IGNORE INTO `skill_categories` VALUES (1,'Sprachen','🌍','linear-gradient(135deg, #3b82f6, #60a5fa)');
INSERT  IGNORE INTO `skill_categories` VALUES (2,'Programmierung','💻','linear-gradient(135deg, #6366f1, #818cf8)');
INSERT  IGNORE INTO `skill_categories` VALUES (3,'Sport & Fitness','🏃','linear-gradient(135deg, #10b981, #34d399)');
INSERT  IGNORE INTO `skill_categories` VALUES (4,'Musik','🎵','linear-gradient(135deg, #8b5cf6, #c084fc)');
INSERT  IGNORE INTO `skill_categories` VALUES (5,'Kochen & Backen','🍳','linear-gradient(135deg, #f59e0b, #fbbf24)');
INSERT  IGNORE INTO `skill_categories` VALUES (6,'Kreativ','🎨','linear-gradient(135deg, #ef4444, #f87171)');
INSERT  IGNORE INTO `skills` VALUES (1,1,'Englisch');
INSERT  IGNORE INTO `skills` VALUES (2,1,'Französisch');
INSERT  IGNORE INTO `skills` VALUES (3,1,'Spanisch');
INSERT  IGNORE INTO `skills` VALUES (4,1,'Italienisch');
INSERT  IGNORE INTO `skills` VALUES (5,1,'Portugiesisch');
INSERT  IGNORE INTO `skills` VALUES (6,1,'Niederländisch');
INSERT  IGNORE INTO `skills` VALUES (7,1,'Schwedisch');
INSERT  IGNORE INTO `skills` VALUES (8,1,'Norwegisch');
INSERT  IGNORE INTO `skills` VALUES (9,1,'Dänisch');
INSERT  IGNORE INTO `skills` VALUES (10,1,'Finnisch');
INSERT  IGNORE INTO `skills` VALUES (11,1,'Polnisch');
INSERT  IGNORE INTO `skills` VALUES (12,1,'Tschechisch');
INSERT  IGNORE INTO `skills` VALUES (13,1,'Russisch');
INSERT  IGNORE INTO `skills` VALUES (14,1,'Ukrainisch');
INSERT  IGNORE INTO `skills` VALUES (15,1,'Griechisch');
INSERT  IGNORE INTO `skills` VALUES (16,1,'Türkisch');
INSERT  IGNORE INTO `skills` VALUES (17,1,'Arabisch');
INSERT  IGNORE INTO `skills` VALUES (18,1,'Hebräisch');
INSERT  IGNORE INTO `skills` VALUES (19,1,'Persisch');
INSERT  IGNORE INTO `skills` VALUES (20,1,'Hindi');
INSERT  IGNORE INTO `skills` VALUES (21,1,'Urdu');
INSERT  IGNORE INTO `skills` VALUES (22,1,'Bengali');
INSERT  IGNORE INTO `skills` VALUES (23,1,'Chinesisch (Mandarin)');
INSERT  IGNORE INTO `skills` VALUES (24,1,'Kantonesisch');
INSERT  IGNORE INTO `skills` VALUES (25,1,'Japanisch');
INSERT  IGNORE INTO `skills` VALUES (26,1,'Koreanisch');
INSERT  IGNORE INTO `skills` VALUES (27,1,'Vietnamesisch');
INSERT  IGNORE INTO `skills` VALUES (28,1,'Thai');
INSERT  IGNORE INTO `skills` VALUES (29,1,'Indonesisch');
INSERT  IGNORE INTO `skills` VALUES (30,1,'Malaiisch');
INSERT  IGNORE INTO `skills` VALUES (31,1,'Tagalog');
INSERT  IGNORE INTO `skills` VALUES (32,1,'Swahili');
INSERT  IGNORE INTO `skills` VALUES (33,1,'Afrikaans');
INSERT  IGNORE INTO `skills` VALUES (34,1,'Ungarisch');
INSERT  IGNORE INTO `skills` VALUES (35,1,'Rumänisch');
INSERT  IGNORE INTO `skills` VALUES (36,1,'Bulgarisch');
INSERT  IGNORE INTO `skills` VALUES (37,1,'Serbisch');
INSERT  IGNORE INTO `skills` VALUES (38,1,'Kroatisch');
INSERT  IGNORE INTO `skills` VALUES (39,1,'Slowenisch');
INSERT  IGNORE INTO `skills` VALUES (40,1,'Slowakisch');
INSERT  IGNORE INTO `skills` VALUES (41,1,'Litauisch');
INSERT  IGNORE INTO `skills` VALUES (42,1,'Lettisch');
INSERT  IGNORE INTO `skills` VALUES (43,1,'Estnisch');
INSERT  IGNORE INTO `skills` VALUES (44,1,'Isländisch');
INSERT  IGNORE INTO `skills` VALUES (45,1,'Irisch');
INSERT  IGNORE INTO `skills` VALUES (46,1,'Walisisch');
INSERT  IGNORE INTO `skills` VALUES (47,1,'Katalanisch');
INSERT  IGNORE INTO `skills` VALUES (48,1,'Georgisch');
INSERT  IGNORE INTO `skills` VALUES (49,1,'Lateinisch');
INSERT  IGNORE INTO `skills` VALUES (50,1,'Gebärdensprache');
INSERT  IGNORE INTO `skills` VALUES (51,2,'HTML');
INSERT  IGNORE INTO `skills` VALUES (52,2,'CSS');
INSERT  IGNORE INTO `skills` VALUES (53,2,'JavaScript');
INSERT  IGNORE INTO `skills` VALUES (54,2,'TypeScript');
INSERT  IGNORE INTO `skills` VALUES (55,2,'Python');
INSERT  IGNORE INTO `skills` VALUES (56,2,'Java');
INSERT  IGNORE INTO `skills` VALUES (57,2,'C');
INSERT  IGNORE INTO `skills` VALUES (58,2,'C++');
INSERT  IGNORE INTO `skills` VALUES (59,2,'C#');
INSERT  IGNORE INTO `skills` VALUES (60,2,'Go');
INSERT  IGNORE INTO `skills` VALUES (61,2,'Rust');
INSERT  IGNORE INTO `skills` VALUES (62,2,'Swift');
INSERT  IGNORE INTO `skills` VALUES (63,2,'Kotlin');
INSERT  IGNORE INTO `skills` VALUES (64,2,'PHP');
INSERT  IGNORE INTO `skills` VALUES (65,2,'Ruby');
INSERT  IGNORE INTO `skills` VALUES (66,2,'R');
INSERT  IGNORE INTO `skills` VALUES (67,2,'MATLAB');
INSERT  IGNORE INTO `skills` VALUES (68,2,'SQL');
INSERT  IGNORE INTO `skills` VALUES (69,2,'MongoDB');
INSERT  IGNORE INTO `skills` VALUES (70,2,'Git');
INSERT  IGNORE INTO `skills` VALUES (71,2,'Docker');
INSERT  IGNORE INTO `skills` VALUES (72,2,'Linux');
INSERT  IGNORE INTO `skills` VALUES (73,2,'React');
INSERT  IGNORE INTO `skills` VALUES (74,2,'Angular');
INSERT  IGNORE INTO `skills` VALUES (75,2,'Vue');
INSERT  IGNORE INTO `skills` VALUES (76,2,'Svelte');
INSERT  IGNORE INTO `skills` VALUES (77,2,'Node.js');
INSERT  IGNORE INTO `skills` VALUES (78,2,'Express');
INSERT  IGNORE INTO `skills` VALUES (79,2,'Django');
INSERT  IGNORE INTO `skills` VALUES (80,2,'Flask');
INSERT  IGNORE INTO `skills` VALUES (81,2,'Spring Boot');
INSERT  IGNORE INTO `skills` VALUES (82,2,'.NET');
INSERT  IGNORE INTO `skills` VALUES (83,2,'REST APIs');
INSERT  IGNORE INTO `skills` VALUES (84,2,'GraphQL');
INSERT  IGNORE INTO `skills` VALUES (85,2,'WebSockets');
INSERT  IGNORE INTO `skills` VALUES (86,2,'AWS');
INSERT  IGNORE INTO `skills` VALUES (87,2,'Azure');
INSERT  IGNORE INTO `skills` VALUES (88,2,'Firebase');
INSERT  IGNORE INTO `skills` VALUES (89,2,'Kubernetes');
INSERT  IGNORE INTO `skills` VALUES (90,2,'CI/CD');
INSERT  IGNORE INTO `skills` VALUES (91,2,'Unit Testing');
INSERT  IGNORE INTO `skills` VALUES (92,2,'Algorithmen');
INSERT  IGNORE INTO `skills` VALUES (93,2,'Datenstrukturen');
INSERT  IGNORE INTO `skills` VALUES (94,2,'Machine Learning');
INSERT  IGNORE INTO `skills` VALUES (95,2,'Regex');
INSERT  IGNORE INTO `skills` VALUES (96,2,'Bash/Shell');
INSERT  IGNORE INTO `skills` VALUES (97,2,'Cybersecurity');
INSERT  IGNORE INTO `skills` VALUES (98,2,'Blockchain');
INSERT  IGNORE INTO `skills` VALUES (99,2,'Figma');
INSERT  IGNORE INTO `skills` VALUES (100,2,'Assembly');
INSERT  IGNORE INTO `skills` VALUES (101,3,'Schwimmen');
INSERT  IGNORE INTO `skills` VALUES (102,3,'Laufen');
INSERT  IGNORE INTO `skills` VALUES (103,3,'Radfahren');
INSERT  IGNORE INTO `skills` VALUES (104,3,'Fußball');
INSERT  IGNORE INTO `skills` VALUES (105,3,'Basketball');
INSERT  IGNORE INTO `skills` VALUES (106,3,'Volleyball');
INSERT  IGNORE INTO `skills` VALUES (107,3,'Tennis');
INSERT  IGNORE INTO `skills` VALUES (108,3,'Badminton');
INSERT  IGNORE INTO `skills` VALUES (109,3,'Tischtennis');
INSERT  IGNORE INTO `skills` VALUES (110,3,'Handball');
INSERT  IGNORE INTO `skills` VALUES (111,3,'Boxen');
INSERT  IGNORE INTO `skills` VALUES (112,3,'Kickboxen');
INSERT  IGNORE INTO `skills` VALUES (113,3,'MMA');
INSERT  IGNORE INTO `skills` VALUES (114,3,'Judo');
INSERT  IGNORE INTO `skills` VALUES (115,3,'Karate');
INSERT  IGNORE INTO `skills` VALUES (116,3,'Taekwondo');
INSERT  IGNORE INTO `skills` VALUES (117,3,'Ringen');
INSERT  IGNORE INTO `skills` VALUES (118,3,'Klettern');
INSERT  IGNORE INTO `skills` VALUES (119,3,'Bouldern');
INSERT  IGNORE INTO `skills` VALUES (120,3,'Skifahren');
INSERT  IGNORE INTO `skills` VALUES (121,3,'Snowboarden');
INSERT  IGNORE INTO `skills` VALUES (122,3,'Surfen');
INSERT  IGNORE INTO `skills` VALUES (123,3,'Skateboarden');
INSERT  IGNORE INTO `skills` VALUES (124,3,'Inlineskaten');
INSERT  IGNORE INTO `skills` VALUES (125,3,'Eislaufen');
INSERT  IGNORE INTO `skills` VALUES (126,3,'Yoga');
INSERT  IGNORE INTO `skills` VALUES (127,3,'Pilates');
INSERT  IGNORE INTO `skills` VALUES (128,3,'Turnen');
INSERT  IGNORE INTO `skills` VALUES (129,3,'Parkour');
INSERT  IGNORE INTO `skills` VALUES (130,3,'Backflip');
INSERT  IGNORE INTO `skills` VALUES (131,3,'Handstand');
INSERT  IGNORE INTO `skills` VALUES (132,3,'Muscle-Up');
INSERT  IGNORE INTO `skills` VALUES (133,3,'Spagat');
INSERT  IGNORE INTO `skills` VALUES (134,3,'Seilspringen');
INSERT  IGNORE INTO `skills` VALUES (135,3,'Bogenschießen');
INSERT  IGNORE INTO `skills` VALUES (136,3,'Fechten');
INSERT  IGNORE INTO `skills` VALUES (137,3,'Golf');
INSERT  IGNORE INTO `skills` VALUES (138,3,'Rudern');
INSERT  IGNORE INTO `skills` VALUES (139,3,'Segeln');
INSERT  IGNORE INTO `skills` VALUES (140,3,'Tauchen');
INSERT  IGNORE INTO `skills` VALUES (141,3,'Reiten');
INSERT  IGNORE INTO `skills` VALUES (142,3,'Tanzen');
INSERT  IGNORE INTO `skills` VALUES (143,3,'Breakdance');
INSERT  IGNORE INTO `skills` VALUES (144,3,'Akrobatik');
INSERT  IGNORE INTO `skills` VALUES (145,3,'Slackline');
INSERT  IGNORE INTO `skills` VALUES (146,3,'Trampolin');
INSERT  IGNORE INTO `skills` VALUES (147,3,'CrossFit');
INSERT  IGNORE INTO `skills` VALUES (148,3,'Gewichtheben');
INSERT  IGNORE INTO `skills` VALUES (149,3,'Marathon');
INSERT  IGNORE INTO `skills` VALUES (150,3,'Triathlon');
INSERT  IGNORE INTO `skills` VALUES (151,4,'Klavier');
INSERT  IGNORE INTO `skills` VALUES (152,4,'Gitarre');
INSERT  IGNORE INTO `skills` VALUES (153,4,'E-Gitarre');
INSERT  IGNORE INTO `skills` VALUES (154,4,'Bass');
INSERT  IGNORE INTO `skills` VALUES (155,4,'Schlagzeug');
INSERT  IGNORE INTO `skills` VALUES (156,4,'Violine');
INSERT  IGNORE INTO `skills` VALUES (157,4,'Cello');
INSERT  IGNORE INTO `skills` VALUES (158,4,'Kontrabass');
INSERT  IGNORE INTO `skills` VALUES (159,4,'Flöte');
INSERT  IGNORE INTO `skills` VALUES (160,4,'Klarinette');
INSERT  IGNORE INTO `skills` VALUES (161,4,'Saxophon');
INSERT  IGNORE INTO `skills` VALUES (162,4,'Trompete');
INSERT  IGNORE INTO `skills` VALUES (163,4,'Posaune');
INSERT  IGNORE INTO `skills` VALUES (164,4,'Oboe');
INSERT  IGNORE INTO `skills` VALUES (165,4,'Harfe');
INSERT  IGNORE INTO `skills` VALUES (166,4,'Ukulele');
INSERT  IGNORE INTO `skills` VALUES (167,4,'Banjo');
INSERT  IGNORE INTO `skills` VALUES (168,4,'Mandoline');
INSERT  IGNORE INTO `skills` VALUES (169,4,'Akkordeon');
INSERT  IGNORE INTO `skills` VALUES (170,4,'Mundharmonika');
INSERT  IGNORE INTO `skills` VALUES (171,4,'Didgeridoo');
INSERT  IGNORE INTO `skills` VALUES (172,4,'Synthesizer');
INSERT  IGNORE INTO `skills` VALUES (173,4,'DJ/Mixing');
INSERT  IGNORE INTO `skills` VALUES (174,4,'Beatboxing');
INSERT  IGNORE INTO `skills` VALUES (175,4,'Gesang');
INSERT  IGNORE INTO `skills` VALUES (176,4,'Songwriting');
INSERT  IGNORE INTO `skills` VALUES (177,4,'Musiktheorie');
INSERT  IGNORE INTO `skills` VALUES (178,4,'Notenlesen');
INSERT  IGNORE INTO `skills` VALUES (179,4,'Gehörbildung');
INSERT  IGNORE INTO `skills` VALUES (180,4,'Improvisation');
INSERT  IGNORE INTO `skills` VALUES (181,4,'Komposition');
INSERT  IGNORE INTO `skills` VALUES (182,4,'Musikproduktion');
INSERT  IGNORE INTO `skills` VALUES (183,4,'Ableton');
INSERT  IGNORE INTO `skills` VALUES (184,4,'FL Studio');
INSERT  IGNORE INTO `skills` VALUES (185,4,'Logic Pro');
INSERT  IGNORE INTO `skills` VALUES (186,4,'Tontechnik');
INSERT  IGNORE INTO `skills` VALUES (187,4,'Dirigieren');
INSERT  IGNORE INTO `skills` VALUES (188,4,'Rap/Flow');
INSERT  IGNORE INTO `skills` VALUES (189,4,'Beatmaking');
INSERT  IGNORE INTO `skills` VALUES (190,4,'Sampling');
INSERT  IGNORE INTO `skills` VALUES (191,4,'Mastering');
INSERT  IGNORE INTO `skills` VALUES (192,4,'Mixing');
INSERT  IGNORE INTO `skills` VALUES (193,4,'Looping');
INSERT  IGNORE INTO `skills` VALUES (194,4,'Fingerpicking');
INSERT  IGNORE INTO `skills` VALUES (195,4,'Cajon');
INSERT  IGNORE INTO `skills` VALUES (196,4,'Kalimba');
INSERT  IGNORE INTO `skills` VALUES (197,4,'Theremin');
INSERT  IGNORE INTO `skills` VALUES (198,4,'Whistling');
INSERT  IGNORE INTO `skills` VALUES (199,4,'A-cappella');
INSERT  IGNORE INTO `skills` VALUES (200,4,'Chorgesang');
INSERT  IGNORE INTO `skills` VALUES (201,5,'Pasta selber machen');
INSERT  IGNORE INTO `skills` VALUES (202,5,'Sushi rollen');
INSERT  IGNORE INTO `skills` VALUES (203,5,'Brot backen');
INSERT  IGNORE INTO `skills` VALUES (204,5,'Pizza backen');
INSERT  IGNORE INTO `skills` VALUES (205,5,'Steak braten');
INSERT  IGNORE INTO `skills` VALUES (206,5,'Fisch filetieren');
INSERT  IGNORE INTO `skills` VALUES (207,5,'Messer schärfen');
INSERT  IGNORE INTO `skills` VALUES (208,5,'Soßen kochen');
INSERT  IGNORE INTO `skills` VALUES (209,5,'Curry kochen');
INSERT  IGNORE INTO `skills` VALUES (210,5,'Wok-Gerichte');
INSERT  IGNORE INTO `skills` VALUES (211,5,'Dumplings');
INSERT  IGNORE INTO `skills` VALUES (212,5,'Ramen');
INSERT  IGNORE INTO `skills` VALUES (213,5,'Thai Curry');
INSERT  IGNORE INTO `skills` VALUES (214,5,'Paella');
INSERT  IGNORE INTO `skills` VALUES (215,5,'Risotto');
INSERT  IGNORE INTO `skills` VALUES (216,5,'Quiche');
INSERT  IGNORE INTO `skills` VALUES (217,5,'Crêpes');
INSERT  IGNORE INTO `skills` VALUES (218,5,'Kuchen backen');
INSERT  IGNORE INTO `skills` VALUES (219,5,'Torten dekorieren');
INSERT  IGNORE INTO `skills` VALUES (220,5,'Pralinen machen');
INSERT  IGNORE INTO `skills` VALUES (221,5,'Marmelade kochen');
INSERT  IGNORE INTO `skills` VALUES (222,5,'Fermentieren');
INSERT  IGNORE INTO `skills` VALUES (223,5,'Sauerteig');
INSERT  IGNORE INTO `skills` VALUES (224,5,'Croissants');
INSERT  IGNORE INTO `skills` VALUES (225,5,'Macarons');
INSERT  IGNORE INTO `skills` VALUES (226,5,'Grillen');
INSERT  IGNORE INTO `skills` VALUES (227,5,'Räuchern');
INSERT  IGNORE INTO `skills` VALUES (228,5,'Sous-Vide');
INSERT  IGNORE INTO `skills` VALUES (229,5,'Meal Prep');
INSERT  IGNORE INTO `skills` VALUES (230,5,'Cocktails mixen');
INSERT  IGNORE INTO `skills` VALUES (231,5,'Kaffee rösten');
INSERT  IGNORE INTO `skills` VALUES (232,5,'Latte Art');
INSERT  IGNORE INTO `skills` VALUES (233,5,'Gewürze mischen');
INSERT  IGNORE INTO `skills` VALUES (234,5,'Hummus');
INSERT  IGNORE INTO `skills` VALUES (235,5,'Guacamole');
INSERT  IGNORE INTO `skills` VALUES (236,5,'Dim Sum');
INSERT  IGNORE INTO `skills` VALUES (237,5,'Tapas');
INSERT  IGNORE INTO `skills` VALUES (238,5,'Fondue');
INSERT  IGNORE INTO `skills` VALUES (239,5,'Käse machen');
INSERT  IGNORE INTO `skills` VALUES (240,5,'Eis machen');
INSERT  IGNORE INTO `skills` VALUES (241,5,'Schokolade temperieren');
INSERT  IGNORE INTO `skills` VALUES (242,5,'Naan backen');
INSERT  IGNORE INTO `skills` VALUES (243,5,'Kimchi');
INSERT  IGNORE INTO `skills` VALUES (244,5,'Kombucha');
INSERT  IGNORE INTO `skills` VALUES (245,5,'Pesto');
INSERT  IGNORE INTO `skills` VALUES (246,5,'Ravioli');
INSERT  IGNORE INTO `skills` VALUES (247,5,'Tiramisu');
INSERT  IGNORE INTO `skills` VALUES (248,5,'Chutneys');
INSERT  IGNORE INTO `skills` VALUES (249,5,'Smoothies');
INSERT  IGNORE INTO `skills` VALUES (250,5,'Einlegen');
INSERT  IGNORE INTO `skills` VALUES (251,6,'Zeichnen');
INSERT  IGNORE INTO `skills` VALUES (252,6,'Malen (Acryl)');
INSERT  IGNORE INTO `skills` VALUES (253,6,'Aquarell');
INSERT  IGNORE INTO `skills` VALUES (254,6,'Ölmalerei');
INSERT  IGNORE INTO `skills` VALUES (255,6,'Kalligraphie');
INSERT  IGNORE INTO `skills` VALUES (256,6,'Lettering');
INSERT  IGNORE INTO `skills` VALUES (257,6,'Fotografieren');
INSERT  IGNORE INTO `skills` VALUES (258,6,'Bildbearbeitung');
INSERT  IGNORE INTO `skills` VALUES (259,6,'Videoschnitt');
INSERT  IGNORE INTO `skills` VALUES (260,6,'Animation');
INSERT  IGNORE INTO `skills` VALUES (261,6,'3D-Modellierung');
INSERT  IGNORE INTO `skills` VALUES (262,6,'Illustration');
INSERT  IGNORE INTO `skills` VALUES (263,6,'Comic zeichnen');
INSERT  IGNORE INTO `skills` VALUES (264,6,'Origami');
INSERT  IGNORE INTO `skills` VALUES (265,6,'Töpfern');
INSERT  IGNORE INTO `skills` VALUES (266,6,'Nähen');
INSERT  IGNORE INTO `skills` VALUES (267,6,'Stricken');
INSERT  IGNORE INTO `skills` VALUES (268,6,'Häkeln');
INSERT  IGNORE INTO `skills` VALUES (269,6,'Sticken');
INSERT  IGNORE INTO `skills` VALUES (270,6,'Schmuck machen');
INSERT  IGNORE INTO `skills` VALUES (271,6,'Holzarbeiten');
INSERT  IGNORE INTO `skills` VALUES (272,6,'Lederarbeiten');
INSERT  IGNORE INTO `skills` VALUES (273,6,'Kerzen gießen');
INSERT  IGNORE INTO `skills` VALUES (274,6,'Siebdruck');
INSERT  IGNORE INTO `skills` VALUES (275,6,'Linolschnitt');
INSERT  IGNORE INTO `skills` VALUES (276,6,'Graffiti/Street Art');
INSERT  IGNORE INTO `skills` VALUES (277,6,'Tattoo-Design');
INSERT  IGNORE INTO `skills` VALUES (278,6,'UX/UI Design');
INSERT  IGNORE INTO `skills` VALUES (279,6,'Webdesign');
INSERT  IGNORE INTO `skills` VALUES (280,6,'Logo-Design');
INSERT  IGNORE INTO `skills` VALUES (281,6,'Typografie');
INSERT  IGNORE INTO `skills` VALUES (282,6,'Podcasting');
INSERT  IGNORE INTO `skills` VALUES (283,6,'Streaming');
INSERT  IGNORE INTO `skills` VALUES (284,6,'Blogging');
INSERT  IGNORE INTO `skills` VALUES (285,6,'Kreatives Schreiben');
INSERT  IGNORE INTO `skills` VALUES (286,6,'Poetry');
INSERT  IGNORE INTO `skills` VALUES (287,6,'Drehbuchschreiben');
INSERT  IGNORE INTO `skills` VALUES (288,6,'Buchbinden');
INSERT  IGNORE INTO `skills` VALUES (289,6,'Makramee');
INSERT  IGNORE INTO `skills` VALUES (290,6,'Mosaik');
INSERT  IGNORE INTO `skills` VALUES (291,6,'Glasmalerei');
INSERT  IGNORE INTO `skills` VALUES (292,6,'Bildhauerei');
INSERT  IGNORE INTO `skills` VALUES (293,6,'Scrapbooking');
INSERT  IGNORE INTO `skills` VALUES (294,6,'Modellbau');
INSERT  IGNORE INTO `skills` VALUES (295,6,'Cosplay');
INSERT  IGNORE INTO `skills` VALUES (296,6,'Floristik');
INSERT  IGNORE INTO `skills` VALUES (297,6,'Interior Design');
INSERT  IGNORE INTO `skills` VALUES (298,6,'Upcycling');
INSERT  IGNORE INTO `skills` VALUES (299,6,'Handlettering');
INSERT  IGNORE INTO `skills` VALUES (300,6,'Drucken');

SET FOREIGN_KEY_CHECKS = 1;
