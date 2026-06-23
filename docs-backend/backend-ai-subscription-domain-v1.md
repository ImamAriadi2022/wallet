# Backend AI & Subscription Domain v1.0 — NEXAI OS

## Domain Overview

AI & Subscription Domain mengelola subscription plans (Plan), user subscriptions (Subscription), discount coupons (Coupon), invoicing (Invoice), AI quota management (AIQuota, AIUsage), AI feedback (AIFeedback), prompt registry (PromptRegistry), serta feature access control dan mock AI execution.

---

## Entity Diagram

```
User (1) ──→ (1) Subscription
User (1) ──→ (1) AIQuota
User (1) ──→ (N) AIUsage
User (1) ──→ (N) AIFeedback
User (1) ──→ (N) Invoice

Plan (1) ──→ (N) Subscription
Subscription (1) ──→ (N) Invoice
Coupon (N) ──→ (N) Subscription (via Invoice)
```

---

## Business Rules

### Plan
- Setiap Plan memiliki name dan slug unik.
- Slug digunakan untuk URL-friendly plan lookup.
- isActive flag untuk soft-disable plan (tidak bisa dipilih user baru).
- Menyimpan quota limits: maxTeams, maxProjects, maxGoals, maxTrips, maxWishlist, dailyAIQuota.

### Subscription
- Satu user hanya memiliki satu subscription aktif (userId unique).
- Status lifecycle: ACTIVE → EXPIRED | CANCELLED.
- expiresAt menentukan kapan subscription berakhir.
- isLifetime flag untuk subscription seumur hidup (expiresAt = null).

### Coupon
- code unik untuk redeem coupon.
- Type: PERCENTAGE (persentase diskon) atau FIXED (nominal tetap).
- Max usage: maxUsage (total redeem limit) + usedCount (counter).
- isActive flag untuk enable/disable.
- Validasi: cek isActive, dalam date range (startDate/endDate), belum melebihi maxUsage.

### Invoice
- invoiceNumber unik, auto-generated format: `INV-YYYYMMDD-XXXXX`.
- Status lifecycle: PENDING → PAID | FAILED | CANCELLED.
- paymentMethod default MANUAL (placeholder untuk payment gateway).
- Relasi ke Subscription dan User.

### AIQuota
- Satu user memiliki satu AIQuota (userId unique).
- dailyLimit default 3 untuk free user.
- usedToday counter untuk tracking pemakaian harian.
- lastResetDate untuk auto-reset quota harian.

### AIUsage
- Mencatat setiap request AI: feature, promptType, inputLength, outputLength, tokens.
- Relasi ke User untuk ownership.
- Digunakan untuk analytics admin.

### AIFeedback
- Menyimpan originalPrompt, originalResponse, editedResponse.
- rating opsional (1-5).
- Digunakan untuk AI improvement loop (feedback → fine-tuning).

### PromptRegistry
- Admin-managed prompt templates.
- name unik per prompt.
- versioning support dengan version field.
- isActive flag per feature.

### Feature Access
- getUserPlanLimits: membaca plan limits dari subscription aktif user.
- canCreateTeam: cek jumlah team ownership vs maxTeams.
- canUseAI: cek daily AI quota availability.

### AI Execution (Mock)
- Mock execution: tidak ada real AI provider integration.
- checkQuota sebelum eksekusi.
- consumeQuota increment after execution.
- Mencatat AIUsage record.
- Mengembalikan response simulasi + remainingQuota.

---

## API Documentation

Semua endpoint wajib **Auth Guard (Bearer JWT)**. Admin endpoints memerlukan **Admin Guard**.

### Plans (User)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/subscription/plans` | List active plans | User |

### Subscription (User)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/subscription` | Get my subscription | User |
| POST | `/api/subscription/upgrade` | Upgrade/downgrade plan (with coupon) | User |
| GET | `/api/subscription/invoices` | List my invoices | User |
| POST | `/api/subscription/checkout` | Initiate checkout (placeholder) | User |
| POST | `/api/subscription/coupon/validate` | Validate coupon code | User |

### AI (User)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/ai/execute` | Execute AI (mock) | User |
| POST | `/api/ai/feedback` | Submit AI feedback | User |

### Admin — Plans

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/plans` | List all plans | Admin |
| POST | `/api/admin/plans` | Create plan | Admin |
| GET | `/api/admin/plans/:id` | Get plan detail | Admin |
| PUT | `/api/admin/plans/:id` | Update plan | Admin |
| DELETE | `/api/admin/plans/:id` | Delete plan | Admin |

### Admin — Coupons

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/coupons` | List all coupons | Admin |
| POST | `/api/admin/coupons` | Create coupon | Admin |
| GET | `/api/admin/coupons/:id` | Get coupon detail | Admin |
| PUT | `/api/admin/coupons/:id` | Update coupon | Admin |
| DELETE | `/api/admin/coupons/:id` | Delete coupon | Admin |

### Admin — Subscriptions & Usage

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/subscriptions` | List all subscriptions (with user) | Admin |
| GET | `/api/admin/ai-usage` | List all AI usage (with user) | Admin |

### Admin — Prompt Registry

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/prompt-registry` | List all prompts | Admin |
| POST | `/api/admin/prompt-registry` | Create prompt | Admin |
| GET | `/api/admin/prompt-registry/:id` | Get prompt detail | Admin |
| PUT | `/api/admin/prompt-registry/:id` | Update prompt | Admin |
| DELETE | `/api/admin/prompt-registry/:id` | Delete prompt | Admin |

### Admin — Analytics

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/ai-analytics` | AI + Subscription analytics | Admin |

---

## Subscription Upgrade Flow

```
POST /api/subscription/upgrade
Payload: { planId, couponCode? }

1. Validasi planId exists & isActive
2. Jika couponCode diberikan:
   a. Validasi coupon (isActive, date range, maxUsage)
   b. Hitung diskon berdasarkan tipe (PERCENTAGE / FIXED)
3. Prisma $transaction:
   a. Update Subscription.planId = new plan
   b. Create Invoice (amount after discount, status PENDING)
   c. Increment coupon.usedCount jika pakai kupon
```

## AI Execution Flow

```
POST /api/ai/execute
Payload: { feature, prompt, promptType, options? }

1. checkQuota: cek usedToday < dailyLimit
2. Jika quota habis → return 429 (rate limited)
3. Mock execution: generate response simulasi
4. consumeQuota: increment usedToday + update lastResetDate
5. Catat AIUsage (feature, promptType, inputLength, outputLength, tokens)
6. Return { response, remainingQuota, usageId }
```

## Coupon Validation Flow

```
POST /api/subscription/coupon/validate
Payload: { code, planId }

1. Cari Coupon by code
2. Validasi: isActive, dalam date range (startDate <= now <= endDate)
3. Validasi: usedCount < maxUsage
4. Hitung discounted amount berdasarkan plan price + coupon type
5. Return coupon info + discountedAmount
```

---

## Repository Architecture

| Repository | Methods |
|------------|---------|
| PlanRepository | findAllActive, findByName, findBySlug |
| SubscriptionRepository | findByUserId, findAllWithUser |
| CouponRepository | findByCode, findAll |
| InvoiceRepository | findByUserId, findAllWithUserAndSubscription |
| AIQuotaRepository | findByUserId, upsert (getOrCreate) |
| AIUsageRepository | findByUserId, getTotalByFeature, findAllWithUser |
| AIFeedbackRepository | findByUserId |
| PromptRegistryRepository | findActiveByName, findAll |

---

## Service Architecture

| Service | Key Methods |
|---------|-------------|
| PlanService | getAll (optionally active only), getById, create, update, delete |
| SubscriptionService | getByUserId, upgrade (Plan + Coupon + Invoice in $transaction) |
| CouponService | getAll, getById, create, update, delete, validate (code + planId) |
| InvoiceService | getByUserId, getAll, createInvoice (auto invoiceNumber) |
| AIQuotaService | getOrCreateQuota (upsert default), checkQuota (usedToday < dailyLimit), consumeQuota (increment), resetQuotaIfNeeded (daily reset) |
| AIUsageService | getByUserId, getAllWithUser, create |
| AIFeedbackService | getByUserId, create |
| PromptRegistryService | getAll, getById, create, update, delete, getActiveByFeature |
| FeatureAccessService | getUserPlanLimits, canUseAI, canCreateTeam, canCreateTrip, canCreateProject |
| AIExecutionService | execute (mock + quota check + usage tracking) |
| AdminAnalyticsService | getAnalytics (AI + subscription aggregates) |

---

## Validation Rules

| Schema | Key Validations |
|--------|----------------|
| PlanSchema | name required (1-100), slug required, price decimal min 0, quotas int min 0, isActive optional |
| PlanUpdateSchema | All fields optional |
| SubscriptionUpgradeSchema | planId uuid required, couponCode string optional |
| CouponSchema | code required (1-50), type enum (PERCENTAGE/FIXED), amount decimal, maxUsage int min 1, isActive optional |
| CouponUpdateSchema | All fields optional |
| CouponValidateSchema | code required, planId required |
| AIExecutionSchema | feature required, prompt required min 1, promptType enum (CHAT/CODE_GENERATION/IMAGE_GENERATION/ANALYSIS/SUMMARIZATION/OTHER), options optional |
| AIFeedbackSchema | aiUsageId uuid required, originalPrompt required, originalResponse required, editedResponse optional, rating int 1-5 optional |
| PromptRegistrySchema | name required (1-100), prompt required, feature required, version int min 1, isActive optional |
| PromptRegistryUpdateSchema | All fields optional |

---

## File Structure

```
src/server/
  repositories/
    plan.repository.ts
    subscription.repository.ts
    coupon.repository.ts
    invoice.repository.ts
    ai-quota.repository.ts
    ai-usage.repository.ts
    ai-feedback.repository.ts
    prompt-registry.repository.ts
  services/
    plan.service.ts
    subscription.service.ts
    coupon.service.ts
    invoice.service.ts
    ai-quota.service.ts
    ai-usage.service.ts
    ai-feedback.service.ts
    prompt-registry.service.ts
    feature-access.service.ts
    ai-execution.service.ts
    admin-analytics.service.ts
  validators/
    ai-subscription.validator.ts
src/app/api/
  subscription/plans/route.ts (GET)
  subscription/route.ts (GET)
  subscription/upgrade/route.ts (POST)
  subscription/invoices/route.ts (GET)
  subscription/checkout/route.ts (POST)
  subscription/coupon/validate/route.ts (POST)
  ai/execute/route.ts (POST)
  ai/feedback/route.ts (POST)
  admin/plans/route.ts (GET, POST)
  admin/plans/[id]/route.ts (GET, PUT, DELETE)
  admin/coupons/route.ts (GET, POST)
  admin/coupons/[id]/route.ts (GET, PUT, DELETE)
  admin/subscriptions/route.ts (GET)
  admin/ai-usage/route.ts (GET)
  admin/prompt-registry/route.ts (GET, POST)
  admin/prompt-registry/[id]/route.ts (GET, PUT, DELETE)
  admin/ai-analytics/route.ts (GET)
```

---

## Auth Rules

| Role | Access |
|------|--------|
| **User (authenticated)** | View plans, manage own subscription, use AI (mock), submit AI feedback, view own invoices |
| **Admin** | Full CRUD on plans, coupons, prompt registry; view all subscriptions, AI usage, AI analytics |

Auth enforcement via `authGuard(req)` (JWT Bearer) + `adminGuard(user)` for admin-only endpoints.

---

## Future Integrations

- Real AI provider integration (OpenAI, Gemini, Claude, etc.)
- Payment gateway integration (Midtrans, Xendit, Stripe)
- Webhook handling for payment status callbacks
- Automated daily quota reset via cron job
- AI usage billing (per-token pricing)
- Prompt template variables and dynamic injection
- Subscription auto-renewal with grace period
- Team plan (shared subscription across team members)
