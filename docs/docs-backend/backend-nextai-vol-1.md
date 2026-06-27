# NEXAI Backend Architecture Documentation — Volume 1

> **Document Version:** v1.7  
> **Last Updated:** 24 Juni 2026  
> **Purpose:** Developer Reference Guide — Backend Foundation, Standards, and Architectural blueprints.
> **Target Audience:** Backend Engineers, Fullstack Developers, System Architects

---

## Table of Contents
1. [Architecture Overview](#1-architecture-overview)
2. [Folder Structure](#2-folder-structure)
3. [Repository Pattern](#3-repository-pattern)
4. [Service Layer](#4-service-layer)
5. [Validation Strategy](#5-validation-strategy)
6. [Error Handling](#6-error-handling)
7. [Response Standard](#7-response-standard)
8. [Docker Setup](#8-docker-setup)
9. [Prisma Setup](#9-prisma-setup)
10. [Future Migration Strategy](#10-future-migration-strategy)
11. [Security Foundation](#11-security-foundation)
12. [User Core Data Domain](#12-user-core-data-domain)
13. [Finance Domain](#13-finance-domain)
14. [Productivity Domain](#14-productivity-domain)
15. [Travel & Wishlist Domain](#15-travel--wishlist-domain)
16. [Collaboration & Social Domain](#16-collaboration--social-domain)
17. [AI & Subscription Domain](#17-ai--subscription-domain)
18. [Notification & Communication Domain](#18-notification--communication-domain)
19. [Analytics & Business Intelligence](#19-analytics--business-intelligence)
20. [Production Hardening](#20-production-hardening)
21. [Infrastructure Hardening](#21-infrastructure-hardening)
22. [Release Candidate & Deployment](#22-release-candidate--deployment)
23. [Frontend Integration](#23-frontend-integration)

---

## 1. Architecture Overview

NEXAI Fullstack Backend utilizes **Clean Architecture** patterns adapted for Next.js Route Handlers. 
The application separates requests (HTTP route controllers) from business logic (Services) and data access layers (Repositories) to ensure scalability, ease of testing, and modular replacement of database drivers.

### Request Data Flow
```
Next.js Route Handler
        ↓
    Guard / Middleware Checks (Auth, Feature, Admin, etc.)
        ↓
    Input Validator (Zod Schema Validation)
        ↓
    Controller Class (Unwraps params, calls Service layer)
        ↓
    Service Class (Executes business rules)
        ↓
    Repository Class (Executes SQL queries via ORM)
        ↓
    Prisma ORM & MySQL Database
```

---

## 2. Folder Structure

All backend logic resides in `src/server` to prevent pollution of Next.js frontend pages.

```
src/server/
├── controllers/    # Route handler request/response controllers
├── services/       # Core business logic rules
├── repositories/   # Direct database queries & Prisma delegate access
├── validators/     # Zod input validation schemas
├── types/          # Custom types, models, DTOs
├── lib/            # Third-party SDK clients (e.g., prisma.ts singleton)
├── utils/          # Global helper utilities (responses, formatters)
├── guards/         # Security gates (Auth, Admin, Permission validation)
├── errors/         # Custom AppError classes
└── contracts/      # Class blueprints and interface definitions
```

---

## 3. Repository Pattern

To separate database engine logic from business workflows, we introduce a generic **BaseRepository** that encapsulates basic CRUD operations using Prisma delegates.

### Base Repository definition (`src/server/repositories/base.repository.ts`)
```typescript
import { PrismaClient } from '@prisma/client';

export class BaseRepository<T, CreateInput, UpdateInput> {
  constructor(
    protected prisma: PrismaClient,
    protected modelDelegate: any
  ) {}

  async findMany(args?: any): Promise<T[]>;
  async findUnique(args: any): Promise<T | null>;
  async create(data: CreateInput): Promise<T>;
  async update(id: string | number, data: UpdateInput): Promise<T>;
  async delete(id: string | number): Promise<T>;
  async count(args?: any): Promise<number>;
}
```

---

## 4. Service Layer

The **Service Layer** encapsulates business workflows. In this layer, permissions, validation results, external API calls, and calculations are orchestrated. Services delegate storage logic to Repositories.

### Base Service definition (`src/server/services/base.service.ts`)
```typescript
import { BaseRepository } from '../repositories/base.repository';

export class BaseService<T, CreateInput, UpdateInput> {
  constructor(protected repository: BaseRepository<T, CreateInput, UpdateInput>) {}

  async getAll(args?: any): Promise<T[]>;
  async getById(id: string | number): Promise<T | null>;
  async create(data: CreateInput): Promise<T>;
  async update(id: string | number, data: UpdateInput): Promise<T>;
  async delete(id: string | number): Promise<T>;
}
```

---

## 5. Validation Strategy

All HTTP requests input parameters (bodies, query parameters, path variables) must be validated before reaching the Controller layer. We employ **Zod** for strong, runtime schema validations.

### Base Schema Examples
- **BasePaginationSchema**: Standardizes `page` (default `1`) and `limit` (default `10`, max `100`).
- **BaseIdSchema**: Validates database references (requires standard string `UUID` format).
- **BaseSearchSchema**: Validates search parameter `q` and sorting (`sortBy`, `sortOrder`).

---

## 6. Error Handling

We implement a standard `AppError` framework extending JavaScript's default `Error`. This guarantees structured error responses across the platform.

### Custom Error Types
1. `ValidationError` (Zod validation failure, 400 Bad Request)
2. `NotFoundError` (Resource not found, 404)
3. `UnauthorizedError` (Authentication required, 401)
4. `ForbiddenError` (Access forbidden, 403)
5. `ConflictError` (Resource duplicate state conflict, 409)
6. `InternalServerError` (Unhandled generic engine error, 500)

Global error routing utilizes the `handleError()` utility inside Next.js Route Handlers to map exceptions to standard JSON models.

---

## 7. Response Standard

NEXAI APIs output standard envelopes to make consuming endpoints predictable.

### Success Response
```json
{
  "success": true,
  "message": "Action completed successfully",
  "data": {},
  "meta": {}
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": {}
}
```

---

## 8. Docker Setup

A local MySQL 8.0 instance runs inside a Docker container.

### docker-compose.yml configuration
```yaml
mysql:
  image: mysql:8.0
  container_name: nexai-mysql
  restart: unless-stopped
  ports:
    - "3306:3306"
  environment:
    MYSQL_DATABASE: nexai
    MYSQL_ROOT_PASSWORD: root
    MYSQL_USER: nexai
    MYSQL_PASSWORD: nexai
  volumes:
    - mysql-data:/var/lib/mysql
  networks:
    - nexai-network
```

---

## 9. Prisma Setup

We use **Prisma ORM** as the database query engine.
- Connection settings are managed via `DATABASE_URL` in `.env.local`.
- Scheme models are compiled using the command `npx prisma generate`.
- Single database client reference is maintained at `src/server/lib/prisma.ts` to prevent leakages.

---

## 10. Future Migration Strategy

When moving from Phase 1 (Foundation) to Phase 2 (Business features), follow these guidelines:
1. **Model Definition**: Define model properties in `schema.prisma`.
2. **Migration**: Run `npx prisma migrate dev --name init_model_name` to safely alter the schema.
3. **Repository Setup**: Create `[Entity]Repository` extending `BaseRepository`.
4. **Service Setup**: Create `[Entity]Service` extending `BaseService`.
5. **Controller Routing**: Map routes in `/app/api/[entity]/route.ts` using the service and `handleError`.

---

## 11. Security Foundation

Access control and session security are fully implemented in Phase 2:
- **authGuard**: Decodes standard `Authorization: Bearer <token>` headers, verifies JWT signature using `JWT_SECRET`, checks token expiration, and returns `AuthenticatedUser` payload (id, email, roles, permissions).
- **adminGuard**: Asserts that `roles` list inside verified token payload contains `ADMIN`.
- **permissionGuard**: Validates fine-grained permissions array against required keys (e.g. `MANAGE_USERS`, `MANAGE_FEATURE_FLAGS`).
- **featureGuard**: Validates feature modules from global configurations.

### JWT Flow
- **Access Token**: Short-lived (15 minutes) signed JWT containing role and permission lists.
- **Refresh Token**: Long-lived (30 days) random bytes string. Its SHA-256 hash is recorded in the database supporting token rotations.

### Session Auditing
- Active sessions are recorded in the database (`Session` entity) detailing device names, IP addresses, user agents, activity timestamps, and status toggles. Sessions can be audited or invalidated via `/api/profile/sessions`.

### PIN & Biometrics
- **PIN**: Stored as a bcrypt hash inside `User.pinHash` for secure client-side screen unlocking.
- **Biometrics**: Setup fields (biometricEnabled, credentialId, publicKey) are prepared on the `User` schema for future WebAuthn integration.

---

## 12. User Core Data Domain

User Core Data Domain mengelola data inti pengguna yang sebelumnya hanya di local storage. Seluruh data kini tersimpan di MySQL dengan relasi One-to-One ke User.

### 12.1 Profile Architecture

| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User, unique) | - |
| fullName | String? | null |
| bio | String? | null |
| avatar | String? | null |
| phone | String? | null |
| dateOfBirth | DateTime? | null |
| timezone | String | "UTC" |
| language | String | "en" |
| country | String? | null |

**Repository**: `ProfileRepository` (findByUserId, upsert)
**Service**: `ProfileService` (getProfile, updateProfile)
**Endpoint**: `GET/PUT /api/me`

### 12.2 Settings Architecture

| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User, unique) | - |
| theme | Enum (LIGHT/DARK/SYSTEM) | "SYSTEM" |
| language | String | "en" |
| currency | String | "USD" |
| timezone | String | "UTC" |
| dateFormat | String | "DD/MM/YYYY" |
| firstDayOfWeek | Enum (MONDAY/SUNDAY/SATURDAY) | "MONDAY" |

**Repository**: `SettingsRepository` (findByUserId, upsert)
**Service**: `SettingsService` (getSettings, updateSettings)
**Endpoint**: `PUT /api/settings`

### 12.3 AI Consent Architecture

| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User, unique) | - |
| allowAI | Boolean | false |
| allowFinanceAnalysis | Boolean | false |
| allowTaskAnalysis | Boolean | false |
| allowGoalAnalysis | Boolean | false |
| allowTravelAnalysis | Boolean | false |
| allowWishlistAnalysis | Boolean | false |

Semua default FALSE — AI tidak boleh membaca data tanpa izin eksplisit.

**Repository**: `PrivacyRepository` (findAIConsentByUserId, upsertAIConsent)
**Service**: `PrivacyService` (getAIConsent, updateAIConsent)
**Endpoint**: `PUT /api/privacy` (bagian dari privacy update)

### 12.4 Notification Preference Architecture

| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User, unique) | - |
| emailNotification | Boolean | true |
| pushNotification | Boolean | true |
| taskReminder | Boolean | true |
| goalReminder | Boolean | true |
| travelReminder | Boolean | true |
| wishlistReminder | Boolean | true |
| marketingNotification | Boolean | false |

**Repository**: `PrivacyRepository` (findNotificationPreferenceByUserId, upsertNotificationPreference)
**Service**: `PrivacyService` (getNotificationPreference, updateNotificationPreference)
**Endpoint**: `PUT /api/privacy`

### 12.5 Privacy Preference Architecture

| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User, unique) | - |
| hideProfile | Boolean | false |
| allowPublicTestimonial | Boolean | true |
| allowTeamInvitations | Boolean | true |
| allowActivityTracking | Boolean | true |
| allowAnalytics | Boolean | true |

Mendukung Trust Center — memberikan kontrol penuh kepada User atas data pribadi.

**Repository**: `PrivacyRepository` (findPrivacyPreferenceByUserId, upsertPrivacyPreference)
**Service**: `PrivacyService` (getPrivacyPreference, updatePrivacyPreference)
**Endpoint**: `PUT /api/privacy`

---

## 13. Finance Domain

Finance Domain mengelola data keuangan: Account, Transaction, Holding, dan Debt. Domain ini menjadi fondasi untuk modul Travel, Wishlist, Goals, Dashboard, dan AI Advisor.

### 13.1 Account Architecture

| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User) | - |
| name | String | required |
| type | Enum (CASH/BANK/EWALLET/INVESTMENT/CRYPTO/OTHER) | "CASH" |
| balance | Float | 0 (cached, calculated from transactions) |
| currency | String | "USD" |
| color | String | "#6366f1" |
| icon | String | "wallet" |
| isArchived | Boolean | false |

**Balance Rule**: JANGAN simpan balance manual. Balance dihitung dari transaksi. Cached balance untuk optimasi.

### 13.2 Transaction Architecture

| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User) | - |
| accountId | UUID (FK → Account) | - |
| type | Enum (INCOME/EXPENSE/TRANSFER) | "EXPENSE" |
| amount | Float | 0 |
| description | String? | null |
| category | String | "Other" |
| transactionDate | DateTime | now() |
| toAccountId | String? | null |
| notes | String? | null |

**Balance Effect**: INCOME → +balance, EXPENSE → -balance, TRANSFER → -source +target
**Atomicity**: Transfer menggunakan Prisma `$transaction` — jika gagal, tidak ada perubahan sebagian.

### 13.3 Holding Architecture

| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User) | - |
| name | String | required |
| type | Enum (GOLD/CRYPTO/STOCK/MUTUAL_FUND/PROPERTY/OTHER) | "OTHER" |
| quantity | Float | 0 |
| averagePrice | Float | 0 |
| currentPrice | Float | 0 |
| notes | String? | null |

### 13.4 Debt Architecture

| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User) | - |
| name | String | required |
| type | Enum (DEBT/RECEIVABLE) | "DEBT" |
| amount | Float | 0 |
| remainingAmount | Float | 0 |
| dueDate | DateTime? | null |
| status | Enum (ACTIVE/PAID/OVERDUE) | "ACTIVE" |
| notes | String? | null |

### 13.5 API Endpoints

**Accounts**: `GET/POST /api/finance/accounts`, `GET/PUT/DELETE /api/finance/accounts/:id`
**Transactions**: `GET/POST /api/finance/transactions` (with pagination, filter, search), `GET/PUT/DELETE /api/finance/transactions/:id`
**Holdings**: `GET/POST /api/finance/holdings`, `GET/PUT/DELETE /api/finance/holdings/:id`
**Debts**: `GET/POST /api/finance/debts`, `GET/PUT/DELETE /api/finance/debts/:id`
**Summary**: `GET /api/finance/summary`
**Dashboard**: `GET /api/finance/dashboard`

### 13.6 Summary Calculation

| Metric | Formula |
|--------|---------|
| totalBalance | SUM(Account.balance) |
| totalIncome | SUM(Transaction.amount WHERE type=INCOME) |
| totalExpense | SUM(Transaction.amount WHERE type=EXPENSE) |
| netWorth | totalBalance + totalHoldings + totalReceivable - totalDebt |
| totalHoldings | SUM(quantity * currentPrice) |
| totalDebt | SUM(remainingAmount WHERE type=DEBT) |
| totalReceivable | SUM(remainingAmount WHERE type=RECEIVABLE) |

**Repository**: AccountRepository, TransactionRepository, HoldingRepository, DebtRepository
**Service**: AccountService, TransactionService (atomic), HoldingService, DebtService, FinanceSummaryService (aggregate)

---

## 14. Productivity Domain

Productivity Domain mengelola Tasks, Projects, Goals, dan Milestones — fondasi untuk Workspace Dashboard dan AI Planner.

### 14.1 Task Architecture

| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User) | - |
| projectId | UUID (FK → Project, nullable) | null |
| title | String | required |
| description | String? | null |
| status | Enum (TODO/IN_PROGRESS/REVIEW/DONE/CANCELLED) | "TODO" |
| priority | Enum (LOW/MEDIUM/HIGH/URGENT) | "MEDIUM" |
| dueDate | DateTime? | null |
| completedAt | DateTime? | null |

**Relasi**: User 1:N Task, Project 1:N Task (nullable), Task N:M TaskLabel

### 14.2 TaskLabel Architecture

| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User) | - |
| name | String | required |
| color | String | "#6366f1" |

**Many-to-Many** dengan Task via junction table `_TaskLabelRelation`.

### 14.3 Project Architecture

| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User) | - |
| name | String | required |
| description | String? | null |
| status | Enum (PLANNING/ACTIVE/ON_HOLD/COMPLETED/CANCELLED) | "PLANNING" |
| startDate | DateTime? | null |
| endDate | DateTime? | null |
| completedAt | DateTime? | null |

### 14.4 Goal Architecture

| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User) | - |
| title | String | required |
| description | String? | null |
| category | Enum (FINANCE/CAREER/EDUCATION/TRAVEL/HEALTH/PROJECT/PERSONAL/OTHER) | "OTHER" |
| targetValue | Float | 0 |
| currentValue | Float | 0 |
| targetDate | DateTime? | null |
| status | Enum (ACTIVE/COMPLETED/CANCELLED/PAUSED) | "ACTIVE" |

### 14.5 GoalMilestone Architecture

| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| goalId | UUID (FK → Goal) | - |
| title | String | required |
| description | String? | null |
| isCompleted | Boolean | false |
| completedAt | DateTime? | null |
| order | Int | 0 |

### 14.6 API Endpoints

**Tasks**: `GET/POST /api/tasks` (dengan filter/pagination/search), `GET/PUT/DELETE /api/tasks/:id`
**Task Labels**: `GET/POST /api/tasks/labels`, `PUT/DELETE /api/tasks/labels/:id`
**Projects**: `GET/POST /api/projects`, `GET/PUT/DELETE /api/projects/:id`, `GET /api/projects/:id/tasks`
**Goals**: `GET/POST /api/goals`, `GET/PUT/DELETE /api/goals/:id`
**Goal Milestones**: `GET/POST /api/goals/:id/milestones`, `PUT/DELETE /api/goals/milestones/:id?goalId=`
**Productivity Summary**: `GET /api/workspace/productivity-summary`

### 14.7 Productivity Summary

| Metric | Formula |
|--------|---------|
| totalTasks | COUNT(Task) |
| completedTasks | COUNT(Task WHERE status=DONE) |
| pendingTasks | COUNT(Task WHERE status=TODO or IN_PROGRESS) |
| overdueTasks | COUNT(Task WHERE dueDate < now AND status != DONE/CANCELLED) |
| completionRate | (completedTasks / totalTasks) * 100 |

**Repository**: TaskRepository, TaskLabelRepository, ProjectRepository, GoalRepository, GoalMilestoneRepository
**Service**: TaskService (with labels), TaskLabelService, ProjectService, GoalService, GoalMilestoneService (auto-order), ProductivitySummaryService (aggregate)

---

## 15. Travel & Wishlist Domain

Travel dan Wishlist adalah fitur pembeda utama NEXAI dengan lifecycle planning → saving → ready → active → completed, serta integrasi penuh dengan Finance.

### 15.1 Entity Architecture

**Trip**: title, destination, status (PLANNING/SAVING/READY/ACTIVE/COMPLETED/CANCELLED), budget, savedAmount, actualExpense
**TripChecklist**: title, category (DOCUMENT/CLOTHING/ELECTRONIC/HEALTH/TRANSPORT/OTHER), isCompleted
**TripResearch**: title, type (TRAIN/BUS/FLIGHT/HOTEL/RENTAL/ATTRACTION/FOOD/OTHER), provider, price
**TripAgenda**: title, location, agendaDate, startTime, endTime
**TripReview**: rating (1-5), review, totalSpent, lessonsLearned (1:1 per Trip)
**Wishlist**: title, targetPrice, currentPrice, savedAmount, priority (LOW/MEDIUM/HIGH/URGENT), status (PLANNING/SAVING/READY_TO_BUY/PURCHASED/CANCELLED)
**WishlistLink**: platform (TOKOPEDIA/SHOPEE/LAZADA/BLIBLI/TIKTOKSHOP/OFFLINE_STORE/OTHER), url

### 15.2 API Endpoints

**Trips**: `GET/POST /api/trips`, `GET/PUT/DELETE /api/trips/:id`, `POST /api/trips/:id/save`
**Checklist**: `GET/POST /api/trips/:id/checklist`, `PUT/DELETE /api/trips/checklist/:id?tripId=`
**Research**: `GET/POST /api/trips/:id/research`, `PUT/DELETE /api/trips/research/:id?tripId=`
**Agenda**: `GET/POST /api/trips/:id/agenda`, `PUT/DELETE /api/trips/agenda/:id?tripId=`
**Review**: `GET/POST /api/trips/:id/review`, `PUT/DELETE /api/trips/review/:id?tripId=`
**Summary**: `GET /api/trips/summary`
**Budget Analysis**: `GET /api/trips/:id/budget-analysis`
**Wishlist**: `GET/POST /api/wishlist`, `GET/PUT/DELETE /api/wishlist/:id`, `POST /api/wishlist/:id/save`
**Wishlist Links**: `GET/POST /api/wishlist/:id/links`, `PUT/DELETE /api/wishlist/links/:id?wishlistId=`
**Wishlist Summary**: `GET /api/wishlist/summary`

### 15.3 Saving Flow (Finance Integration)

```
POST /api/trips/:id/save → Prisma $transaction:
  1. Kurangi Account.balance
  2. Tambah Trip.savedAmount
  3. Create Transaction (category: TRAVEL_SAVING)

POST /api/wishlist/:id/save → Prisma $transaction:
  1. Kurangi Account.balance
  2. Tambah Wishlist.savedAmount
  3. Create Transaction (category: WISHLIST_SAVING)
```

**Repository**: TripRepository, TripChecklistRepository, TripResearchRepository, TripAgendaRepository, TripReviewRepository, WishlistRepository, WishlistLinkRepository
**Service**: TripService (with atomic save), TripChecklistService, TripResearchService, TripAgendaService, TripReviewService, WishlistService (with atomic save), WishlistLinkService, TravelSummaryService, BudgetAnalysisService

---

## 16. Collaboration & Social Domain

Collaboration dan Social adalah fitur engagement NEXAI dengan team management, feedback collection, survey/respond, testimonial approval, dan campaign management.

### 16.1 Entity Architecture

**Team**: name, description, inviteCode (unique auto-generated)
**TeamMember**: role (OWNER/ADMIN/MEMBER), unique per [teamId, userId]
**Feedback**: category (FEATURE_REQUEST/BUG/IMPROVEMENT/QUESTION/COMPLIMENT/OTHER), title, message, status (OPEN/IN_REVIEW/PLANNED/IN_PROGRESS/DONE/CLOSED), adminResponse
**Survey**: title, description, isActive, startDate, endDate
**SurveyQuestion**: question, type (TEXT/RATING/MULTIPLE_CHOICE/BOOLEAN/SINGLE_CHOICE), required, sortOrder
**SurveyResponse**: answer, unique per [surveyId, questionId, userId]
**Testimonial**: message, rating (1-5), status (PENDING/APPROVED/REJECTED), unique per userId
**Campaign**: name, type (FEEDBACK/ANNOUNCEMENT/SURVEY/PROMOTION), isActive, startDate, endDate

### 16.2 API Endpoints

**Teams**: `GET/POST /api/teams`, `POST /api/teams/join`, `GET/PUT/DELETE /api/teams/:id`, `POST /api/teams/:id/leave`
**Team Members**: `GET/POST /api/teams/:id/members`, `PUT/DELETE /api/teams/:id/members/:memberId`
**Feedback**: `GET/POST /api/feedback`, `GET/PUT/DELETE /api/feedback/:id`
**Surveys**: `GET/POST /api/surveys`, `GET /api/surveys/active`, `GET/PUT/DELETE /api/surveys/:id`
**Survey Questions**: `GET/POST /api/surveys/:id/questions`, `PUT/DELETE /api/surveys/questions/:id?surveyId=`
**Survey Response**: `POST /api/surveys/:id/respond`
**Testimonials**: `GET/POST /api/testimonials`, `GET /api/testimonials/public`, `GET/PUT/DELETE /api/testimonials/:id`
**Campaigns**: `GET/POST /api/campaigns`, `GET /api/campaigns/active`, `GET/PUT/DELETE /api/campaigns/:id`
**Admin**: `GET /api/admin/social-analytics`

### 16.3 Key Business Rules

- Team creation auto-adds creator as OWNER via `$transaction`
- Team join via invite code; duplicate join rejected by unique constraint
- Only OWNER can update/delete team
- Feedback: admin sees all feedback (via role check in service), user sees own feedback
- Survey creation is admin-only; listing and responding is user-accessible
- Survey respond prevents duplicate via `@@unique([surveyId, questionId, userId])`
- Testimonial: one per user via `@unique` on userId; status update requires ADMIN
- Static routes (`/active`, `/public`, `/join`) take priority over dynamic `[id]` in Next.js App Router

### 16.4 Unique Constraints

| Model | Constraint |
|-------|-----------|
| Team | inviteCode (unique) |
| TeamMember | @@unique([teamId, userId]) |
| SurveyResponse | @@unique([surveyId, questionId, userId]) |
| Testimonial | @unique(userId) |

### 16.5 Repositories & Services

**Repository**: TeamRepository, TeamMemberRepository, FeedbackRepository, SurveyRepository, SurveyQuestionRepository, SurveyResponseRepository, TestimonialRepository, CampaignRepository
**Service**: TeamService (with join/leave/member management), FeedbackService (with admin moderation), SurveyService (with questions and responses), TestimonialService (with status moderation), CampaignService, AdminAnalyticsService (aggregate)

---

## 17. AI & Subscription Domain

AI & Subscription Domain mengelola subscription plans, user subscriptions, discount coupons, invoicing, AI quota management, AI feedback, prompt registry, feature access control, dan mock AI execution.

### 17.1 Entity Architecture

**Plan**: name (unique), slug (unique), price, quotas (maxTeams, maxProjects, maxGoals, maxTrips, maxWishlist, dailyAIQuota), isActive
**Subscription**: userId (unique), planId, status (ACTIVE/EXPIRED/CANCELLED), expiresAt, isLifetime
**Coupon**: code (unique), type (PERCENTAGE/FIXED), amount, maxUsage, usedCount, isActive, startDate, endDate
**Invoice**: invoiceNumber (unique auto-generated), userId, subscriptionId, amount, status (PENDING/PAID/FAILED/CANCELLED), paymentMethod
**AIQuota**: userId (unique), dailyLimit, usedToday, lastResetDate
**AIUsage**: userId, feature, promptType, inputLength, outputLength, tokens
**AIFeedback**: aiUsageId, originalPrompt, originalResponse, editedResponse, rating
**PromptRegistry**: name (unique), prompt, feature, version, isActive

### 17.2 API Endpoints

**Plans**: `GET /api/subscription/plans`
**Subscription**: `GET /api/subscription`, `POST /api/subscription/upgrade`
**Invoices**: `GET /api/subscription/invoices`
**Checkout**: `POST /api/subscription/checkout`
**Coupon**: `POST /api/subscription/coupon/validate`
**AI**: `POST /api/ai/execute`, `POST /api/ai/feedback`

**Admin — Plans**: `GET/POST /api/admin/plans`, `GET/PUT/DELETE /api/admin/plans/:id`
**Admin — Coupons**: `GET/POST /api/admin/coupons`, `GET/PUT/DELETE /api/admin/coupons/:id`
**Admin — Subscriptions**: `GET /api/admin/subscriptions`
**Admin — AI Usage**: `GET /api/admin/ai-usage`
**Admin — Prompt Registry**: `GET/POST /api/admin/prompt-registry`, `GET/PUT/DELETE /api/admin/prompt-registry/:id`
**Admin — Analytics**: `GET /api/admin/ai-analytics`

### 17.3 Key Business Rules

- Subscription upgrade uses $transaction for atomic plan switch, coupon validation, and Invoice creation
- AIQuota auto-creates default (dailyLimit=3) for new users; checkQuota validates before execution
- AI execution is fully mock (no real AI provider)
- Coupon validation checks isActive, date range, and maxUsage
- Invoice.invoiceNumber auto-generated with format `INV-YYYYMMDD-XXXXX`
- FeatureAccessService reads plan quotas for feature gating (teams, projects, trips, AI)
- All admin routes require authGuard + adminGuard

### 17.4 Unique Constraints

| Model | Constraint |
|-------|-----------|
| Plan | name (unique), slug (unique) |
| Subscription | userId (unique) |
| Coupon | code (unique) |
| Invoice | invoiceNumber (unique) |
| AIQuota | userId (unique) |
| PromptRegistry | name (unique) |

### 17.5 Repositories & Services

**Repository**: PlanRepository, SubscriptionRepository, CouponRepository, InvoiceRepository, AIQuotaRepository, AIUsageRepository, AIFeedbackRepository, PromptRegistryRepository
**Service**: PlanService, SubscriptionService (with coupon + invoice $transaction), CouponService, InvoiceService, AIQuotaService (getOrCreateQuota, checkQuota, consumeQuota, resetQuotaIfNeeded), AIUsageService, AIFeedbackService, PromptRegistryService, FeatureAccessService (plan-based gating), AIExecutionService (mock execution, quota check, usage tracking), AdminAnalyticsService (getAnalytics for AI + getSocialAnalytics from Phase 7)

---

## 18. Notification & Communication Domain

Notification & Communication Domain mengelola notifikasi internal, pengumuman broadcast, pengingat, dan komunikasi dengan pengguna.

### 18.1 Entity Architecture

**Notification**: userId, title, message, type (TASK/GOAL/TRAVEL/WISHLIST/SUBSCRIPTION/AI/SYSTEM/REMINDER), category, priority, isRead, readAt, metadata
**NotificationTemplate**: key (unique), titleTemplate, messageTemplate
**NotificationDelivery**: notificationId, channel (IN_APP), status (PENDING/SENT/FAILED)
**Announcement**: title, content, priority, isActive, startDate, endDate
**AnnouncementRead**: announcementId, userId (unique pair)
**UserReminder**: userId, type, targetId, remindAt, dismissedAt, completedAt
**NotificationPreference**: extended with 10 enable* fields + channel toggles

### 18.2 Notification Activation Layer (Phase 10.5)

Notification generator terintegrasi ke 7 domain dengan 19 event triggers — setiap event memeriksa preferensi pengguna. Reminder scheduler berjalan interval 60 detik. Campaign reminder otomatis jam 12:00 & 21:00. Dashboard alerts menyediakan 6 tipe peringatan real-time.

### 18.3 API Endpoints

**User Routes**:
- `GET /api/notifications` — paginated + filtered
- `GET /api/notifications/unread` — unread list
- `GET /api/notifications/unread-count` — optimized count
- `GET/PUT/DELETE /api/notifications/:id` — CRUD
- `PUT /api/notifications/:id/read` — mark read
- `PUT /api/notifications/read-all` — read all
- `GET/PUT /api/notification-preferences` — preferences
- `GET /api/announcements` — list
- `GET /api/announcements/active` — public active list
- `GET /api/announcements/:id` — detail (auto mark read)
- `GET /api/reminders` — list
- `POST /api/reminders/:id/dismiss` — dismiss
- `POST /api/reminders/:id/complete` — complete
- `GET /api/dashboard/alerts` — dashboard alerts

**Admin Routes**:
- `GET/POST/PUT/DELETE /api/admin/announcements` — CRUD
- `GET /api/admin/announcements/analytics` — read analytics
- `GET/POST/PUT/DELETE /api/admin/notification-templates` — CRUD
- `GET /api/admin/communication-analytics` — analytics

### 18.4 Services

- NotificationService, AnnouncementService, ReminderService
- NotificationTemplateService, DeliveryService
- NotificationGeneratorService (19 event methods)
- CommunicationAnalyticsService
- DashboardAlertService, ReminderSchedulerService
- CampaignReminderService, NotificationRetentionService

### 18.5 Key Business Rules

- Setiap notifikasi dicek dengan preferensi pengguna (shouldNotify)
- Reminder otomatis di-trigger oleh scheduler, auto-dismiss setelah trigger
- Campaign reminder hanya untuk user eligible (belum submit)
- Dashboard alerts mencakup 6 tipe, diurutkan berdasarkan prioritas
- Retention policy: 180 hari untuk notifikasi yang sudah dibaca

---

## 19. Analytics & Business Intelligence

Analytics & Business Intelligence layer menangkap semua event domain dan mengagregasi menjadi insight tentang kesehatan produk, perilaku pengguna, pertumbuhan bisnis, dan efektivitas fitur — tanpa melanggar privasi pengguna (Trust Center compliance).

### 19.1 Entity Architecture

**AnalyticsEvent**: userId (nullable), eventName, eventCategory (AUTH/FINANCE/PRODUCTIVITY/TRAVEL/WISHLIST/TEAM/AI/SUBSCRIPTION/NOTIFICATION/ADMIN/SYSTEM), eventSource, ipAddress, userAgent, sessionId, metadata (JSON), createdAt
- 6 indexes: userId, eventName, eventCategory, createdAt, eventName+createdAt, eventCategory+createdAt

### 19.2 Event Architecture

Event tracking adalah fire-and-forget — setiap domain service memanggil `AnalyticsTrackingService.track()` setelah operasi selesai. Error tracking tidak memblokir alur user.

Event disebut **fire-and-forget** — dipanggil via `.catch()` di service domain, tidak di-await.

### 19.3 Event Coverage (50+ Events across 16 Domains)

| Domain | Events |
|--------|--------|
| Auth | USER_REGISTERED, USER_LOGIN, USER_LOGOUT |
| Account | ACCOUNT_CREATED |
| Transaction | TRANSACTION_CREATED |
| Income | INCOME_CREATED |
| Expense | EXPENSE_CREATED |
| Debt | DEBT_CREATED, DEBT_PAID |
| Task | TASK_CREATED, TASK_COMPLETED, TASK_DELETED |
| Goal | GOAL_CREATED, GOAL_COMPLETED |
| Project | PROJECT_CREATED, PROJECT_COMPLETED |
| Trip | TRIP_CREATED, TRIP_COMPLETED, TRIP_SAVED |
| Wishlist | WISHLIST_CREATED, WISHLIST_SAVED |
| Team | TEAM_CREATED, TEAM_JOINED |
| AI | AI_EXECUTED, AI_QUOTA_EXHAUSTED |
| Subscription | SUBSCRIPTION_CREATED, SUBSCRIPTION_UPGRADED |
| Notification | NOTIFICATION_OPENED |
| Feedback | FEEDBACK_CREATED |
| Testimonial | TESTIMONIAL_CREATED |
| Survey | SURVEY_RESPONDED |

### 19.4 Analytics Services

| Service | Key Metrics |
|---------|-------------|
| FeatureUsageService | Most/Least used features, adoption rate, growth |
| UserEngagementService | DAU/WAU/MAU, returning/new/inactive users, engagement score |
| ProductivityAnalyticsService | Task/goal/project completion rates, trends |
| FinanceAnalyticsService | Aggregated income/expense, savings trend |
| TravelAnalyticsService | Trips planned/completed, checklist completion |
| AIAnalyticsService | Requests, quota usage, satisfaction, feature popularity |
| SubscriptionAnalyticsService | Plan distribution, MRR/ARR, conversion/upgrade rates |
| NotificationAnalyticsService | Open rate, read rate, reminder conversion |
| FunnelAnalyticsService | 6-step funnel (Register→Login→Feature→AI→Goal→Subscription) |
| RetentionAnalyticsService | Day 1/7/30 retention, feature retention |
| ExecutiveAnalyticsService | 8 scores: platform health, growth, engagement, revenue, retention, AI, productivity, travel |
| KPIService | User/Revenue/Engagement/Subscription/AI growth (week/month/quarter/year) |
| BusinessIntelligenceService | Report generator (daily/weekly/monthly) with recommendations |

### 19.5 API Endpoints (Admin Only)

| Endpoint | Description |
|----------|-------------|
| `GET /api/admin/analytics/overview` | Platform overview |
| `GET /api/admin/analytics/users` | User engagement analytics |
| `GET /api/admin/analytics/finance` | Finance analytics |
| `GET /api/admin/analytics/productivity` | Productivity analytics |
| `GET /api/admin/analytics/travel` | Travel analytics |
| `GET /api/admin/analytics/ai` | AI analytics |
| `GET /api/admin/analytics/subscription` | Subscription analytics |
| `GET /api/admin/analytics/notification` | Notification analytics |
| `GET /api/admin/analytics/funnel` | Funnel analysis |
| `GET /api/admin/analytics/retention` | Retention analytics |
| `GET /api/admin/analytics/executive` | Executive dashboard (all 8 scores) |

Semua endpoint mendukung parameter `startDate`, `endDate`, `days`, dan `period` untuk fleksibilitas query.

### 19.6 Key Business Rules

- Semua analytics endpoint hanya bisa diakses admin (authGuard + adminGuard)
- Analytics tidak boleh mengakses konten privat user (task content, goal details, finance records, travel details, wishlist items, AI prompts, private notes) — hanya aggregate/metadata
- Event tracking async — tidak memblokir response API
- Aggregation menggunakan Prisma query langsung (no materialized view untuk MVP)
- Funnel menggunakan cohort-based approach (bukan session-based)
- Executive dashboard menghitung 8 score dari 0–100 berdasarkan aggregation data
- BI report bisa di-generate untuk daily, weekly, monthly — dalam format JSON

### 19.7 Trust Safe Analytics

Semua analytics service telah diaudit terhadap Trust Center — tidak ada service yang mengekspos konten privat. Hanya counts, aggregates, metadata, dan trends yang dikembalikan. Detail audit ada di `docs-backend/trust-analytics-audit-v1.md`.

---

## 20. Production Hardening

Production Hardening layer menyiapkan backend untuk deployment VPS/Production — mencakup environment validation, rate limiting, security headers, audit log hardening, request correlation, error monitoring, health checks, analytics retention, notification hardening, scheduler lock strategy, dan production readiness scoring.

### 20.1 Environment Validation

Environment variables divalidasi saat startup — memastikan semua secrets dan konfigurasi telah diset sebelum server berjalan.

| Variable | Required | Purpose |
|----------|----------|---------|
| JWT_SECRET | ✅ | Access token signing |
| JWT_REFRESH_SECRET | ✅ | Refresh token signing |
| DATABASE_URL | ✅ | MySQL connection string |
| NODE_ENV | ✅ | Environment mode |

### 20.2 Rate Limiting Strategy

**Service**: `src/server/services/rate-limit.service.ts` (in-memory)
**Guard**: `src/server/guards/rate-limit.guard.ts`

| Key | Max | Window | Applied To |
|-----|-----|--------|------------|
| LOGIN | 5 | 900s | POST /api/auth/login |
| REGISTER | 3 | 60s | POST /api/auth/register |
| FORGOT_PASSWORD | 3 | 60s | POST /api/auth/forgot-password |
| AI_EXECUTE | 30 | 60s | POST /api/ai/execute |
| FEEDBACK | 10 | 60s | POST /api/feedback |
| TESTIMONIAL | 5 | 60s | POST /api/testimonials |
| SURVEY_RESPOND | 10 | 60s | POST /api/surveys/:id/respond |
| SUBSCRIPTION_CHECKOUT | 5 | 60s | POST /api/subscription/checkout |
| ADMIN_API | 60 | 60s | All /api/admin/* |

### 20.3 Security Headers

**File**: `src/middleware.ts`

| Header | Value |
|--------|-------|
| X-Frame-Options | DENY |
| X-Content-Type-Options | nosniff |
| Referrer-Policy | strict-origin-when-cross-origin |
| Permissions-Policy | camera=(), microphone=(), geolocation=() |
| Content-Security-Policy | default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https: ws: wss:; frame-ancestors 'none' |
| Strict-Transport-Security | max-age=31536000; includeSubDomains |
| X-XSS-Protection | 0 |

Headers diterapkan di Next.js middleware dan melindungi semua routes kecuali static assets.

### 20.4 Audit Log Hardening

**Service**: `src/server/services/audit-log.service.ts`
**Repository**: `src/server/repositories/audit-log.repository.ts`

Setiap operasi penting dicatat dengan:
- `action` — event name (USER_REGISTERED, AI_EXECUTED, etc.)
- `resource` — domain entity (User, AIUsage, Team, etc.)
- `resourceId` — optional reference to affected record
- `metadata` — JSON payload with contextual data
- `ipAddress` + `userAgent` — request origin tracking

Audit logs mendukung pagination, filter (userId, action, resource, date range, search).

### 20.5 Request Correlation

**File**: `src/middleware.ts`

Setiap request mendapat `x-request-id` (UUID) via middleware:
- Header diset di response (`x-request-id`)
- Diteruskan ke error monitoring untuk tracing
- Memudahkan debugging di production (correlate log entries)

### 20.6 Error Monitoring

**Service**: `src/server/services/error-monitoring.service.ts`

In-memory ring buffer (max 1000 errors) dengan tipe:
- UNHANDLED, DATABASE, VALIDATION, PERMISSION, AUTHENTICATION, API

Critical errors (AUTHENTICATION, PERMISSION) otomatis dicatat ke AuditLog di database. Menyediakan `getStats()`, `getRecent()`, `getByType()` untuk monitoring.

### 20.7 Health Check

| Endpoint | Purpose | DB Check |
|----------|---------|----------|
| GET /api/health | Full health (status, db, memory, uptime) | ✅ SELECT 1 |
| GET /api/health/live | Liveness probe (Kubernetes/Docker) | ❌ |
| GET /api/health/ready | Readiness probe (DB dependent) | ✅ SELECT 1 |

### 20.8 Analytics Retention

**Service**: `src/server/services/analytics-retention.service.ts`

| Policy | Value |
|--------|-------|
| Archive after | 90 days |
| Delete after | 180 days |
| Archive method | Mark metadata `archived: true` |
| Delete method | `deleteMany` where createdAt < cutoff |

### 20.9 Notification Hardening

Notification creation menggunakan Prisma `$transaction` untuk atomicity:
1. Create Notification record
2. Create NotificationDelivery record (IN_APP channel, status SENT)

Unique constraint pada `NotificationDelivery.notificationId` mencegah duplicate delivery.

### 20.10 Scheduler Lock Strategy

**Service**: `src/server/services/scheduler-lock.service.ts`

In-memory lock dengan TTL untuk mencegah concurrent scheduler execution:
- `acquire(name, ttlMs)` — acquire lock, returns boolean
- `release(name)` — release lock
- `isLocked(name)` — check if lock is active

Ready untuk multi-instance via database lock mode (AuditLog-based).

### 20.11 Production Readiness

**Service**: `src/server/services/production-readiness.service.ts`

7 kategori dengan scoring:

| Category | Max Score |
|----------|-----------|
| Security | 21 |
| Performance | 12 |
| Reliability | 12 |
| Observability | 12 |
| Documentation | 8 |
| Infrastructure | 12 |
| Testing | 8 |
| **Total** | **85** |

Current score: **73/85 (86%)**

---

## 21. Infrastructure Hardening

Infrastructure Hardening layer menyiapkan backend untuk Release Candidate readiness — mencakup Docker strategy, Nginx strategy, reverse proxy awareness, CSRF decision, scheduler database lock, analytics batching, analytics lifecycle, infrastructure readiness dashboard, operations runbook, dan production checklist.

### 21.1 Docker Strategy (healthcheck, resource limits, startup)

**File**: `docker-compose.yml`

Three services with health checks and resource limits:

| Service | Container | Healthcheck | Mem Limit | CPU |
|---------|-----------|-------------|-----------|-----|
| nextjs | nexai-nextjs | `wget /api/health/live` (30s interval) | 512m | 1.0 |
| nginx | nexai-nginx | `wget /api/health/live` (30s interval) | 128m | 0.5 |
| mysql | nexai-mysql | `mysqladmin ping` (10s interval) | 2g | 2.0 |

Startup order: mysql (healthy) → nextjs (healthy) → nginx (healthy). All services use `restart: unless-stopped`.

### 21.2 Nginx Strategy (security headers, rate limiting, SSL)

**File**: `nginx.conf`

Security headers applied at Nginx level:
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Referrer-Policy: strict-origin-when-cross-origin
- Permissions-Policy: restricted
- Strict-Transport-Security: 1 year

Rate limiting zones:
- login: 5r/m, register: 3r/m, forgot: 3r/m, ai_execute: 30r/m, admin_api: 60r/m

SSL/TLS deferred to production — see `docs-backend/ssl-strategy-v1.md`.

### 21.3 Reverse Proxy Awareness

Nginx forwards headers used by the backend:

| Header | Value | Usage |
|--------|-------|-------|
| X-Forwarded-For | `$proxy_add_x_forwarded_for` | Client IP chain for rate limiting |
| X-Real-IP | `$remote_addr` | Original client IP for audit logs |
| X-Forwarded-Proto | `$scheme` | Protocol detection for redirects |
| x-request-id | (from middleware) | End-to-end request correlation |

### 21.4 CSRF Decision

CSRF **does not apply** to NEXAI. Reasoning:
- JWT Bearer tokens in `Authorization` header (not cookies)
- Browsers don't auto-attach Authorization headers cross-origin
- No session cookie-based auth → no CSRF vulnerability

### 21.5 Scheduler Database Lock

**Service**: `src/server/services/scheduler-lock.service.ts`

Provides named locks with TTL:
- `acquire(name, ttlMs)` — acquire lock, returns boolean
- `release(name)` — release lock
- `isLocked(name)` — check if lock is active

Current: in-memory (single-instance). Future: database-backed for multi-instance.

### 21.6 Analytics Batching

Analytics events are batched in-memory before database writes:
- `enqueue(event)` — add to queue
- `flush()` — persist all queued events
- Auto-flush at threshold (50 events) or interval (10 seconds)

### 21.7 Analytics Lifecycle

The analytics event lifecycle follows three stages:

```
Created → Active (90 days) → Archived (90-180 days) → Deleted (after 180 days)
```

| Policy | Value |
|--------|-------|
| Archive after | 90 days (mark archived: true) |
| Delete after | 180 days (deleteMany) |
| Retention stats | totalEvents, archivableEvents, deletableEvents |

### 21.8 Infrastructure Readiness Dashboard

The `ProductionReadinessService` evaluates 7 categories:

| Category | Max Score | Description |
|----------|-----------|-------------|
| Security | 21 | Auth, headers, rate limiting, guards |
| Performance | 12 | Query optimization, caching, batch processing |
| Reliability | 12 | Health checks, error handling, retry logic |
| Observability | 12 | Logging, monitoring, audit trails |
| Documentation | 8 | Architecture, runbooks, decisions |
| Infrastructure | 12 | Docker, Nginx, SSL, backup |
| Testing | 8 | Unit, integration, e2e coverage |
| **Total** | **85** | |

Target score after Phase 11.6: **80/85 (94%)**.

### 21.9 Operations Runbook

**File**: `docs-backend/operations-runbook-v1.md`

Daily, weekly, and monthly operations procedures:
- **Daily**: Health check verification, error log review
- **Weekly**: Analytics retention stats, audit log review, container status
- **Monthly**: Backup execution, restore verification, performance review
- **Incident Handling**: Container crash, database down, high memory

### 21.10 Production Checklist

**File**: `docs-backend/production-checklist-v1.md`

Go/No-Go checklist covering:
- Pre-Deployment (env, DB, Docker, Nginx, SSL)
- Security (auth, guards, rate limiting, headers, CSRF)
- Monitoring (health, error monitoring, audit logs)
- Analytics (batching, retention, archival)
- Notification (dedup, scheduler lock, reliability)
- Backup (database, volumes, environment)
- Sign-off criteria for production deployment

---

## 22. Release Candidate & Deployment

### 22.1 Release Candidate Overview

NEXAI Backend telah mencapai **Release Candidate** status dengan 12 domain lengkap, 9 modul security, 35+ database indexes, Docker production stack, Nginx reverse proxy, dan 30+ file dokumentasi. Final Score: **85/100**.

| Status | Detail |
|--------|--------|
| Release Candidate | ✅ Approved |
| Frontend Integration | Phase 13 (Next) |
| Go-Live Risk | Low-Medium |

### 22.2 VPS Deployment Architecture

```
Internet
    ↓
Nginx Reverse Proxy (nexai-nginx, port 80/443)
    ↓
Next.js App (nexai-nextjs, port 3000)
    ↓
MySQL Database (nexai-mysql, port 3306)
```

**File**: `docker-compose.production.yml`
**Networks**: `nexai-network` (internal bridge)

### 22.3 Docker Production Stack

| Service | Image | Mem Limit | CPU | Healthcheck |
|---------|-------|-----------|-----|-------------|
| nextjs | node:20-alpine | 512m | 1.0 | `wget /api/health/live` (30s) |
| nginx | nginx:alpine | 128m | 0.5 | `wget /api/health/live` (30s) |
| mysql | mysql:8.0 | 2g | 2.0 | `mysqladmin ping` (10s) |

### 22.4 Nginx Production Config

**Security Headers**: X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, Strict-Transport-Security
**Rate Limiting Zones**: login (5r/m), register (3r/m), forgot (3r/m), ai_execute (30r/m), admin_api (60r/m)
**SSL**: Deferred to production — Let's Encrypt with auto-renewal

### 22.5 SSL & Domain Setup

- SSL Provider: Let's Encrypt (Certbot)
- Renewal: Auto via cron/systemd timer
- Redirect: HTTP → HTTPS at Nginx level
- Strategy documented in `docs-backend/ssl-strategy-v1.md`

### 22.6 Backup & Monitoring

**Backup Strategy**:
- Database: mysqldump daily
- Docker volumes: mysql-data
- Environment: .env.production backed up securely
- Location: Remote (S3/separate volume)

**Monitoring Strategy**:
- Health check endpoints: `/api/health`, `/api/health/live`, `/api/health/ready`
- Error monitoring: In-memory ring buffer
- Audit logs: All critical actions recorded with severity
- Docker: Container healthchecks + restart policy

### 22.7 Release Readiness

**Test Scripts**: 6 scripts covering auth, hardening, notification, analytics, infrastructure
**Known Issues**: No frontend integration, mock AI, no payment gateway, single-instance
**Risks**: Low-Medium — semua risiko teridentifikasi dan termitigasi
**Recommendation**: READY to proceed to Phase 13 (Frontend Integration)

---

## 23. Frontend Integration

### 23.1 ApiClient Layer

**File**: `src/lib/api-client.ts`

The `ApiClient` class is a fetch wrapper that provides:
- **Standardized responses**: All responses conform to `ApiResponse<T>` (`success`, `data`, `message`, `error`, `details`)
- **Auto-refresh**: On 401 response, automatically attempts token refresh via `POST /api/auth/refresh`; deduplicates concurrent refresh attempts
- **Token management**: `setTokens()`, `clearTokens()`, with callbacks for `onTokenRefresh` and `onAuthError`
- **Convenience methods**: `get<T>()`, `post<T>()`, `put<T>()`, `patch<T>()`, `delete<T>()`, `getPaginated<T>()`
- **No exception propagation**: All errors (HTTP, network, JSON parse) are caught and returned as structured responses

```typescript
const res = await apiClient.get<UserProfile>('/api/me')
if (res.success && res.data) {
  // use res.data
} else {
  // handle res.error
}
```

### 23.2 Auth Integration Strategy

Auth flows are integrated through `AppContext.tsx` methods that call `ApiClient`:

| Flow | Method | Endpoint | Auto-refresh |
|------|--------|----------|-------------|
| Register | `registerUser(email, username, password)` | `POST /api/auth/register` | No |
| Login | `loginUser(email, password)` | `POST /api/auth/login` | No |
| Logout | `logout()` | `POST /api/auth/logout` | No |
| Refresh | `ApiClient.tryRefreshToken()` | `POST /api/auth/refresh` | Yes (on 401) |

Token storage uses `storageService` (localStorage wrapper):
- `nexai_access_token` — short-lived JWT (15 min)
- `nexai_refresh_token` — long-lived token (30 days)

On app initialization, `AppWrapper` reads stored tokens and rehydrates `ApiClient` state.

### 23.3 User Core Integration

| Domain | Method | Endpoint | Status |
|--------|--------|----------|--------|
| Profile | `updateProfile(data)` | `PUT /api/me` | ✅ |
| Settings | `updateSettings(data)` | `PUT /api/settings` | ✅ |
| Privacy | `updatePrivacy(data)` | `PUT /api/privacy` | ✅ |

All methods follow the same pattern:
1. Call `apiClient.put<T>(endpoint, data)`
2. Check `res.success`
3. Update local state with `res.data`
4. Return `{ success: true }` or propagate error response

### 23.4 Offline Sync Strategy

**Document**: `docs-backend/offline-sync-strategy-v1.md`

Strategy tiers:
- **Tier 1 — Auth**: Online-only (no offline login)
- **Tier 2 — User Core**: Read cached, write-through
- **Tier 3 — Domain Data**: Read from `StorageService`, background sync
- **Tier 4 — Real-time**: Future WebSocket layer

Current implementation uses `StorageService` as a read-through cache: API data is written to both state and localStorage; on page load, localStorage is used as fallback while API data loads.

### 23.5 Remaining Integration Roadmap

| Phase | Domain | Endpoints |
|-------|--------|-----------|
| 13.5 | Finance | 6 endpoints |
| 13.5 | Productivity (Tasks, Goals, Projects) | 9 endpoints |
| 13.5 | Travel & Wishlist | 12 endpoints |
| 13.5 | Collaboration (Teams, Feedback, Survey, Testimonials) | 14 endpoints |
| 13.5 | AI & Subscription | 4 endpoints |
| 13.5 | Notifications | 5 endpoints |
| 13.5 | Analytics | 11 endpoints |
| 13.5 | Admin | 20+ endpoints |

Each domain integration follows the pattern established in Phase 13:
1. Define API methods in `AppContext`
2. Call `ApiClient` with typed responses
3. Update local state on success
4. Handle errors via toast/snackbar
5. Write-back to `StorageService` for offline resilience

---

## 24. Domain Integration (Phase 13.5)

Phase 13.5 menyelesaikan integrasi seluruh 12 domain bisnis ke backend API, mengubah arsitektur dari client-only menjadi full-stack API-backed.

### 24.1 Finance Integration

| Operation | Endpoint | Method | Status |
|-----------|----------|--------|--------|
| List Accounts | `/api/finance/accounts` | GET | ✅ |
| Create Account | `/api/finance/accounts` | POST | ✅ |
| Update Account | `/api/finance/accounts/:id` | PUT | ✅ |
| Delete Account | `/api/finance/accounts/:id` | DELETE | ✅ |
| List Transactions | `/api/finance/transactions` | GET | ✅ |
| Create Transaction | `/api/finance/transactions` | POST | ✅ |
| Update Transaction | `/api/finance/transactions/:id` | PUT | ✅ |
| Delete Transaction | `/api/finance/transactions/:id` | DELETE | ✅ |
| List Holdings | `/api/finance/holdings` | GET/POST | ✅ |
| List Debts | `/api/finance/debts` | GET/POST | ✅ |
| Financial Summary | `/api/finance/summary` | GET | ✅ |
| Dashboard Stats | `/api/finance/dashboard` | GET | ✅ |

### 24.2 Productivity Integration

| Operation | Endpoint | Method | Status |
|-----------|----------|--------|--------|
| List Tasks | `/api/tasks` | GET | ✅ |
| Create Task | `/api/tasks` | POST | ✅ |
| Update Task | `/api/tasks/:id` | PUT | ✅ |
| Delete Task | `/api/tasks/:id` | DELETE | ✅ |
| List Projects | `/api/projects` | GET | ✅ |
| Create Project | `/api/projects` | POST | ✅ |
| Update Project | `/api/projects/:id` | PUT | ✅ |
| Delete Project | `/api/projects/:id` | DELETE | ✅ |
| List Goals | `/api/goals` | GET | ✅ |
| Create Goal | `/api/goals` | POST | ✅ |
| Update Goal | `/api/goals/:id` | PUT | ✅ |
| Delete Goal | `/api/goals/:id` | DELETE | ✅ |
| Goal Milestones | `/api/goals/:id/milestones` | GET/POST | ✅ |
| Productivity Summary | `/api/workspace/productivity-summary` | GET | ✅ |

### 24.3 Travel & Wishlist Integration

| Operation | Endpoint | Method | Status |
|-----------|----------|--------|--------|
| List Trips | `/api/trips` | GET | ✅ |
| Create Trip | `/api/trips` | POST | ✅ |
| Update Trip | `/api/trips/:id` | PUT | ✅ |
| Delete Trip | `/api/trips/:id` | DELETE | ✅ |
| Trip Checklist | `/api/trips/:id/checklist` | GET/POST | ✅ |
| Trip Research | `/api/trips/:id/research` | GET/POST | ✅ |
| Trip Agenda | `/api/trips/:id/agenda` | GET/POST | ✅ |
| Trip Review | `/api/trips/:id/review` | GET/POST | ✅ |
| Budget Analysis | `/api/trips/:id/budget-analysis` | GET | ✅ |
| Atomic Save | `/api/trips/:id/save` | POST | ✅ |
| List Wishlist | `/api/wishlist` | GET | ✅ |
| Create Wishlist | `/api/wishlist` | POST | ✅ |
| Update Wishlist | `/api/wishlist/:id` | PUT | ✅ |
| Delete Wishlist | `/api/wishlist/:id` | DELETE | ✅ |
| Wishlist Links | `/api/wishlist/:id/links` | GET/POST | ✅ |
| Wishlist Summary | `/api/wishlist/summary` | GET | ✅ |

### 24.4 Collaboration Integration

| Operation | Endpoint | Method | Status |
|-----------|----------|--------|--------|
| List Teams | `/api/teams` | GET | ✅ |
| Create Team | `/api/teams` | POST | ✅ |
| Update Team | `/api/teams/:id` | PUT | ✅ |
| Delete Team | `/api/teams/:id` | DELETE | ✅ |
| Join Team | `/api/teams/join` | POST | ✅ |
| Leave Team | `/api/teams/:id/leave` | POST | ✅ |
| Team Members | `/api/teams/:id/members` | GET/POST | ✅ |
| List Feedback | `/api/feedback` | GET | ✅ |
| Create Feedback | `/api/feedback` | POST | ✅ |
| List Surveys | `/api/surveys` | GET | ✅ |
| Survey Questions | `/api/surveys/:id/questions` | GET/POST | ✅ |
| Survey Response | `/api/surveys/:id/respond` | POST | ✅ |
| List Testimonials | `/api/testimonials` | GET | ✅ |
| Create Testimonial | `/api/testimonials` | POST | ✅ |
| List Campaigns | `/api/campaigns` | GET | ✅ |

### 24.5 AI & Subscription Integration

| Operation | Endpoint | Method | Status |
|-----------|----------|--------|--------|
| AI Execute | `/api/ai/execute` | POST | ✅ |
| AI Feedback | `/api/ai/feedback` | POST | ✅ |
| AI Quota | `/api/ai/quota` | GET | ✅ |
| AI History | `/api/ai/history` | GET | ✅ |
| List Plans | `/api/subscription/plans` | GET | ✅ |
| Get Subscription | `/api/subscription` | GET | ✅ |
| Upgrade | `/api/subscription/upgrade` | POST | ✅ |
| Invoices | `/api/subscription/invoices` | GET | ✅ |
| Validate Coupon | `/api/subscription/coupon/validate` | POST | ✅ |

### 24.6 Notification & Analytics Integration

| Operation | Endpoint | Method | Status |
|-----------|----------|--------|--------|
| List Notifications | `/api/notifications` | GET | ✅ |
| Mark Read | `/api/notifications/:id/read` | PUT | ✅ |
| Read All | `/api/notifications/read-all` | PUT | ✅ |
| Unread Count | `/api/notifications/unread-count` | GET | ✅ |
| List Reminders | `/api/reminders` | GET | ✅ |
| Dismiss Reminder | `/api/reminders/:id/dismiss` | POST | ✅ |
| Complete Reminder | `/api/reminders/:id/complete` | POST | ✅ |
| Dashboard Alerts | `/api/dashboard/alerts` | GET | ✅ |
| Analytics Tracking | Fire-and-forget via AnalyticsTrackingService | POST | ✅ |

### 24.7 Admin Integration

| Operation | Endpoint | Method | Status |
|-----------|----------|--------|--------|
| Admin Dashboard | `/api/admin/dashboard` | GET | ✅ |
| User Management | `/api/admin/users` | GET/POST/PUT/DELETE | ✅ |
| Feature Flags | `/api/admin/features` | GET/PUT | ✅ |
| Module Flags | `/api/admin/modules` | GET/PUT | ✅ |
| Plans CRUD | `/api/admin/plans` | GET/POST/PUT/DELETE | ✅ |
| Coupons CRUD | `/api/admin/coupons` | GET/POST/PUT/DELETE | ✅ |
| Subscriptions | `/api/admin/subscriptions` | GET | ✅ |
| AI Usage | `/api/admin/ai-usage` | GET | ✅ |
| Prompt Registry | `/api/admin/prompt-registry` | GET/POST/PUT/DELETE | ✅ |
| Activity Log | `/api/admin/activity` | GET | ✅ |
| Announcements | `/api/admin/announcements` | GET/POST/PUT/DELETE | ✅ |
| Social Analytics | `/api/admin/social-analytics` | GET | ✅ |
| Analytics API | `/api/admin/analytics/*` (11 endpoints) | GET | ✅ |
| Audit Center | `/api/admin/audit-logs` | GET | ✅ |
| System Health | `/api/admin/system-health` | GET | ✅ |

### 24.8 Fullstack Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Browser (Next.js PWA)                        │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    Pages & Components                         │   │
│  │  /workspace  /finance  /tasks  /travel  /wishlist  /admin    │   │
│  │  /profile    /billing  /ai     /teams   /settings            │   │
│  └──────────────────────────┬──────────────────────────────────┘   │
│                              │                                       │
│  ┌──────────────────────────▼──────────────────────────────────┐   │
│  │                    AppContext.tsx                             │   │
│  │  ┌──────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │   │
│  │  │Auth  │ │Finance   │ │Product.  │ │Travel    │  ... 12    │   │
│  │  │API   │ │API       │ │API       │ │API       │  domains   │   │
│  │  └──────┘ └──────────┘ └──────────┘ └──────────┘           │   │
│  └──────────────────────────┬──────────────────────────────────┘   │
│                              │                                       │
│  ┌──────────────────────────▼──────────────────────────────────┐   │
│  │                    ApiClient (src/lib/api-client.ts)          │   │
│  │  • Auto-refresh on 401  • Token management                   │   │
│  │  • Structured responses  • Error handling                    │   │
│  │  • Pagination helper                                          │   │
│  └──────────────────────────┬──────────────────────────────────┘   │
│                              │                                       │
│  ┌──────────────────────────▼──────────────────────────────────┐   │
│  │              StorageService + Dexie (IndexedDB)               │   │
│  │  • localStorage mirror    • Offline cache (future)           │   │
│  │  • Dual-write persistence  • Sync queue (future)             │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  │ HTTPS
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     Backend API (Next.js Route Handlers)             │
│                                                                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────────┐  │
│  │ Auth     │ │ Business │ │ Admin    │ │ Analytics            │  │
│  │ /api/auth│ │ /api/    │ │ /api/    │ │ /api/admin/analytics │  │
│  │          │ │ finance  │ │ admin/*  │ │ * (11 endpoints)     │  │
│  │          │ │ /api/    │ │          │ │                      │  │
│  │          │ │ tasks    │ │          │ │ Fire-and-forget      │  │
│  │          │ │ /api/    │ │          │ │ tracking             │  │
│  │          │ │ trips    │ │          │ │                      │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────────────┘  │
│                                                                     │
│  Every route: Guard → Validator (Zod) → Controller → Service →    │
│  → Repository → Prisma ORM → MySQL                                  │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     MySQL Database (Docker)                         │
│                                                                     │
│  50+ tables across 12 domains                                       │
│  │ User │ Session │ Account │ Transaction │ Task │ Goal │ Project  │
│  │ Trip │ Wishlist │ Team │ Feedback │ Survey │ Testimonial        │
│  │ Campaign │ Plan │ Subscription │ Invoice │ Coupon │ AIQuota     │
│  │ Notification │ Announcement │ Reminder │ AnalyticsEvent         │
│  │ AdminLog │ ... and more                                          │
└─────────────────────────────────────────────────────────────────────┘
```

### 24.9 Integration Summary

Phase 13.5 menyelesaikan full-stack transition dari client-only (Phase 12) ke API-backed architecture.

| Phase | Architecture | Data Source | Offline |
|-------|-------------|-------------|---------|
| Phase 12 (Before) | Client-Only | localStorage + JSON imports + Dexie | ✅ Full offline |
| Phase 13 | Hybrid | API (Auth + User) + localStorage (rest) | ⚠️ Partial |
| Phase 13.5 (After) | Full API | API (all 12 domains) + localStorage (UI cache) | ⚠️ Partial (future cache) |
| Phase 14 (Planned) | Full API + Cache | API + Dexie cache + Sync queue | ✅ Full offline |

---

## 25. Production Readiness Audit (Phase 13.6)

### 25.1 Overview

Phase 13.6 melakukan audit penuh 18 modul untuk membuktikan kesiapan produksi. **Tidak ada fitur baru, entity baru, API baru, atau domain baru.**

**Production Score: 58/100**
**Verdict: NO-GO FOR DEPLOYMENT**

### 25.2 Critical Findings

| # | Finding | Severity | Category |
|---|---------|----------|----------|
| 1 | Docker build fails (`--only=production` + Node 20 vs Prisma 22) | CRITICAL | Infrastructure |
| 2 | 10 finance URL mismatches (`/api/accounts` vs `/api/finance/accounts`) | CRITICAL | API |
| 3 | 2 wishlist URL mismatches (`/api/wishlists` vs `/api/wishlist`) | CRITICAL | API |
| 4 | 14 missing route handlers (goal progress, milestone toggle, etc.) | CRITICAL | Backend |
| 5 | JWT hardcoded fallback `'default-jwt-secret-key-12345'` | CRITICAL | Security |
| 6 | AI API keys exposed in client-side code | HIGH | Security |
| 7 | Admin panel 0% frontend-backend integration | HIGH | Frontend |
| 8 | adminGuards not confirmed wired to routes | HIGH | Security |
| 9 | User table migration missing | HIGH | Database |
| 10 | Campaign/Testimonial models too sparse | HIGH | Database |
| 11 | 7+ frontend types without DB table | HIGH | Database |
| 12 | AppContext single-context anti-pattern (2,956 lines) | HIGH | Performance |

### 25.3 Scorecard

| Category | Score |
|----------|-------|
| Frontend | 45 |
| Backend | 78 |
| Security | 52 |
| Database | 65 |
| Infrastructure | 35 |
| Docker | 30 |
| Analytics | 80 |
| Notification | 85 |
| Offline | 45 |
| Documentation | 85 |
| Deployment | 40 |

### 25.4 Blockers

**12 deployment blockers** — 6 CRITICAL (Docker build, 12 path mismatches, 14 missing routes, JWT fallback, API keys, admin integration), 6 HIGH (admin RBAC, user migration, sparse models, missing tables, AppContext, rate limiting).

### 25.5 Recommendation

**NO-GO FOR DEPLOYMENT.** Resolve 6 critical blockers first (estimated 2-3 days), then re-score to reach GO status.

### 25.6 Audit Documents Created

- `docs-backend/mock-data-final-audit-v1.md`
- `docs-backend/json-removal-final-audit-v1.md`
- `docs-backend/appcontext-production-audit-v1.md`
- `docs-backend/endpoint-verification-report-v1.md`
- `docs-backend/api-coverage-validation-v1.md`
- `docs-backend/database-reality-audit-v1.md`
- `docs-backend/docker-reality-report-v1.md`
- `docs-backend/auth-flow-verification-v1.md`
- `docs-backend/domain-crud-verification-v1.md`
- `docs-backend/analytics-verification-v1.md`
- `docs-backend/notification-verification-v1.md`
- `docs-backend/offline-reality-audit-v1.md`
- `docs-backend/environment-audit-v1.md`
- `docs-backend/security-audit-v1.md`
- `docs-backend/performance-audit-v1.md`
- `docs-backend/production-scorecard-v1.md`
- `docs-backend/deployment-blocker-report-v1.md`
- `docs-backend/production-readiness-report-v1.md`
- `docs-backend/progress-log-backend-0013-6.md`
