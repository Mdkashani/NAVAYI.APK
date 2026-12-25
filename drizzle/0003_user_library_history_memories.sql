ALTER TABLE `audio_contents` ADD COLUMN `analysisTimeline` json NULL;

ALTER TABLE `library_items` ADD COLUMN `isFavorite` boolean NOT NULL DEFAULT false;

CREATE TABLE `listening_history` (
  `id` varchar(36) NOT NULL,
  `userId` int NOT NULL,
  `contentId` varchar(36) NOT NULL,
  `positionSeconds` int NOT NULL DEFAULT 0,
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `listening_history_id` PRIMARY KEY(`id`),
  CONSTRAINT `listening_history_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CONSTRAINT `listening_history_contentId_audio_contents_id_fk` FOREIGN KEY (`contentId`) REFERENCES `audio_contents`(`id`) ON DELETE CASCADE
);
CREATE UNIQUE INDEX `listening_history_user_content_unique` ON `listening_history` (`userId`, `contentId`);
CREATE INDEX `listening_history_user_updated_at_idx` ON `listening_history` (`userId`, `updatedAt`);

CREATE TABLE `user_memories` (
  `id` varchar(36) NOT NULL,
  `userId` int NOT NULL,
  `title` varchar(120) NOT NULL,
  `body` text NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `user_memories_id` PRIMARY KEY(`id`),
  CONSTRAINT `user_memories_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
CREATE INDEX `user_memories_user_created_at_idx` ON `user_memories` (`userId`, `createdAt`);
