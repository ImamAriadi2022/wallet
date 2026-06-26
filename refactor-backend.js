const fs = require('fs');
const path = require('path');

const baseDir = '/workspaces/wallet/src';
const serverDir = path.join(baseDir, 'server');

// The exact file mappings from old relative paths to new relative paths under src/server/
const mapping = {
  // guards
  'guards/admin.guard.ts': 'shared/permissions/AdminGuard.ts',
  'guards/feature.guard.ts': 'shared/permissions/FeatureGuard.ts',
  'guards/feature-flag.guard.ts': 'shared/permissions/FeatureFlagGuard.ts',
  'guards/permission.guard.ts': 'shared/permissions/PermissionGuard.ts',
  'guards/rate-limit.guard.ts': 'shared/middlewares/RateLimitGuard.ts',
  'guards/auth.guard.ts': 'shared/auth/AuthGuard.ts',

  // errors, lib, utils, types
  'errors/app-error.ts': 'shared/errors/AppError.ts',
  'lib/prisma.ts': 'shared/database/Prisma.ts',
  'lib/env.ts': 'shared/lib/Env.ts',
  'utils/logger.ts': 'shared/logger/Logger.ts',
  'utils/response.ts': 'shared/utils/Response.ts',
  'utils/error-handler.ts': 'shared/utils/ErrorHandler.ts',
  'types/base.dto.ts': 'shared/dto/BaseDTO.ts',

  // validators
  'validators/base.validator.ts': 'shared/validators/BaseValidator.ts',
  'validators/pagination.validator.ts': 'shared/validators/PaginationValidator.ts',
  'validators/id.validator.ts': 'shared/validators/IdValidator.ts',
  'validators/search.validator.ts': 'shared/validators/SearchValidator.ts',
  'validators/auth.validator.ts': 'shared/auth/AuthValidator.ts',
  'validators/settings.validator.ts': 'user/settings/SettingsValidator.ts',
  'validators/productivity.validator.ts': 'user/tasks/ProductivityValidator.ts',
  'validators/roadmap.validator.ts': 'admin/campaigns/RoadmapValidator.ts',
  'validators/travel-wishlist.validator.ts': 'user/travel/TravelWishlistValidator.ts',
  'validators/finance.validator.ts': 'user/finance/FinanceValidator.ts',
  'validators/privacy.validator.ts': 'user/settings/PrivacyValidator.ts',
  'validators/notification.validator.ts': 'user/notifications/NotificationValidator.ts',
  'validators/ai-subscription.validator.ts': 'shared/validators/AISubscriptionValidator.ts',
  'validators/announcement.validator.ts': 'admin/campaigns/AnnouncementValidator.ts',
  'validators/reminder.validator.ts': 'user/notifications/ReminderValidator.ts',
  'validators/preference.validator.ts': 'user/settings/PreferenceValidator.ts',
  'validators/profile.validator.ts': 'user/profile/ProfileValidator.ts',
  'validators/template.validator.ts': 'admin/system/TemplateValidator.ts',
  'validators/collaboration.validator.ts': 'user/teams/CollaborationValidator.ts',

  // repositories & services
  'repositories/account.repository.ts': 'user/accounts/AccountRepository.ts',
  'services/account.service.ts': 'user/accounts/AccountService.ts',

  'repositories/transaction.repository.ts': 'user/finance/TransactionRepository.ts',
  'services/transaction.service.ts': 'user/finance/TransactionService.ts',
  'services/finance-summary.service.ts': 'user/finance/FinanceSummaryService.ts',
  'services/finance-analytics.service.ts': 'admin/analytics/FinanceAnalyticsService.ts',

  'services/budget-analysis.service.ts': 'user/budgets/BudgetAnalysisService.ts',

  'repositories/goal.repository.ts': 'user/goals/GoalRepository.ts',
  'services/goal.service.ts': 'user/goals/GoalService.ts',
  'repositories/goal-milestone.repository.ts': 'user/goals/GoalMilestoneRepository.ts',
  'services/goal-milestone.service.ts': 'user/goals/GoalMilestoneService.ts',

  'repositories/holding.repository.ts': 'user/investments/HoldingRepository.ts',
  'services/holding.service.ts': 'user/investments/HoldingService.ts',

  'repositories/debt.repository.ts': 'user/debts/DebtRepository.ts',
  'services/debt.service.ts': 'user/debts/DebtService.ts',

  'repositories/profile.repository.ts': 'user/profile/ProfileRepository.ts',
  'services/profile.service.ts': 'user/profile/ProfileService.ts',
  'services/dashboard.service.ts': 'user/profile/DashboardService.ts',
  'services/dashboard-alert.service.ts': 'user/profile/DashboardAlertService.ts',

  'repositories/notification.repository.ts': 'user/notifications/NotificationRepository.ts',
  'services/notification.service.ts': 'user/notifications/NotificationService.ts',
  'services/notification-generator.service.ts': 'user/notifications/NotificationGeneratorService.ts',
  'services/delivery.service.ts': 'user/notifications/DeliveryService.ts',
  'repositories/notification-delivery.repository.ts': 'user/notifications/NotificationDeliveryRepository.ts',
  'repositories/user-reminder.repository.ts': 'user/notifications/UserReminderRepository.ts',
  'services/reminder.service.ts': 'user/notifications/ReminderService.ts',
  'services/reminder-scheduler.service.ts': 'user/notifications/ReminderSchedulerService.ts',
  'services/notification-analytics.service.ts': 'admin/analytics/NotificationAnalyticsService.ts',
  'services/notification-retention.service.ts': 'admin/analytics/NotificationRetentionService.ts',

  'repositories/settings.repository.ts': 'user/settings/SettingsRepository.ts',
  'services/settings.service.ts': 'user/settings/SettingsService.ts',
  'repositories/privacy.repository.ts': 'user/settings/PrivacyRepository.ts',
  'services/privacy.service.ts': 'user/settings/PrivacyService.ts',

  'repositories/task.repository.ts': 'user/tasks/TaskRepository.ts',
  'services/task.service.ts': 'user/tasks/TaskService.ts',
  'repositories/task-label.repository.ts': 'user/tasks/TaskLabelRepository.ts',
  'services/task-label.service.ts': 'user/tasks/TaskLabelService.ts',
  'services/productivity-summary.service.ts': 'user/tasks/ProductivitySummaryService.ts',
  'services/productivity-analytics.service.ts': 'admin/analytics/ProductivityAnalyticsService.ts',

  'repositories/project.repository.ts': 'user/projects/ProjectRepository.ts',
  'services/project.service.ts': 'user/projects/ProjectService.ts',

  'repositories/trip.repository.ts': 'user/travel/TripRepository.ts',
  'services/trip.service.ts': 'user/travel/TripService.ts',
  'repositories/trip-agenda.repository.ts': 'user/travel/TripAgendaRepository.ts',
  'services/trip-agenda.service.ts': 'user/travel/TripAgendaService.ts',
  'repositories/trip-checklist.repository.ts': 'user/travel/TripChecklistRepository.ts',
  'services/trip-checklist.service.ts': 'user/travel/TripChecklistService.ts',
  'repositories/trip-research.repository.ts': 'user/travel/TripResearchRepository.ts',
  'services/trip-research.service.ts': 'user/travel/TripResearchService.ts',
  'repositories/trip-review.repository.ts': 'user/travel/TripReviewRepository.ts',
  'services/trip-review.service.ts': 'user/travel/TripReviewService.ts',
  'services/travel-summary.service.ts': 'user/travel/TravelSummaryService.ts',
  'services/travel-analytics.service.ts': 'admin/analytics/TravelAnalyticsService.ts',

  'repositories/wishlist.repository.ts': 'user/wishlist/WishlistRepository.ts',
  'services/wishlist.service.ts': 'user/wishlist/WishlistService.ts',
  'repositories/wishlist-link.repository.ts': 'user/wishlist/WishlistLinkRepository.ts',
  'services/wishlist-link.service.ts': 'user/wishlist/WishlistLinkService.ts',

  'repositories/team.repository.ts': 'user/teams/TeamRepository.ts',
  'services/team.service.ts': 'user/teams/TeamService.ts',
  'repositories/team-member.repository.ts': 'user/teams/TeamMemberRepository.ts',

  'repositories/subscription.repository.ts': 'user/billing/SubscriptionRepository.ts',
  'services/subscription.service.ts': 'user/billing/SubscriptionService.ts',
  'repositories/invoice.repository.ts': 'user/billing/InvoiceRepository.ts',
  'services/invoice.service.ts': 'user/billing/InvoiceService.ts',
  'repositories/plan.repository.ts': 'admin/settings/PlanRepository.ts',
  'services/plan.service.ts': 'admin/settings/PlanService.ts',
  'repositories/coupon.repository.ts': 'admin/settings/CouponRepository.ts',
  'services/coupon.service.ts': 'admin/settings/CouponService.ts',
  'services/subscription-analytics.service.ts': 'admin/analytics/SubscriptionAnalyticsService.ts',

  'services/auth.service.ts': 'shared/auth/AuthService.ts',
  'repositories/user.repository.ts': 'shared/auth/UserRepository.ts',
  'repositories/session.repository.ts': 'shared/auth/SessionRepository.ts',
  'repositories/refresh-token.repository.ts': 'shared/auth/RefreshTokenRepository.ts',
  'repositories/password-reset-token.repository.ts': 'shared/auth/PasswordResetTokenRepository.ts',
  'repositories/trusted-device.repository.ts': 'shared/auth/TrustedDeviceRepository.ts',

  'services/admin-user.service.ts': 'admin/users/AdminUserService.ts',

  'repositories/campaign.repository.ts': 'admin/campaigns/CampaignRepository.ts',
  'services/campaign.service.ts': 'admin/campaigns/CampaignService.ts',
  'services/campaign-reminder.service.ts': 'admin/campaigns/CampaignReminderService.ts',
  'repositories/survey.repository.ts': 'admin/campaigns/SurveyRepository.ts',
  'repositories/survey-question.repository.ts': 'admin/campaigns/SurveyQuestionRepository.ts',
  'repositories/survey-response.repository.ts': 'admin/campaigns/SurveyResponseRepository.ts',
  'services/survey.service.ts': 'admin/campaigns/SurveyService.ts',
  'repositories/feedback.repository.ts': 'admin/campaigns/FeedbackRepository.ts',
  'services/feedback.service.ts': 'admin/campaigns/FeedbackService.ts',
  'repositories/testimonial.repository.ts': 'admin/campaigns/TestimonialRepository.ts',
  'services/testimonial.service.ts': 'admin/campaigns/TestimonialService.ts',
  'repositories/announcement.repository.ts': 'admin/campaigns/AnnouncementRepository.ts',
  'repositories/announcement-read.repository.ts': 'admin/campaigns/AnnouncementReadRepository.ts',
  'services/announcement.service.ts': 'admin/campaigns/AnnouncementService.ts',
  'services/roadmap.service.ts': 'admin/campaigns/RoadmapService.ts',

  'repositories/feature-flag.repository.ts': 'admin/system/FeatureFlagRepository.ts',
  'services/feature-flag.service.ts': 'admin/system/FeatureFlagService.ts',
  'repositories/prompt-registry.repository.ts': 'admin/system/PromptRegistryRepository.ts',
  'services/prompt-registry.service.ts': 'admin/system/PromptRegistryService.ts',
  'services/scheduler-lock.service.ts': 'admin/system/SchedulerLockService.ts',
  'services/error-monitoring.service.ts': 'admin/system/ErrorMonitoringService.ts',
  'services/production-readiness.service.ts': 'admin/system/ProductionReadinessService.ts',
  'repositories/notification-template.repository.ts': 'admin/system/NotificationTemplateRepository.ts',
  'services/notification-template.service.ts': 'admin/system/NotificationTemplateService.ts',
  'services/feature-access.service.ts': 'admin/system/FeatureAccessService.ts',
  'services/feature-usage.service.ts': 'admin/system/FeatureUsageService.ts',

  'repositories/audit-log.repository.ts': 'admin/audit/AuditLogRepository.ts',
  'services/audit-log.service.ts': 'admin/audit/AuditLogService.ts',

  'services/admin-analytics.service.ts': 'admin/analytics/AdminAnalyticsService.ts',
  'services/analytics.repository.ts': 'admin/analytics/AdminAnalyticsRepository.ts',
  'services/ai-analytics.service.ts': 'admin/analytics/AIAnalyticsService.ts',
  'services/analytics-batch.service.ts': 'admin/analytics/AnalyticsBatchService.ts',
  'services/analytics-tracking.service.ts': 'admin/analytics/AnalyticsTrackingService.ts',
  'services/analytics-retention.service.ts': 'admin/analytics/AnalyticsRetentionService.ts',
  'services/business-intelligence.service.ts': 'admin/analytics/BusinessIntelligenceService.ts',
  'services/funnel-analytics.service.ts': 'admin/analytics/FunnelAnalyticsService.ts',
  'services/kpi.service.ts': 'admin/analytics/KPIService.ts',
  'services/retention-analytics.service.ts': 'admin/analytics/RetentionAnalyticsService.ts',
  'services/executive-analytics.service.ts': 'admin/analytics/ExecutiveAnalyticsService.ts',
  'services/communication-analytics.service.ts': 'admin/analytics/CommunicationAnalyticsService.ts',
  'services/user-engagement.service.ts': 'admin/analytics/UserEngagementService.ts',

  'services/base.service.ts': 'shared/lib/BaseService.ts',
  'repositories/base.repository.ts': 'shared/lib/BaseRepository.ts',
  'services/rate-limit.service.ts': 'shared/lib/RateLimitService.ts',
  'services/ai-execution.service.ts': 'shared/lib/AIExecutionService.ts',
  'services/ai-usage.service.ts': 'shared/lib/AIUsageService.ts',
  'repositories/ai-usage.repository.ts': 'shared/lib/AIUsageRepository.ts',
  'services/ai-quota.service.ts': 'shared/lib/AIQuotaService.ts',
  'repositories/ai-quota.repository.ts': 'shared/lib/AIQuotaRepository.ts',
  'services/ai-feedback.service.ts': 'shared/lib/AIFeedbackService.ts',
  'repositories/ai-feedback.repository.ts': 'shared/lib/AIFeedbackRepository.ts',
};

// Find all TS/TSX files in a directory
function getFilesRecursively(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFilesRecursively(fullPath));
    } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
      results.push(fullPath);
    }
  });
  return results;
}

console.log('Step 1: Convert all relative imports in src/server/ files to absolute imports...');
const serverFiles = getFilesRecursively(serverDir);

serverFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  const fileDir = path.dirname(file);
  
  // Regex to match relative imports: from './something' or from '../something'
  const importRegex = /from\s+['"](\.\.?[^'"]+)['"]/g;
  
  let newContent = content.replace(importRegex, (matchStr, relativePath) => {
    // Resolve relative path to absolute filesystem path
    const resolvedPath = path.resolve(fileDir, relativePath);
    // Find path relative to "src"
    const relativeToSrc = path.relative(baseDir, resolvedPath);
    // Clean extension (.ts)
    const cleanPath = relativeToSrc.replace(/\.(ts|tsx)$/, '');
    
    return `from "@/current_placeholder/${cleanPath}"`;
  });

  // Temporarily label these so they map cleanly
  newContent = newContent.replaceAll('@/current_placeholder/server/', '@/server/');
  
  if (newContent !== content) {
    fs.writeFileSync(file, newContent, 'utf8');
  }
});
console.log('Done converting relative imports.');

console.log('Step 2: Move files and create directories...');
// Helper to create directory recursively
function ensureDirectoryExistence(filePath) {
  const dirname = path.dirname(filePath);
  if (fs.existsSync(dirname)) {
    return true;
  }
  ensureDirectoryExistence(dirname);
  fs.mkdirSync(dirname);
}

for (const [oldRel, newRel] of Object.entries(mapping)) {
  const oldPath = path.join(serverDir, oldRel);
  const newPath = path.join(serverDir, newRel);
  
  if (fs.existsSync(oldPath)) {
    ensureDirectoryExistence(newPath);
    fs.renameSync(oldPath, newPath);
  } else {
    console.warn(`Source file not found: ${oldPath}`);
  }
}
console.log('Done moving files.');

console.log('Step 3: Update imports in all source files recursively...');
const allSrcFiles = getFilesRecursively(baseDir);

// Build old-to-new import path map
const importMap = {};
for (const [oldRel, newRel] of Object.entries(mapping)) {
  const oldImport = `@/server/${oldRel.replace(/\.ts$/, '')}`;
  const newImport = `@/server/${newRel.replace(/\.ts$/, '')}`;
  importMap[oldImport] = newImport;
}

// Order keys by length descending to avoid partial matching errors
const sortedOldImports = Object.keys(importMap).sort((a, b) => b.length - a.length);

allSrcFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;
  
  sortedOldImports.forEach(oldImport => {
    content = content.replaceAll(oldImport, importMap[oldImport]);
  });
  
  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
  }
});
console.log('Done updating imports.');

console.log('Step 4: Clean up empty folders in src/server/...');
function removeEmptyDirs(dir) {
  if (!fs.existsSync(dir)) return;
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      removeEmptyDirs(fullPath);
    }
  });
  // Check if directory is now empty (ignore hidden files)
  const newList = fs.readdirSync(dir);
  if (newList.length === 0 && dir !== serverDir) {
    fs.rmdirSync(dir);
    console.log(`Removed empty directory: ${dir}`);
  }
}

removeEmptyDirs(serverDir);
console.log('Refactoring finished successfully!');
