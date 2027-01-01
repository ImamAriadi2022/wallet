-- Notification Domain Phase 10
-- Adds: Notification, NotificationTemplate, NotificationDelivery, Announcement, AnnouncementRead, UserReminder
-- Updates: NotificationPreference with enable* fields
-- Adds: User model reverse relations

-- Create Notification table
CREATE TABLE `Notification` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `message` TEXT NOT NULL,
    `type` VARCHAR(50) NOT NULL DEFAULT 'INFO',
    `category` VARCHAR(50) NOT NULL DEFAULT 'SYSTEM',
    `priority` VARCHAR(50) NOT NULL DEFAULT 'MEDIUM',
    `isRead` BOOLEAN NOT NULL DEFAULT false,
    `readAt` DATETIME(3) NULL,
    `metadata` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`),
    INDEX `Notification_userId_idx` (`userId`),
    INDEX `Notification_userId_isRead_idx` (`userId`, `isRead`),
    INDEX `Notification_category_idx` (`category`),
    INDEX `Notification_type_idx` (`type`),
    INDEX `Notification_priority_idx` (`priority`),
    INDEX `Notification_createdAt_idx` (`createdAt`),

    CONSTRAINT `Notification_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create NotificationTemplate table
CREATE TABLE `NotificationTemplate` (
    `id` VARCHAR(36) NOT NULL,
    `key` VARCHAR(100) NOT NULL,
    `titleTemplate` VARCHAR(255) NOT NULL,
    `messageTemplate` TEXT NOT NULL,
    `category` VARCHAR(50) NOT NULL DEFAULT 'SYSTEM',
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`),
    UNIQUE INDEX `NotificationTemplate_key_key` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create NotificationDelivery table
CREATE TABLE `NotificationDelivery` (
    `id` VARCHAR(36) NOT NULL,
    `notificationId` VARCHAR(36) NOT NULL,
    `channel` VARCHAR(50) NOT NULL DEFAULT 'IN_APP',
    `status` VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    `sentAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`),
    INDEX `NotificationDelivery_notificationId_idx` (`notificationId`),
    INDEX `NotificationDelivery_channel_idx` (`channel`),
    INDEX `NotificationDelivery_status_idx` (`status`),

    CONSTRAINT `NotificationDelivery_notificationId_fkey` FOREIGN KEY (`notificationId`) REFERENCES `Notification` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create Announcement table
CREATE TABLE `Announcement` (
    `id` VARCHAR(36) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `content` TEXT NOT NULL,
    `priority` VARCHAR(50) NOT NULL DEFAULT 'NORMAL',
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `startDate` DATETIME(3) NULL,
    `endDate` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`),
    INDEX `Announcement_isActive_idx` (`isActive`),
    INDEX `Announcement_priority_idx` (`priority`),
    INDEX `Announcement_startDate_endDate_idx` (`startDate`, `endDate`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create AnnouncementRead table
CREATE TABLE `AnnouncementRead` (
    `id` VARCHAR(36) NOT NULL,
    `announcementId` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NOT NULL,
    `readAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`),
    UNIQUE INDEX `AnnouncementRead_announcementId_userId_key` (`announcementId`, `userId`),
    INDEX `AnnouncementRead_userId_idx` (`userId`),

    CONSTRAINT `AnnouncementRead_announcementId_fkey` FOREIGN KEY (`announcementId`) REFERENCES `Announcement` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `AnnouncementRead_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create UserReminder table
CREATE TABLE `UserReminder` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NOT NULL,
    `type` VARCHAR(50) NOT NULL,
    `targetId` VARCHAR(36) NULL,
    `dismissedAt` DATETIME(3) NULL,
    `remindAt` DATETIME(3) NULL,
    `completedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`),
    INDEX `UserReminder_userId_idx` (`userId`),
    INDEX `UserReminder_type_idx` (`type`),
    INDEX `UserReminder_userId_type_idx` (`userId`, `type`),

    CONSTRAINT `UserReminder_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Update NotificationPreference: add enable* columns
ALTER TABLE `NotificationPreference`
    ADD COLUMN `enableSystem` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `enableFinance` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `enableGoals` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `enableProjects` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `enableTasks` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `enableTravel` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `enableWishlist` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `enableAI` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `enableSubscription` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `enableAnnouncements` BOOLEAN NOT NULL DEFAULT true;
