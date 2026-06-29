CREATE TABLE IF NOT EXISTS `SharedContent` (
    `id` VARCHAR(191) NOT NULL,
    `resourceType` VARCHAR(191) NOT NULL,
    `resourceId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `owner` VARCHAR(191) NOT NULL,
    `shareUrl` VARCHAR(191) NULL,
    `payload` JSON NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'VISIBLE',
    `views` INTEGER NOT NULL DEFAULT 0,
    `moderationNote` VARCHAR(191) NULL,
    `sharedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    `createdById` VARCHAR(191) NULL,

    UNIQUE INDEX `SharedContent_resourceType_resourceId_key`(`resourceType`, `resourceId`),
    INDEX `SharedContent_resourceType_idx`(`resourceType`),
    INDEX `SharedContent_status_idx`(`status`),
    INDEX `SharedContent_sharedAt_idx`(`sharedAt`),
    INDEX `SharedContent_createdById_idx`(`createdById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `SharedContent`
  ADD CONSTRAINT `SharedContent_createdById_fkey`
  FOREIGN KEY (`createdById`) REFERENCES `User`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;
