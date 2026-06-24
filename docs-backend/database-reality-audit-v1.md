# Database Reality Audit — Phase 13.6 M6

## Schema Overview
- **Total models**: 53
- **Provider**: MySQL via Prisma ORM
- **Migrations**: 9 SQL migration directories

## Model Count by Domain

| Domain | Models |
|--------|--------|
| Auth/User | 12 (User, Role, Permission, Session, RefreshToken, TrustedDevice, PasswordResetToken, Profile, UserSettings, AIConsent, PrivacyPreference, NotificationPreference) |
| Finance | 4 (Account, Transaction, Holding, Debt) |
| Productivity | 5 (Task, TaskLabel, Project, Goal, GoalMilestone) |
| Travel & Wishlist | 7 (Trip, TripChecklist, TripResearch, TripAgenda, TripReview, Wishlist, WishlistLink) |
| Collaboration | 8 (Team, TeamMember, Feedback, Survey, SurveyQuestion, SurveyResponse, Testimonial, Campaign) |
| AI & Subscription | 8 (Plan, Subscription, Coupon, Invoice, AIQuota, AIUsage, AIFeedback, PromptRegistry) |
| Notification | 6 (Notification, NotificationTemplate, NotificationDelivery, Announcement, AnnouncementRead, UserReminder) |
| Admin | 3 (FeatureFlag, AuditLog, AnalyticsEvent) |

## Migration Status

| Migration | Tables | Status |
|-----------|--------|--------|
| `add_finance_domain` | Account, Transaction, Holding, Debt | Applied |
| `add_travel_wishlist_domain` | Trip, TripChecklist, Research, Agenda, Review, Wishlist, WishlistLink | Applied |
| `add_productivity_domain` | Task, TaskLabel, Project, Goal, GoalMilestone, Team, TeamMember | Applied |
| `add_collaboration_social_domain` | Feedback, Survey, SurveyQuestion, SurveyResponse, Testimonial | Applied |
| `add_ai_subscription_domain` | Plan, Subscription, Coupon, Invoice, AIQuota, AIUsage, AIFeedback, PromptRegistry | Applied |
| `add_notification_domain` | Notification, NotificationTemplate, NotificationDelivery, Announcement, AnnouncementRead | Applied |
| `add_hardening_layer` | AuditLog, FeatureFlag, PasswordResetToken, Role, Permission | Applied |
| `add_analytics_events` | AnalyticsEvent | Applied |

## CRITICAL ISSUES

| Issue | Severity | Details |
|-------|----------|---------|
| User table creation | **CRITICAL** | No migration file creates User table — referenced in FKs but CREATE TABLE not found |
| Adapter mismatch | **HIGH** | Schema uses `provider = "mysql"` but seed uses `PrismaMariaDb` adapter |
| Campaign model sparse | **HIGH** | 7 DB fields vs 20+ frontend `Campaign` type fields |
| Testimonial model sparse | **HIGH** | 7 DB fields vs 20+ frontend types (missing socialMedia, identityPreferences, isFeatured, successStory) |
| Missing tables | **HIGH** | 7+ frontend types have no DB table: WeddingEvent, LandingContent, CampaignAnalytics, RoadmapFeature, SharedContent, ModuleFlags, ProductConfig |
| AIFeedback mismatch | **MEDIUM** | DB `feedback` field vs frontend `revisedOutput` — structural mismatch |
| Seed data minimal | **MEDIUM** | Only 2 users seeded; no demo business data |
| VARCHAR(191) for prompts | **MEDIUM** | PromptRegistry.prompt is VARCHAR(191) — too short for full AI prompts |

## Recommendations
1. Create baseline User migration
2. Expand Campaign model to match frontend type
3. Expand Testimonial model to match frontend type
4. Create tables for remaining frontend types or migrate them to existing tables
5. Fix seed.ts adapter to use `PrismaClient` instead of `PrismaMariaDb`
