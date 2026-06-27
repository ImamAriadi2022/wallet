# Backend Hardening — v1

## Modules

| # | Module | Status |
|---|--------|--------|
| M1 | AI Quota Hardening — atomic quota consumption via Prisma `$transaction` | Done |
| M2 | Subscription Enforcement — FeatureAccessService limit checks in Project/Goal/Trip/Wishlist/Team/AI services | Done |
| M3 | Prompt Registry Integration — AIExecutionService loads prompt from PromptRegistry; throws on missing | Done |
| M4 | Coupon Scoping — CouponService.validateCode + create/update support `allowedPlans` (comma-separated plan slugs) | Done |
| M5 | Feature Flags — FeatureFlag model, service, guard, admin CRUD (GET/POST list, GET/PUT/DELETE by id) | Done |
| M6 | Audit Logging — AuditLog model, service, integrated into auth (register/login/logout/password-reset), subscription (upgrade), AI (execute), team (create/join/leave), feedback, testimonial, admin | Done |
| M7 | Admin Audit Panel — GET /api/admin/audit-logs with pagination, filters (userId/action/resource/date/search) | Done |
| M8 | Rate Limiting — in-memory RateLimitService applied to login/register/forgot-password | Done |
| M9 | Database Optimization — 35+ indexes on foreign keys and queried columns | Done |
| M10 | Security Audit — ownership validation preserved, adminGuard on all admin routes, authGuard on protected routes | Done |
| M11 | Testing — test-hardening.js script covering all modules | Done |

## New Files

| File | Purpose |
|------|---------|
| `src/server/services/feature-flag.service.ts` | Feature flag CRUD + isEnabled check |
| `src/server/repositories/feature-flag.repository.ts` | findByKey, findEnabled |
| `src/server/services/audit-log.service.ts` | GetAll with filters + log |
| `src/server/repositories/audit-log.repository.ts` | findWithFilters pagination |
| `src/server/services/rate-limit.service.ts` | In-memory rate limiter |
| `src/server/guards/feature-flag.guard.ts` | Throws ForbiddenError if feature disabled |
| `src/server/guards/rate-limit.guard.ts` | Rate limit presets for auth/AI/feedback |
| `src/app/api/admin/feature-flags/route.ts` | GET list, POST create |
| `src/app/api/admin/feature-flags/[id]/route.ts` | GET, PUT toggle, DELETE |
| `src/app/api/admin/audit-logs/route.ts` | GET with pagination/filters |
| `scripts/test-hardening.js` | Integration test harness |

## Modified Files

| File | Change |
|------|--------|
| `prisma/schema.prisma` | FeatureFlag model, AuditLog model, Coupon.allowedPlans, 35+ indexes |
| `prisma/migrations/add_hardening_layer/migration.sql` | Applied migration |
| `src/server/services/ai-quota.service.ts` | Atomic consumeQuota via `$transaction` |
| `src/server/services/feature-access.service.ts` | Added enforceProjectLimit, enforceGoalLimit, enforceTripLimit, enforceWishlistLimit, enforceTeamLimit |
| `src/server/services/coupon.service.ts` | allowedPlans support in create/update/validateCode |
| `src/server/services/subscription.service.ts` | Audit logging on upgrade |
| `src/server/services/auth.service.ts` | Audit logging on register/login/logout/forgot-password/reset-password |
| `src/server/services/ai-execution.service.ts` | Audit logging on execute |
| `src/server/services/team.service.ts` | FeatureAccess enforcement, audit logging on create/join/leave |
| `src/server/services/project.service.ts` | FeatureAccess enforcement on create |
| `src/server/services/goal.service.ts` | FeatureAccess enforcement on create |
| `src/server/services/trip.service.ts` | FeatureAccess enforcement on create |
| `src/server/services/wishlist.service.ts` | FeatureAccess enforcement on create |
| `src/server/services/feedback.service.ts` | Audit logging on create |
| `src/server/services/testimonial.service.ts` | Audit logging on create |
| `src/app/api/auth/login/route.ts` | Rate limit guard |
| `src/app/api/auth/register/route.ts` | Rate limit guard |
| `src/app/api/auth/forgot-password/route.ts` | Rate limit guard |

## Audit Log Actions

| Action | Resource | Trigger |
|--------|----------|---------|
| USER_REGISTERED | User | Register |
| USER_LOGIN | Session | Login |
| USER_LOGOUT | Session | Logout |
| PASSWORD_RESET_REQUESTED | User | Forgot password |
| PASSWORD_RESET_COMPLETED | User | Reset password |
| SUBSCRIPTION_UPGRADED | Subscription | Upgrade |
| AI_EXECUTED | AIUsage | AI execute |
| TEAM_CREATED | Team | Create team |
| TEAM_JOINED | Team | Join team |
| TEAM_LEFT | Team | Leave team |
| FEEDBACK_CREATED | Feedback | Create feedback |
| TESTIMONIAL_CREATED | Testimonial | Create testimonial |
| FEATURE_FLAG_CREATED | FeatureFlag | Admin create flag |
| FEATURE_FLAG_UPDATED | FeatureFlag | Admin update flag |
| FEATURE_FLAG_TOGGLED | FeatureFlag | Admin toggle flag |
| FEATURE_FLAG_DELETED | FeatureFlag | Admin delete flag |

## Rate Limit Presets

| Key | Max | Window | Applied To |
|-----|-----|--------|------------|
| LOGIN | 5 | 60s | POST /api/auth/login |
| REGISTER | 3 | 60s | POST /api/auth/register |
| FORGOT_PASSWORD | 3 | 60s | POST /api/auth/forgot-password |
| AI_EXECUTE | 30 | 60s | POST /api/ai/execute (not yet applied) |
| FEEDBACK | 10 | 60s | POST /api/feedback (not yet applied) |
| TESTIMONIAL | 5 | 60s | POST /api/testimonials (not yet applied) |
| SURVEY_RESPOND | 10 | 60s | POST /api/surveys/:id/respond (not yet applied) |

## Test

```bash
node scripts/test-hardening.js
```
