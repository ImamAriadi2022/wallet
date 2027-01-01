-- Analytics & Business Intelligence Phase 11
-- Adds: AnalyticsEvent model

CREATE TABLE `AnalyticsEvent` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NULL,
    `eventName` VARCHAR(100) NOT NULL,
    `eventCategory` VARCHAR(50) NOT NULL,
    `eventSource` VARCHAR(100) NULL,
    `metadata` TEXT NULL,
    `ipAddress` VARCHAR(45) NULL,
    `userAgent` TEXT NULL,
    `sessionId` VARCHAR(100) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`),
    INDEX `AnalyticsEvent_userId_idx` (`userId`),
    INDEX `AnalyticsEvent_eventName_idx` (`eventName`),
    INDEX `AnalyticsEvent_eventCategory_idx` (`eventCategory`),
    INDEX `AnalyticsEvent_createdAt_idx` (`createdAt`),
    INDEX `AnalyticsEvent_eventName_createdAt_idx` (`eventName`, `createdAt`),
    INDEX `AnalyticsEvent_eventCategory_createdAt_idx` (`eventCategory`, `createdAt`),

    CONSTRAINT `AnalyticsEvent_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
