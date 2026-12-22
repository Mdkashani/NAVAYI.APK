CREATE TABLE `audio_contents` (
  `id` varchar(36) NOT NULL,
  `title` varchar(180) NOT NULL,
  `subtitle` varchar(240),
  `description` text,
  `kind` enum('story','soundscape','meditation','voice') NOT NULL DEFAULT 'soundscape',
  `storageKey` varchar(1024) NOT NULL,
  `artworkKey` varchar(1024),
  `mimeType` varchar(100) NOT NULL DEFAULT 'audio/mpeg',
  `durationSeconds` int,
  `isPublished` boolean NOT NULL DEFAULT false,
  `createdBy` int,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `audio_contents_id` PRIMARY KEY(`id`),
  CONSTRAINT `audio_contents_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE SET NULL
);
CREATE INDEX `audio_contents_published_kind_idx` ON `audio_contents` (`isPublished`, `kind`);
CREATE INDEX `audio_contents_created_at_idx` ON `audio_contents` (`createdAt`);
CREATE TABLE `library_items` (
  `id` varchar(36) NOT NULL,
  `userId` int NOT NULL,
  `contentId` varchar(36) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `library_items_id` PRIMARY KEY(`id`),
  CONSTRAINT `library_items_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CONSTRAINT `library_items_contentId_audio_contents_id_fk` FOREIGN KEY (`contentId`) REFERENCES `audio_contents`(`id`) ON DELETE CASCADE
);
CREATE UNIQUE INDEX `library_items_user_content_unique` ON `library_items` (`userId`, `contentId`);
CREATE INDEX `library_items_user_created_at_idx` ON `library_items` (`userId`, `createdAt`);
