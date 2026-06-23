# Update 020 — Phase 8.5 Hardening & Enforcement Layer

## Completed
- Schema: FeatureFlag, AuditLog, Coupon.allowedPlans, 35+ indexes
- Migration applied (add_hardening_layer)
- Repositories: FeatureFlagRepository, AuditLogRepository
- Services: FeatureFlagService, AuditLogService, RateLimitService
- Guards: FeatureFlagGuard, RateLimitGuard
- Admin API: feature-flags CRUD, audit-logs GET with pagination/filters
- Atomic AI quota (M1)
- Subscription enforcement in Project/Goal/Trip/Wishlist/Team creates (M2)
- PromptRegistry integration verified (M3)
- Coupon scoping with allowedPlans (M4)
- Audit logging integrated into auth, subscription, AI, team, feedback, testimonial (M6)
- Rate limiting applied to login/register/forgot-password (M8)
- Test script: scripts/test-hardening.js
- Documentation: backend-hardening-v1.md, progress-log-backend-0008-5.md
