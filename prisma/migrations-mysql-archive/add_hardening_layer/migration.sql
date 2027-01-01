-- Migration: add_hardening_layer
-- Phase 8.5: FeatureFlag, AuditLog, Coupon.allowedPlans, Database Indexes

-- Add allowedPlans column to Coupon
ALTER TABLE `Coupon` ADD COLUMN `allowedPlans` VARCHAR(191) NULL DEFAULT '';

-- Create FeatureFlag table
CREATE TABLE `FeatureFlag` (
    `id` VARCHAR(36) NOT NULL,
    `key` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `isEnabled` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `FeatureFlag_key_key`(`key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create AuditLog table
CREATE TABLE IF NOT EXISTS `AuditLog` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NULL,
    `action` VARCHAR(191) NOT NULL,
    `resource` VARCHAR(191) NOT NULL,
    `resourceId` VARCHAR(191) NULL,
    `metadata` VARCHAR(191) NULL,
    `ipAddress` VARCHAR(191) NULL,
    `userAgent` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `AuditLog_userId_idx`(`userId`),
    INDEX `AuditLog_action_idx`(`action`),
    INDEX `AuditLog_resource_idx`(`resource`),
    INDEX `AuditLog_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Add indexes for performance optimization
/*
-- User indexes
CREATE INDEX `User_status_idx` ON `User`(`status`);
CREATE INDEX `User_email_idx` ON `User`(`email`);
CREATE INDEX `User_username_idx` ON `User`(`username`);

-- Session indexes
CREATE INDEX `Session_userId_idx` ON `Session`(`userId`);
CREATE INDEX `Session_isActive_idx` ON `Session`(`isActive`);

-- RefreshToken indexes
CREATE INDEX `RefreshToken_userId_idx` ON `RefreshToken`(`userId`);

-- TrustedDevice indexes
CREATE INDEX `TrustedDevice_userId_idx` ON `TrustedDevice`(`userId`);

-- PasswordResetToken indexes
CREATE INDEX `PasswordResetToken_email_idx` ON `PasswordResetToken`(`email`);
CREATE INDEX `PasswordResetToken_expiresAt_idx` ON `PasswordResetToken`(`expiresAt`);

-- Account indexes
CREATE INDEX `Account_userId_idx` ON `Account`(`userId`);
CREATE INDEX `Account_type_idx` ON `Account`(`type`);

-- Transaction indexes
CREATE INDEX `Transaction_userId_idx` ON `Transaction`(`userId`);
CREATE INDEX `Transaction_accountId_idx` ON `Transaction`(`accountId`);
CREATE INDEX `Transaction_type_idx` ON `Transaction`(`type`);
CREATE INDEX `Transaction_category_idx` ON `Transaction`(`category`);
CREATE INDEX `Transaction_transactionDate_idx` ON `Transaction`(`transactionDate`);

-- Holding indexes
CREATE INDEX `Holding_userId_idx` ON `Holding`(`userId`);
CREATE INDEX `Holding_type_idx` ON `Holding`(`type`);

-- Debt indexes
CREATE INDEX `Debt_userId_idx` ON `Debt`(`userId`);
CREATE INDEX `Debt_status_idx` ON `Debt`(`status`);

-- Project indexes
CREATE INDEX `Project_userId_idx` ON `Project`(`userId`);
CREATE INDEX `Project_status_idx` ON `Project`(`status`);

-- Task indexes
CREATE INDEX `Task_userId_idx` ON `Task`(`userId`);
CREATE INDEX `Task_projectId_idx` ON `Task`(`projectId`);
CREATE INDEX `Task_status_idx` ON `Task`(`status`);
CREATE INDEX `Task_priority_idx` ON `Task`(`priority`);
CREATE INDEX `Task_dueDate_idx` ON `Task`(`dueDate`);

-- Goal indexes
CREATE INDEX `Goal_userId_idx` ON `Goal`(`userId`);
CREATE INDEX `Goal_category_idx` ON `Goal`(`category`);
CREATE INDEX `Goal_status_idx` ON `Goal`(`status`);

-- GoalMilestone indexes
CREATE INDEX `GoalMilestone_goalId_idx` ON `GoalMilestone`(`goalId`);

-- Trip indexes
CREATE INDEX `Trip_userId_idx` ON `Trip`(`userId`);
CREATE INDEX `Trip_status_idx` ON `Trip`(`status`);

-- TripChecklist indexes
CREATE INDEX `TripChecklist_tripId_idx` ON `TripChecklist`(`tripId`);

-- TripResearch indexes
CREATE INDEX `TripResearch_tripId_idx` ON `TripResearch`(`tripId`);

-- TripAgenda indexes
CREATE INDEX `TripAgenda_tripId_idx` ON `TripAgenda`(`tripId`);

-- Wishlist indexes
CREATE INDEX `Wishlist_userId_idx` ON `Wishlist`(`userId`);
CREATE INDEX `Wishlist_status_idx` ON `Wishlist`(`status`);

-- WishlistLink indexes
CREATE INDEX `WishlistLink_wishlistId_idx` ON `WishlistLink`(`wishlistId`);

-- Team indexes
CREATE INDEX `Team_ownerId_idx` ON `Team`(`ownerId`);

-- TeamMember indexes
CREATE INDEX `TeamMember_userId_idx` ON `TeamMember`(`userId`);

-- Feedback indexes
CREATE INDEX `Feedback_userId_idx` ON `Feedback`(`userId`);
CREATE INDEX `Feedback_category_idx` ON `Feedback`(`category`);
CREATE INDEX `Feedback_status_idx` ON `Feedback`(`status`);

-- SurveyQuestion indexes
CREATE INDEX `SurveyQuestion_surveyId_idx` ON `SurveyQuestion`(`surveyId`);

-- SurveyResponse indexes
CREATE INDEX `SurveyResponse_userId_idx` ON `SurveyResponse`(`userId`);
CREATE INDEX `SurveyResponse_surveyId_idx` ON `SurveyResponse`(`surveyId`);

-- Invoice indexes
CREATE INDEX `Invoice_userId_idx` ON `Invoice`(`userId`);
CREATE INDEX `Invoice_status_idx` ON `Invoice`(`status`);

-- AIUsage indexes
CREATE INDEX `AIUsage_userId_idx` ON `AIUsage`(`userId`);
CREATE INDEX `AIUsage_feature_idx` ON `AIUsage`(`feature`);
CREATE INDEX `AIUsage_createdAt_idx` ON `AIUsage`(`createdAt`);

-- AIFeedback indexes
CREATE INDEX `AIFeedback_userId_idx` ON `AIFeedback`(`userId`);
CREATE INDEX `AIFeedback_feature_idx` ON `AIFeedback`(`feature`);
*/
