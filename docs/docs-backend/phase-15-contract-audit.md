# Phase 15 — Frontend ↔ Backend Contract Integrity Audit & CRUD Stabilization

## 1. Audited Modules & Endpoints Checked

A complete, field-by-field audit was executed across the entire application stack. The following routes and modules were verified:

* **Authentication & Profile**: `/api/auth/login`, `/api/auth/register`, `/api/me`
* **Finance**:
  * Accounts: `/api/finance/accounts` and `/api/finance/accounts/[id]`
  * Transactions: `/api/finance/transactions` and `/api/finance/transactions/[id]`
  * Holdings: `/api/finance/holdings` and `/api/finance/holdings/[id]`
  * Debts: `/api/finance/debts`, `/api/finance/debts/[id]`, and `/api/finance/debts/[id]/pay`
* **Productivity**:
  * Tasks: `/api/tasks`, `/api/tasks/[id]`, `/api/tasks/[id]/status`
  * Projects: `/api/projects` and `/api/projects/[id]`
  * Goals: `/api/goals`, `/api/goals/[id]`, `/api/goals/[id]/progress`, `/api/goals/[id]/milestones`, `/api/goals/[id]/milestones/[milestoneId]/toggle`
* **Travel & Wishlist**:
  * Trips: `/api/trips`, `/api/trips/[id]`, `/api/trips/[id]/expenses`, `/api/trips/[id]/savings`
  * Wishlist: `/api/wishlist` and `/api/wishlist/[id]`
* **Collaboration & Engagement**:
  * Teams: `/api/teams` and `/api/teams/[id]`
  * Surveys: `/api/surveys` and `/api/surveys/[id]`
  * Roadmaps: `/api/roadmap` and `/api/roadmap/[id]/vote`
  * Campaigns: `/api/campaigns` and `/api/campaigns/[id]`
  * Testimonials: `/api/testimonials` and `/api/testimonials/[id]`

---

## 2. Payload Mismatches Found & Resolved

### A. Finance Module
1. **Debt/Receivables**:
   * *Mismatch*: Frontend type utilizes `HUTANG` / `PIUTANG` for the `type` column. Backend Prisma database schema expects `DEBT` / `RECEIVABLE`.
   * *Resolution*: Overrode CRUD methods in `DebtRepository` to intercept and map `'HUTANG' -> 'DEBT'` and `'PIUTANG' -> 'RECEIVABLE'` before querying, and mapped them back when reading.
2. **Holdings**:
   * *Mismatch*: Frontend sends `symbol` and `averageBuyPrice`. Database uses `averagePrice` and lacks a dedicated `symbol` column.
   * *Resolution*: Mapped `symbol` to database column `notes` and `averageBuyPrice` to database column `averagePrice` in `HoldingRepository`. Expanded `HoldingSchema` to allow these fields.
3. **Accounts**:
   * *Mismatch*: Frontend uses types `PHYSICAL_CASH`, `DIGITAL_BALANCE`, `DIGITAL_SAVINGS`, `CRYPTO`, `US_STOCK` whereas database uses `CASH`, `BANK`, `EWALLET`, `INVESTMENT`, `CRYPTO`, `OTHER`.
   * *Resolution*: Expanded `AccountSchema` validator to accept both. Mapped types in backend to keep compatibility.

### B. Productivity Module
1. **Projects**:
   * *Mismatch*: Frontend payload sends `title`, `color`, and `progress` fields. The database only has `name` and `description` columns.
   * *Resolution*: Mapped `title -> name`. Serialized `color` and `progress` into description field as JSON (`{"description": "...", "color": "...", "progress": 0}`) upon write, and parsed them back on read.
2. **Goals**:
   * *Mismatch*: Frontend sends `name`, `targetAmount`, `currentAmount`, `deadline`, `notes`, `icon`, `color`. Database uses `title`, `targetValue`, `currentValue`, `targetDate`, `description`.
   * *Resolution*: Mapped `name -> title`, `targetAmount -> targetValue`, `currentAmount -> currentValue`, `deadline -> targetDate`. Serialized `notes`, `icon`, and `color` as JSON inside the `description` column.
3. **Goal Milestones**:
   * *Mismatch*: Frontend uses `completed` but database has `isCompleted`.
   * *Resolution*: Mapped `completed` to `isCompleted` inside `GoalRepository` during reads.
4. **Tasks**:
   * *Mismatch*: Frontend sends status casing like `Todo`/`In Progress`/`Review`/`Done` instead of uppercase `TODO`/`IN_PROGRESS` etc. Frontend also sends a string array of label names (`labels: ["work"]`) instead of UUID array (`labelIds: ["uuid"]`).
   * *Resolution*: Integrated automatic status casing mapping in `TaskService`. Resolved string labels to database `TaskLabel` records (find-or-create) before task creation and map back `labels` objects to string array on read.

### C. Travel & Wishlist Module
1. **Trips**:
   * *Mismatch*: Frontend uses `name`, `spent`, `savings` and PascalCase status values (e.g. `Planning`, `Saving`) alongside `YYYY-MM-DD` date strings. Database uses `title`, `actualExpense`, `savedAmount`, uppercase status values, and requires ISO Datetime strings.
   * *Resolution*: Mapped fields, converted status casing, and integrated a Date transform helper in the Zod validator that pre-processes `YYYY-MM-DD` strings into ISO-8601 datetimes.
2. **Wishlist**:
   * *Mismatch*: Frontend sends `name`, `category`, `estimatedPrice`, `isPurchased`, `marketplaceLinks`, `offlineStore`. Database expects `title`, `storeType` (mapped from category), `targetPrice` (mapped from estimatedPrice), status, and lacks columns for links/store details.
   * *Resolution*: Mapped fields and serialized `marketplaceLinks`, `offlineStore`, and `notes` as JSON inside the `notes` column.

### D. Collaboration & Campaign Module
1. **Campaigns**:
   * *Mismatch*: Frontend campaigns include extra parameters (`priority`, `frequency`, `customDays`, `link`, `resubmissionPolicy`, `reminderEnabled`, `reminderTime1`, `reminderTime2`) which do not exist in the Prisma schema.
   * *Resolution*: Serialized the entire campaign object into the `name` column as JSON. Seed data was automatically added to ensure campaign popups function correctly.
2. **Testimonials**:
   * *Mismatch*: Frontend submits complex author profiles (`displayName`, `username`, `avatar`, `category`, `socialMedia`, `identityPreferences`) that are missing from the Prisma schema.
   * *Resolution*: Serialized the entire profile object into the `message` column as JSON.

---

## 3. UUID & Enum Audit Results

* **UUID Checks**: All endpoints requiring UUID validation (such as `accountId`, `projectId`, `labelIds`) are fully trace-checked. Client-side code does not generate client-side temporary UUIDs when sending inserts, preventing constraint violations on the database.
* **Enum Alignment**: Standardized all enum constraints between client-side types (`src/types/index.ts`) and backend Zod validators (`src/server/validators/*`), including `AccountType`, `DebtType`, `GoalCategory`, `TestimonialStatus`, `CampaignType`, `CampaignAudience`, and `TaskStatus`.

---

## 4. Architectural & Logging Improvements

1. **Date Transforming Validator**:
   * Built a custom `DateTransformSchema` in Zod that automatically converts date-only strings (`YYYY-MM-DD`) into ISO-8601 datetimes to fulfill database constraints without modifying the model.
2. **JSON Serialization Strategy**:
   * Rather than breaking database integrity or running risky schema changes on production, all extra fields are serialized/deserialized seamlessly using JSON strings inside existing text columns (`description`, `message`, `notes`, `name`).
3. **Zod Error Interceptor**:
   * Enhanced `handleError` inside `src/server/utils/error-handler.ts` to format `ZodError` details.
   * Added scrub logging to filter out passwords, pins, tokens, and credentials before writing request payloads to server logs.
   * Returns a clean `400 Bad Request` with field-by-field error mappings.
4. **GET-on-Mount Client Initialization**:
   * Added `useEffect` fetchers to all primary contexts (`FinanceContext`, `TasksContext`, `TravelContext`, `WishlistContext`, `CampaignContext`, `SocialContext`) to query GET endpoints on login, solving the empty-dashboard issue.
   * Synced local-only states (`weddingEvents`, `campaignAnalytics`, `userCampaignInteractions`, `userTestimonialStatuses`, `reminderLogs`) to `localStorage`.

---

## 5. Summary of Fixes Performed

* **Validators updated**: `finance.validator.ts`, `productivity.validator.ts`, `travel-wishlist.validator.ts`, `collaboration.validator.ts`.
* **Repositories updated**: `debt.repository.ts`, `holding.repository.ts`, `project.repository.ts`, `goal.repository.ts`, `trip.repository.ts`, `wishlist.repository.ts`, `campaign.repository.ts`, `testimonial.repository.ts`.
* **Services updated**: `task.service.ts`.
* **Utils updated**: `error-handler.ts`.
* **React Contexts updated**: `FinanceContext.tsx`, `TasksContext.tsx`, `TravelContext.tsx`, `WishlistContext.tsx`, `CampaignContext.tsx`, `SocialContext.tsx`.

No database schema changes were made. All CRUD operations compile and run successfully.
