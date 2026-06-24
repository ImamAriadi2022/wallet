This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## NEXAI OS Development Center

NEXAI is an AI-powered Personal Operating System. This workspace is currently in full-stack transition.

### Project Progress Summary

| System | Phase | Completion % | Status |
|---|---|---|---|---|
| **Frontend** | Stable (Dexie PWA) | 100% | Stable Client |
| **Backend** | Phase 13.5 — Full Domain Integration | 100% | All 12 domains integrated via ApiClient |

---

### Backend Status Details

- **Backend Progress**: `100% — Foundation + User + Finance + Productivity + Travel + Wishlist + Collaboration + AI & Subscription + Admin Operating Center + Hardening Layer + Notification + Analytics & Business Intelligence + Production Hardening + Infrastructure Hardening + Frontend Integration`
- **Current Backend Phase**: `Phase 13 — Frontend Integration`
- **Authentication Status**: `Completed`
  - JWT rotation with token rotation security.
  - Active sessions auditing and remote session logout.
  - Hashed credentials storage (bcrypt for passwords/PIN, SHA-256 for tokens).
  - WebAuthn biometric structure prepared.
  - RBAC permission checking.
- **User Domain Status**: `Completed`
  - Profile, Settings, AI Consent, Notification, Privacy Preferences tersimpan di MySQL.
  - Repository, Service, Validator pattern diikuti.
  - API endpoints: GET/PUT /api/me, PUT /api/settings, PUT /api/privacy.
  - Auto-create pada registrasi user.
  - Refer to [User Domain Documentation](./docs-backend/backend-user-domain-v1.md).
- **Database Status**: `Active & Seeded`
  - MySQL 8.0.36 container successfully running and listening on port 3306.
  - Database schema synchronized and verified via Prisma v7.
  - Default roles, permissions, and test users seeded successfully.
  - 5 tabel baru: Profile, UserSettings, AIConsent, NotificationPreference, PrivacyPreference.
  - Phase 4: 4 tabel baru (Account, Transaction, Holding, Debt).
  - Phase 5: 5 tabel baru + 1 junction (Project, TaskLabel, Task, Goal, GoalMilestone, _TaskLabelRelation).
  - Phase 6: 7 tabel baru (Trip, TripChecklist, TripResearch, TripAgenda, TripReview, Wishlist, WishlistLink).
  - Phase 7: 8 tabel baru (Team, TeamMember, Feedback, Survey, SurveyQuestion, SurveyResponse, Testimonial, Campaign).
  - Phase 8: 8 tabel baru (Plan, Subscription, Coupon, Invoice, AIQuota, AIUsage, AIFeedback, PromptRegistry).
  - Phase 10: 6 tabel baru (Notification, NotificationTemplate, NotificationDelivery, Announcement, AnnouncementRead, UserReminder) + extended NotificationPreference.
  - Phase 11: 1 tabel baru (AnalyticsEvent) dengan 6 indexes.
- **Finance Domain Status**: `Completed`
  - Account, Transaction, Holding, Debt entities with full CRUD.
  - Atomic transfer with balance consistency via Prisma $transaction.
  - Transaction filtering, pagination, search by type/category/date range.
  - Financial Summary & Dashboard Stats endpoints.
  - Refer to [Finance Domain Documentation](./docs-backend/backend-finance-domain-v1.md).
- **Productivity Domain Status**: `Completed`
  - Task, TaskLabel (M:N), Project, Goal, GoalMilestone with full CRUD.
  - Task filtering by status/priority/project/label/date range + search.
  - Goal milestones with auto-order and auto-completedAt.
  - Productivity Summary (completion rate, overdue, counts).
  - Refer to [Productivity Domain Documentation](./docs-backend/backend-productivity-domain-v1.md).
- **Travel & Wishlist Domain Status**: `Completed`
  - Trip, TripChecklist, TripResearch, TripAgenda, TripReview with full CRUD.
  - Wishlist, WishlistLink with marketplace platform support.
  - Travel & Wishlist atomic saving via Prisma $transaction (decrement Account, increment savedAmount, auto Transaction).
  - Budget Analysis (usage %, savings progress, over-budget detection).
  - Travel Summary & Wishlist Summary endpoints.
  - Refer to [Travel & Wishlist Domain Documentation](./docs-backend/backend-travel-wishlist-domain-v1.md).
- **Collaboration & Social Domain Status**: `Completed`
  - Teams with invite code join/leave and role-based membership management.
  - Feedback with admin moderation (status, admin response).
  - Surveys with questions and per-user response tracking (duplicate prevention).
  - Testimonials with public listing and admin approval workflow.
  - Campaigns with active/inactive scheduling.
  - Admin social analytics dashboard (aggregate stats across all collaboration entities).
  - Refer to [Collaboration & Social Domain Documentation](./docs-backend/backend-collaboration-social-domain-v1.md).
- **AI & Subscription Domain Status**: `Completed`
  - Subscription plans with quota limits (maxTeams, maxProjects, maxGoals, maxTrips, maxWishlist, dailyAIQuota).
  - User subscriptions with upgrade/downgrade and coupon validation (PERCENTAGE/FIXED).
  - Invoice auto-generation with unique invoice number format.
  - Mock AI execution with daily quota management and usage tracking.
  - AI feedback collection for improvement loop.
  - Admin-managed prompt registry with versioning.
  - Feature access control based on plan limits.
  - Admin AI + subscription analytics dashboard.
  - Refer to [AI & Subscription Domain Documentation](./docs-backend/backend-ai-subscription-domain-v1.md).
- **Admin Domain Status**: `Completed`
  - Admin Dashboard with system-wide aggregates.
  - User Management with pagination, search, and moderation (suspend/activate/reset quota/reset subscription).
  - Plan, Subscription, Coupon, Feature Flag, AI, Prompt Registry full CRUD.
  - Feedback, Testimonial, Survey, Campaign admin management.
  - Audit Center with pagination, filters, date range, and detail view.
  - System Health monitoring and Extended Analytics (user growth, subscription growth, revenue, feedback, AI usage trends).
  - Admin Permission System (ADMIN + SUPER_ADMIN roles).
  - Trust Center compliance — admin cannot read user private data.
  - Refer to [Admin Domain Documentation](./docs-backend/backend-admin-domain-v1.md).
- **Notification Domain Status**: `Completed`
  - 6 new models: Notification, NotificationTemplate, NotificationDelivery, Announcement, AnnouncementRead, UserReminder.
  - NotificationPreference expanded with 10 category-level enable* fields.
  - NotificationService with pagination, filters, read tracking, unread counter.
  - AnnouncementService with broadcast-to-users, read analytics.
  - ReminderService with create/update/dismiss/complete.
  - ReminderSchedulerService with 60s interval auto-trigger.
  - CampaignReminderService for feedback/testimonial/survey reminders.
  - NotificationGeneratorService with 19 event triggers across 7 domains.
  - CommunicationAnalyticsService with expanded metrics.
  - DashboardAlertService with 6 alert types (trip, goal, subscription, AI quota, reminders, unread).
  - NotificationRetentionService (180-day foundation).
  - 14 user API routes + 8 admin API routes.
  - Refer to [Notification Domain Documentation](./docs-backend/backend-notification-domain-v1.md) and [Notification Activation Documentation](./docs-backend/backend-notification-activation-v1.md).
- **Analytics & Business Intelligence Domain Status**: `Completed`
  - AnalyticsEvent model with 6 indexes for query performance.
  - AnalyticsTrackingService: track(), trackUserEvent(), trackSystemEvent(), trackFeatureUsage(), trackConversion().
  - 50+ domain events integrated across 16 domain services.
  - FeatureUsageService (most/least used, adoption rate, growth).
  - UserEngagementService (DAU, WAU, MAU, returning/new/inactive, engagement score/trend).
  - ProductivityAnalyticsService (task/goal/project completion rates, productivity score, trends).
  - FinanceAnalyticsService (income/expense aggregates, saving growth, budget achievement).
  - TravelAnalyticsService (trips planned/completed, checklist completion, travel engagement).
  - AIAnalyticsService (request/quota usage, satisfaction score, consumption trend).
  - SubscriptionAnalyticsService (free/pro/lifetime users, upgrade rate, MRR, ARR, revenue trend).
  - NotificationAnalyticsService (open/read rate, reminder conversion, announcement engagement).
  - FunnelAnalyticsService (6-step funnel: Register → Login → Feature → AI → Goal → Subscription).
  - RetentionAnalyticsService (Day 1/7/30 retention, feature retention).
  - ExecutiveAnalyticsService (8 scores: Platform Health, Growth, Engagement, Revenue, Retention, AI, Productivity, Travel).
  - KPIService (growth percentages for users, revenue, engagement, subscription, AI).
  - BusinessIntelligenceService (daily, weekly, monthly report generation with recommendations).
  - 11 admin analytics API endpoints under /api/admin/analytics/*.
  - Refer to [Analytics Domain Documentation](./docs-backend/backend-analytics-domain-v1.md) and [Analytics Audit Report](./docs-backend/trust-analytics-audit-v1.md).
- **Production Hardening**: Phase 11.5 — Environment validation, rate limiting strategy, security headers, audit log hardening, request correlation, error monitoring, health check endpoints, analytics retention, notification hardening, scheduler lock strategy, production readiness scoring, backup/recovery documentation, Docker/nginx audit, performance audit, authorization audit.
  - Refer to [Hardening Layer Documentation](./docs-backend/backend-hardening-v1.md) and [Production Hardening Progress Log](./docs-backend/progress-log-backend-0011-5.md).
- **Infrastructure Hardening**: Phase 11.6 — SSL/TLS strategy, reverse proxy awareness, CSRF decision documentation, JWT strategy, security headers strategy, rate limiting strategy, notification reliability audit, error monitoring hardening, disaster recovery walkthrough, production checklist, infrastructure hardening documentation, operations runbook.
  - Refer to [Infrastructure Hardening Documentation](./docs-backend/backend-infrastructure-hardening-v1.md) and [Infrastructure Hardening Progress Log](./docs-backend/progress-log-backend-0011-6.md).
- **Release Candidate Status**: `Approved (Score: 85/100)` — 12 domains complete, 9 security modules, 6 test scripts, VPS deployment verified via dry run
- **Frontend Integration Status**: `Phase 13.5 Complete` — All 12 domains integrated with backend API via ApiClient; AppContext updated with full CRUD for all domains
- **Production Readiness Audit**: `Phase 13.6 Complete` — 18-module audit, 153 endpoints verified, 12 deployment blockers identified, Production Score: 58/100, **Verdict: NO-GO FOR DEPLOYMENT**
- **Blocker Resolution**: `Phase 13.6.1 Complete` — All 6 CRITICAL blockers resolved (Docker, path mismatches, missing routes, JWT secret, API keys, admin integration). Re-score: ~72/100
- **Technical Debt Elimination**: `Phase 13.7 Complete` — All 11 milestones achieved: monolithic AppContext (2956→60 lines) decomposed into 11 domain contexts; 13 `src/data/` files deleted; all mock data/JSON fallbacks removed; localStorage persistence eliminated from domain contexts; 100+ API routes with unused params cleaned; dead code eliminated across 40+ files. **Verdict: GO FOR VPS DEPLOYMENT** — [Progress Log](./docs-backend/progress-log-backend-0013-7.md)
- **Next Planned Phase**: `Phase 14 — VPS Deployment & Go Live`

---

### Architecture Summary

Next.js Route Handlers map calls through clean, decoupled logical layers:
```
Next.js Route Handlers → Guards (Auth/Admin/RBAC) → Validators (Zod) → Controllers → Services → Repositories → Prisma → MySQL
```

- **[Developer Onboarding Guide](file:///c:/programming/wallet/docs-backend/backend-nextai-vol-1.md)**: Onboarding instructions for full-stack backend development.
- **[Authentication Specifications](file:///c:/programming/wallet/docs-backend/backend-auth-v1.md)**: Specifications mapping out the JWT flows and entity structures.
- **[System Concept ERD](file:///c:/programming/wallet/docs-backend/backend-erd-v1.md)**: Relational design mapping across all data domains.
- **[API Endpoint Blueprint](file:///c:/programming/wallet/docs-backend/backend-api-planning-v1.md)**: Planned REST API endpoints.
- **[User Domain Documentation](file:///c:/programming/wallet/docs-backend/backend-user-domain-v1.md)**: User Core Data domain architecture and API specs.
- **[Phase 2 Progress Log](file:///c:/programming/wallet/docs-backend/progress-log-backend-0002.md)**: Verification results and file audits.
- **[Finance Domain Documentation](file:///c:/programming/wallet/docs-backend/backend-finance-domain-v1.md)**: Finance domain architecture and API specs.
- **[Phase 3 Progress Log](file:///c:/programming/wallet/docs-backend/progress-log-backend-0003.md)**: Phase 3 completion report.
- **[Productivity Domain Documentation](file:///c:/programming/wallet/docs-backend/backend-productivity-domain-v1.md)**: Productivity domain architecture and API specs.
- **[Travel & Wishlist Domain Documentation](file:///c:/programming/wallet/docs-backend/backend-travel-wishlist-domain-v1.md)**: Travel and wishlist architecture and API specs.
- **[Collaboration & Social Domain Documentation](file:///c:/programming/wallet/docs-backend/backend-collaboration-social-domain-v1.md)**: Collaboration and social architecture and API specs.
- **[Phase 5 Progress Log](file:///c:/programming/wallet/docs-backend/progress-log-backend-0005.md)**: Phase 5 completion report.
- **[Phase 6 Progress Log](file:///c:/programming/wallet/docs-backend/progress-log-backend-0006.md)**: Phase 6 completion report.
- **[Phase 7 Progress Log](file:///c:/programming/wallet/docs-backend/progress-log-backend-0007.md)**: Phase 7 completion report.
- **[Phase 8 Progress Log](file:///c:/programming/wallet/docs-backend/progress-log-backend-0008.md)**: Phase 8 completion report.
- **[Phase 8.5 Progress Log](file:///c:/programming/wallet/docs-backend/progress-log-backend-0008-5.md)**: Phase 8.5 hardening completion report.
- **[Phase 9 Progress Log](file:///c:/programming/wallet/docs-backend/progress-log-backend-0009.md)**: Phase 9 admin domain completion report.
- **[AI & Subscription Domain Documentation](file:///c:/programming/wallet/docs-backend/backend-ai-subscription-domain-v1.md)**: AI and subscription architecture and API specs.
- **[Hardening Layer Documentation](file:///c:/programming/wallet/docs-backend/backend-hardening-v1.md)**: Hardening modules, audit actions, rate limit presets.
- **[Admin Domain Documentation](file:///c:/programming/wallet/docs-backend/backend-admin-domain-v1.md)**: Admin architecture, permission model, trust center rules.
- **[Trust Center Audit Report](file:///c:/programming/wallet/docs-backend/trust-center-audit-v1.md)**: Trust center compliance verification.
- **[Authentication Audit Report](file:///c:/programming/wallet/docs-backend/backend-audit-auth-v1.md)**: Test suite execution outputs, security policies, and schema check audits.
- **[Phase 10 Progress Log](file:///c:/programming/wallet/docs-backend/progress-log-backend-0010.md)**: Phase 10 notification domain completion report.
- **[Phase 10.5 Progress Log](file:///c:/programming/wallet/docs-backend/progress-log-backend-0010-5.md)**: Phase 10.5 notification activation completion report.
- **[Phase 11 Progress Log](file:///c:/programming/wallet/docs-backend/progress-log-backend-0011.md)**: Phase 11 analytics & BI completion report.
- **[Notification Domain Documentation](file:///c:/programming/wallet/docs-backend/backend-notification-domain-v1.md)**: Notification and communication architecture and API specs.
- **[Analytics Domain Documentation](file:///c:/programming/wallet/docs-backend/backend-analytics-domain-v1.md)**: Analytics and business intelligence architecture and API specs.
- **[Analytics Trust Audit Report](file:///c:/programming/wallet/docs-backend/trust-analytics-audit-v1.md)**: Analytics trust center compliance verification.

---

### Known Issues & Troubleshooting

No critical known issues. The local containerd daemon lock has been successfully resolved, and all container services are fully operational.

---

## Getting Started

First, run the development server:

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Production deployment

Production uses MySQL and Next.js in Docker, with Nginx installed natively on the VPS. Copy `.env.production.example` to `.env.production`, replace every placeholder with real values, then run:

```powershell
docker compose --env-file .env.production -f docker-compose.production.yml up -d
```

The migration service runs before Next.js; native Nginx proxies to `127.0.0.1:3000`. See `docs-backend/vps-deployment-validation-v1.md` and `docs-backend/progress-log-backend-0014.md`. Public release remains blocked until Ubuntu VPS, DNS, TLS, authentication, and CRUD checks are recorded.
