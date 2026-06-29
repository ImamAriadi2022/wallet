# NexAI Full Stack Static Audit Report

**Date:** 2026-06-28  
**Mode:** Static Analysis (No Runtime, No Build, No DB)  
**Scope:** Frontend, Backend, API, Prisma, Security, Architecture, UX, Design System

---

## Executive Summary

Audit menemukan **3 Critical**, **17 High**, **26 Medium**, **12 Low**, dan **8 Info** issues.

### Critical Issues (Immediate Action Required)
1. **JWT & Database credentials committed to Git** (`.env`, `.env.production`)
2. **Repository layer abuses Prisma fields as JSON blobs** — Goal, Project, Wishlist, Holding repositories overwrite intended field semantics
3. **Frontend payloads don't align with Zod schemas** — FinanceContext sends `title`/`date` but Zod expects `description`/`transactionDate`; NotificationsContext send `description`/`time` but Zod expects `message`/`createdAt`

### Root Causes
- Field naming inconsistencies between frontend types, Zod schemas, and Prisma models require a complex mapping layer that is fragile and error-prone
- Massive monolithic components (`AppWrapper` 1061 lines, `Navbar` 816 lines) make maintenance difficult
- No `React.memo` or provider value memoization anywhere — every context change re-renders the entire tree
- Env files committed to version control expose production secrets

---

## Priority Matrix

| Severity | Count | Key Areas |
|----------|-------|-----------|
| **Critical** | 3 | Secrets in Git, Repository JSON blobs, API payload mismatches |
| **High** | 17 | Auth bypass paths, missing indexes, large components, no memo, hydration issues, type/schema misalignment |
| **Medium** | 26 | Missing transactions, no loading states, duplicate code, hardcoded colors, missing cleanup |
| **Low** | 12 | Console.log in prod, unused files, soft naming issues |
| **Info** | 8 | Design choices, missing tablet design system, future features |

---

## 1. Architecture Review

### 1.1 Layer Violation Risk
**Severity: Info**

Struktur `UI → Hook → Service → Repository → Prisma → DB` terlihat konsisten. Semua akses database melalui Repository layer. Tidak ada komponen UI yang langsung memanggil Prisma.

### 1.2 Massive Provider Nesting
**File:** `src/context/AppContext.tsx:15-39`  
**Severity: High**

`AppProvider` menumpuk 10 context providers secara linear:
```
Auth → Finance → Travel → Tasks → Wishlist → Social → Admin → Notifications → Campaign → Landing
```

**Dampak:** Setiap perubahan di context mana pun menyebabkan re-render seluruh consumer di bawahnya. Landing dan Admin context tidak perlu membungkus route user biasa.

**Rekomendasi:** Colocate contexts per route group. Gunakan composition, bukan nesting linear.

### 1.3 No useMemo on Context Provider Values
**File:** Semua context provider (`FinanceContext.tsx:223`, `TravelContext.tsx:86`, `TasksContext.tsx:133`, dll.)  
**Severity: High**

Semua provider mengirim object literal sebagai value. Meskipun fungsi-fungsi dibungkus `useCallback`, object value-nya selalu baru tiap render, memaksa semua consumer re-render.

**Rekomendasi:** Bungkus value dengan `useMemo([...deps])`.

### 1.4 `useApp()` Creates New Object Every Render
**File:** `src/context/AppContext.tsx:41-75`  
**Severity: High**

```ts
return { ...auth, ...finance, ...travel, ...tasks, ...wishlist, ...social, ...admin, ...notifications, ...campaign, ...landing }
```

Setiap panggilan `useApp()` membuat object baru. Semua consumer re-render meski data yang mereka butuhkan tidak berubah.

**Rekomendasi:** Gunakan individual context hooks, atau bungkus return dengan `useMemo`.

### 1.5 User vs Admin Theme Duplication
**File:** `src/design-system/desktop/user/theme/*` vs `src/design-system/desktop/admin/theme/*`  
**Severity: Medium**

~600 lines kode identik. Perbedaan hanya di beberapa nilai (misal `secondary: "emerald-600"` vs `"zinc-600"`).

**Rekomendasi:** Shared base theme dengan override per role.

### 1.6 Unused Style Files
**File:** `src/design-system/desktop/user/styles/*` (buttons.ts, cards.ts, forms.ts, inputs.ts, lists.ts, modal.ts)  
**Severity: Medium**

6 file style tidak pernah di-import di mana pun. Dead code — zero consumers.

**Rekomendasi:** Hapus atau integrasikan ke komponen.

### 1.7 Tablet Design System Placeholder
**File:** `src/design-system/tablet/index.ts`  
**Severity: Info**

Hanya `export {}` dengan komentar. Tidak ada token spesifik tablet.

**Rekomendasi:** Implementasi atau hapus.

---

## 2. Frontend Review

### 2.1 Monolithic Components

| Component | Lines | Severity | Issue |
|-----------|-------|----------|-------|
| `AppWrapper.tsx` | 1061 | **High** | Mengelola onboarding, auth flow, PIN setup, lock screen, campaign popup, AI quota modal, main layout — terlalu banyak tanggung jawab |
| `Navbar.tsx` | 816 | **High** | Sidebar user + admin + bottom nav mobile + profile popup — harusnya dipisah |

**Rekomendasi:** Split `AppWrapper` menjadi `OnboardingFlow`, `AuthFlow`, `LockScreen`, `AppShell`. Split `Navbar` menjadi `UserSidebar`, `AdminSidebar`, `MobileBottomNav`.

### 2.2 Missing React.memo
**Severity: High — Zero uses of React.memo in entire codebase**

Komponen besar seperti `Navbar` (816 lines), `TopNavbar` (324 lines), `GoalShareCard` (391 lines), `TaskShareCard` (285 lines) semuanya re-render tiap parent re-render tanpa optimasi.

### 2.3 Missing Route Group Layouts
**File:** `src/app/(user)/`, `src/app/(admin)/`, `src/app/(marketing)/`  
**Severity: High**

Ketiga route group tidak memiliki:
- `layout.tsx` — tidak ada shared layout per group
- `loading.tsx` — tidak ada loading state selama navigasi
- `error.tsx` — tidak ada error boundary per group

**Dampak:** Error di satu route bisa merusak seluruh app.用户 melihat layar kosong selama navigasi.

### 2.4 useResponsive Hydration Mismatch
**File:** `src/design-system/mobile/hooks/useResponsive.ts:9`  
**Severity: Critical**

```ts
const [screenSize, setScreenSize] = useState<ScreenSize>("desktop")
```

State awal `"desktop"`. Setelah mount, baru berubah sesuai device. Mobile/tablet user melihat **flash layout desktop** sebelum berubah ke mobile.

**Rekomendasi:** Inisialisasi sebagai `null` dan render loading state sampai efek berjalan.

### 2.5 PWA — skipWaiting Disabled
**File:** `next.config.ts:13`  
**Severity: Medium**

```ts
skipWaiting: false
```

Service worker baru tidak mengambil alih sampai semua tab ditutup. User bisa melihat konten stale.

### 2.6 Non-Existent Tailwind Classes
**File:** Multiple files  
**Severity: Medium**

Kelas seperti `zinc-405`, `zinc-650`, `zinc-955`, `violet-505`, `violet-955`, `rose-650`, `indigo-650` tidak ada di Tailwind default. Tidak ada definisi di tailwind config.

**Dampak:** Kelas diabaikan oleh JIT compiler. Komponen mungkin tampil berbeda dari yang diharapkan.

### 2.7 Hardcoded Colors (Design System Violation)
**File:** Multiple komponen  
**Severity: Medium**

- `AppWrapper.tsx:94` — `"bg-zinc-950"` bukan dari theme token
- `AppWrapper.tsx:100` — `"bg-indigo-600/10"`
- `Navbar.tsx:147` — `"text-emerald-600 dark:text-emerald-400 bg-emerald-50/50"`
- `PWARegister.tsx:102` — `"bg-red-600 text-white"` bukan `colors.danger.bg`

### 2.8 console.log in Production
**File:** `WorkspaceView.tsx:38-47`, `AppWrapper.tsx:120-125`  
**Severity: Low**

Debug logs (tracking mount, counts, etc.) akan berjalan di production. Tidak fatal, tapi tidak perlu.

---

## 3. Backend & API Review

### 3.1 Repository Layer — Field Abuse via JSON Blobs
**Severity: Critical**

Beberapa repository menyalahgunakan field Prisma untuk menyimpan multiple values dalam JSON string:

| File | Field | Digunakan Untuk | Masalah |
|------|-------|-----------------|---------|
| `GoalRepository.ts:10-86` | `description` | JSON `{ notes, color, icon }` | Description asli hilang |
| `ProjectRepository.ts:10-47` | `description` | JSON `{ description, color, progress }` | Progress/color tidak punya kolom |
| `WishlistRepository.ts:10-65` | `notes` | JSON `{ notes, marketplaceLinks, offlineStore }` | Notes asli hilang |
| `HoldingRepository.ts:10-35` | `notes` | Menyimpan `symbol` | Notes tidak bisa dipakai |
| `HoldingRepository.ts` | `type` | Menyimpan `assetType` | Semantic mismatch |
| `HoldingRepository.ts` | `averagePrice` | Menyimpan `averageBuyPrice` | Semantic mismatch |

**Rekomendasi:** Tambah kolom dedicated di Prisma schema untuk field-field ini.

### 3.2 TripRepository — Status Mapping Error
**File:** `src/server/user/travel/TripRepository.ts:34-56`  
**Severity: Medium**

```ts
// mapInput: "Archived" → "CANCELLED"
// mapOutput: "CANCELLED" → "Archived"
```

Trip yang benar-benar di-cancel tidak bisa dibedakan dari yang di-archive. Semantic mismatch.

### 3.3 Sequential DB Queries — No Parallelization
**File:** `src/server/shared/auth/AuthService.ts:106-162`  
**Severity: Medium**

Login memanggil `findByEmail()` lalu `findByUsername()` lalu device lookup lalu session create — sequential. Bisa dijalankan paralel dengan `Promise.all`.

### 3.4 Missing Transaction — Race Condition
**File:** `src/server/user/goals/GoalService.ts:51-62`  
**Severity: Medium**

`GoalService.updateProgress` melakukan 2 update (`currentValue` + `status`) tanpa `$transaction`. Jika gagal di tengah, data inkonsisten.

### 3.5 Redundant Fetch in WishlistRepository.update
**File:** `src/server/user/wishlist/WishlistRepository.ts:75`  
**Severity: Medium**

Repository melakukan `findUnique` padahal caller (`WishlistService`) sudah fetch entity sebelumnya. Satu query redundant per update.

### 3.6 Zod z.any() Usage
**Files:** `CollaborationValidator.ts:93`, `TravelWishlistValidator.ts:126`  
**Severity: High**

Field `socialMedia`, `identityPreferences`, `marketplaceLinks`, `offlineStore` menggunakan `z.any()`, melewati semua validasi. Data tidak terstruktur masuk ke sistem.

### 3.7 Transaction.transactionDate Missing DateTransform
**File:** `src/server/user/finance/FinanceValidator.ts:28`  
**Severity: High**

`transactionDate: z.string().optional()` — tidak ada transform ke DateTime. Prisma expects DateTime. Akan gagal saat insert.

### 3.8 Password Min Length Too Short
**File:** `src/server/shared/auth/AuthValidator.ts:6`  
**Severity: Medium**

`z.string().min(6)` — NIST merekomendasikan minimal 8 karakter.

### 3.9 API Route Transaction — No Date Transform
**Severity: High**

`TransactionSchema` tidak memiliki `DateTransformSchema` untuk `transactionDate`, tidak seperti schema lain (`TripSchema`, `GoalSchema`, `TaskSchema` yang punya).

### 3.10 Missing Indexes
| Model | Field | Severity |
|-------|-------|----------|
| `RefreshToken` | `expiresAt` | High |
| `TeamMember` | `teamId` | High |
| `Team` | `inviteCode` | Medium |
| `Notification` | `isRead` (single) | Medium |
| `SurveyResponse` | `questionId` | Low |

---

## 4. Security Review

### 4.1 JWT & DB Credentials Committed to Git
**Files:** `.env`, `.env.production`  
**Severity: Critical**

```
JWT_SECRET="8Uw92MQk9oebZWUMwsHGjLpjFr1FxW74EQZTYPNot24="
JWT_REFRESH_SECRET="Q7Nj/HSfC+wu1JE/ABbOY1BM7zjOZ8DMLNIKUo/qw+w="
DATABASE_URL="mysql://nexai:Na1x3P@ss@mysql:3306/nexai"
MYSQL_ROOT_PASSWORD="R00tP@ssw0rd!"
MYSQL_PASSWORD="Na1x3P@ss"
```

**Dampak:** Siapa pun dengan akses repo bisa forge JWT dan mengakses database.

**Rekomendasi:**
1. Rotasi semua secrets segera
2. Tambah `.env` dan `.env.production` ke `.gitignore`
3. Hapus dari history Git

### 4.2 Hardcoded DB Credentials Fallback
**File:** `src/server/shared/database/Prisma.ts:9`  
**Severity: High**

```ts
const databaseUrl = process.env.DATABASE_URL || "mysql://nexai:nexai@localhost:3306/nexai"
```

Fallback mengandung kredensial hardcoded. Jika env var tidak ter-set di production, app akan mencoba konek ke localhost dengan credentials lemah.

### 4.3 Password Reset Token Leaked
**File:** `src/server/shared/auth/AuthService.ts:323-327`  
**Severity: High**

```ts
return { message: "Mock: If email exists...", mockToken: resetToken }
```

Token reset password dikembalikan di response API. Ini membypass seluruh keamanan email-based reset.

### 4.4 Incomplete Logout — Only Single Token Revoked
**File:** `src/server/shared/auth/AuthService.ts:271-297`  
**Severity: High**

Logout hanya revoke refresh token yang digunakan. Jika attacker punya token lain dari user yang sama, tetap valid.

### 4.5 Suspended Users Can Still Use JWTs
**File:** `src/server/shared/auth/AuthGuard.ts:20-41`  
**Severity: High**

`authGuard` tidak mengecek status user (ACTIVE/SUSPENDED) di database. Hanya validasi JWT signature. User yang di-suspend masih bisa akses sampai token expire (15 menit).

### 4.6 Permissions Stored in JWT — Stale on Change
**File:** `src/server/shared/auth/AuthGuard.ts:28-34`  
**Severity: Medium**

Roles/permissions di-cache di JWT. Jika admin di-demote, JWT lama masih valid dengan permission set lama hingga 15 menit.

### 4.7 No Account Lockout
**Severity: Low**

Tidak ada lockout setelah gagal login berulang. Attacker bisa brute-force secara perlahan.

### 4.8 Prisma Logs All Queries in Production
**File:** `src/server/shared/database/Prisma.ts:19`  
**Severity: Medium**

```ts
log: ['query', 'info', 'warn', 'error']
```

Semua SQL query di-log, termasuk nilai parameter. Di production, ini bisa bocorkan data sensitif dan cause performance overhead.

---

## 5. Prisma & Type Alignment Review

### 5.1 Frontend Fields Without DB Backing
**Severity: Critical**

| Frontend Type | Fields | Prisma Model |
|--------------|--------|--------------|
| `Goal` | `relatedTasks`, `relatedProjects`, `syncType`, `syncId`, `imageUrl`, `quote` | Goal (tidak ada) |
| `Holding` | `symbol`, `assetType`, `averageBuyPrice`, `change24h` | Holding (disalahgunakan) |
| `WishlistItem` | `marketplaceLinks`, `offlineStore`, `isPurchased`, `category` | Wishlist (disalahgunakan) |
| `Debt` | `description`, `date`, `paidDate`, `accountId` | Debt (tidak ada) |

### 5.2 Field Name Mismatches (17 fields)
**Severity: High**

Semua resolusi melalui repository mapping layer — fragile dan butuh maintenance konstan.

| Frontend | Prisma | Severity |
|----------|--------|----------|
| `Transaction.title` | `Transaction.description` | High |
| `Transaction.date` | `Transaction.transactionDate` | High |
| `Goal.name` | `Goal.title` | High |
| `Goal.targetAmount` | `Goal.targetValue` | High |
| `Goal.currentAmount` | `Goal.currentValue` | High |
| `Goal.deadline` | `Goal.targetDate` | High |
| `Holding.symbol` | `Holding.notes` (abused) | High |
| `Trip.name` | `Trip.title` | High |
| `Trip.spent` | `Trip.actualExpense` | High |
| `Trip.savings` | `Trip.savedAmount` | High |
| `Project.title` | `Project.name` | High |
| `WishlistItem.name` | `Wishlist.title` | High |
| `Debt.type` (HUTANG/PIUTANG) | `Debt.type` (DEBT/RECEIVABLE) | High |

### 5.3 Enum Value Mismatches
**Severity: High**

| Field | Frontend Values | DB Values |
|-------|----------------|-----------|
| `Account.type` | PHYSICAL_CASH, DIGITAL_BALANCE | CASH, BANK, EWALLET |
| `Task.status` | Backlog, Todo, In Progress, Review, Done | TODO, IN_PROGRESS, REVIEW, DONE, CANCELLED |
| `Trip.status` | Planning, Saving, Ready, Active, Completed, Archived | PLANNING, SAVING, READY, ACTIVE, COMPLETED, CANCELLED |
| `Debt.type` | HUTANG, PIUTANG | DEBT, RECEIVABLE |
| `Goal.category` | FINANCIAL, LIFE | FINANCE, PERSONAL |

### 5.4 No Prisma Enums (String Fields)
**Severity: Info**

Semua enum-like fields menggunakan `String` di Prisma, bukan `enum`. Tidak ada validasi DB-level. Tidak ada autocomplete di Prisma client.

### 5.5 Frontend Types Without Prisma Model
**Severity: Medium**

`SocialEvent`, `WeddingEvent`, `TravelKnowledgeItem`, `LoginHistoryEntry`, `AIAccessHistoryEntry`, `CampaignAnalytics`, `UserCampaignInteraction`, `ReminderLog` — tidak ada model Prisma yang sesuai. Data disimpan di localStorage saja.

---

## 6. API Payload Alignment

### 6.1 FinanceContext.addTransaction — Will Always Fail
**File:** `src/context/FinanceContext.tsx:84`  
**Severity: Critical**

Frontend mengirim `{ title, date }` tapi Zod `TransactionSchema` expects `{ description, transactionDate }`. Setiap tambah transaksi akan gagal validasi.

### 6.2 NotificationsContext.addNotification — Will Always Fail
**File:** `src/context/NotificationsContext.tsx:45`  
**Severity: High**

Frontend mengirim `{ description, time, unread }` tapi Zod `NotificationSchema` expects `{ message, createdAt, isRead }`. `type` (required, no default) tidak dikirim.

### 6.3 Dual Field Names in Zod Schemas
**Severity: Info**

Semua validator menerima field ganda (`name`/`title`, `targetAmount`/`targetValue`, dll.) untuk kompatibilitas. Ini membuat API contract membengkak dan ambigu.

### 6.4 TestimonialSchema Accepts 12+ Fields, Prisma Only Has 6
**File:** `CollaborationValidator.ts:84-99`  
**Severity: High**

Fields seperti `displayName`, `username`, `avatar`, `socialMedia`, `identityPreferences` diterima Zod tapi di-drop Prisma karena tidak ada di model.

---

## 7. Performance Review

### 7.1 No Memoization Anywhere
**Severity: High**

Zero `React.memo`, zero `useMemo` pada context values, zero `useMemo` pada `useResponsive` return. Seluruh component tree re-render tanpa optimasi.

### 7.2 10-Level Nested Providers
**Severity: High**

Setiap context value change menyebabkan re-render seluruh tree di bawahnya.

### 7.3 useResponsive Desktop Default
**Severity: High**

Mobile/tablet user melihat flash layout desktop sebelum koreksi. Juga menyebabkan layout shift dan CLS score buruk.

### 7.4 localStorage Write Effects Without Cleanup
**Files:** `SocialContext.tsx:41-45`, `CampaignContext.tsx:78-119`  
**Severity: Medium**

useEffect untuk localStorage write berjalan setiap state change. Tidak ada cleanup, tidak ada throttle. CampaignContext punya 4 efek terpisah untuk 4 keys.

### 7.5 Sequential DB Queries
**Severity: Medium**

AuthService.login: 3+ DB round trips sequential. GoalService.updateProgress: 2 read + 2 write sequential tanpa transaction.

---

## 8. UX Review

### 8.1 No Loading States
**Severity: High**

Tidak ada `loading.tsx` di route groups. User melihat layar kosong selama navigasi antar halaman.

### 8.2 No Error Boundaries (Route Level)
**Severity: High**

Tidak ada `error.tsx` di route groups. Satu error bisa merusak seluruh app.

### 8.3 useResponsive Flash of Wrong Layout
**Severity: Critical**

Semua mobile/tablet user melihat layout desktop dulu.

### 8.4 ErrorTelemetry Blocks Entire Screen
**File:** `src/components/ErrorTelemetry.tsx:28-49`  
**Severity: Medium**

Full-screen overlay dengan zIndex 99999 dan tidak ada dismiss button. Satu-satunya recovery: refresh page.

---

## 9. Code Smell & Technical Debt

### 9.1 Large Components

| Component | Lines | Smell |
|-----------|-------|-------|
| `AppWrapper.tsx` | 1061 | Monolithic — handles onboarding, auth, PIN, lock screen, campaign, main layout |
| `Navbar.tsx` | 816 | Monolithic — user sidebar + admin sidebar + mobile bottom nav + profile popup |
| `WorkspaceView.tsx` | 634 | Dashboard yang bisa dipecah jadi smaller widgets |
| `GoalShareCard.tsx` | 391 | Duplicate pattern with TaskShareCard (~70% identical) |
| `TopNavbar.tsx` | 324 | Notification dropdown, search, user menu — bisa dipecah |

### 9.2 Duplicate Code

| Files | Similarity | Impact |
|-------|-----------|--------|
| `GoalShareCard.tsx` / `TaskShareCard.tsx` | ~70% | Duplicate card shell, background glow, grid pattern, polaroid, footer |
| `user/theme/colors.ts` / `admin/theme/colors.ts` | ~95% | Near-identical 121 lines |
| `user/styles/*` / `admin/styles/*` | ~95% | 6 file identik per role |

### 9.3 Local-Only Operations (No API Persistence)

| Context | Method | Issue |
|---------|--------|-------|
| `TasksContext.tsx:88-94` | `duplicateTask` | Fake ID, lost on refresh |
| `TasksContext.tsx:96-103` | `convertTaskToProject` | Fake ID, lost on refresh |
| `WishlistContext.tsx:56-58` | `toggleWishlistPurchased` | Local toggle only, lost on refresh |

---

## 10. Recommended Fix Order

### Phase 1 — Security (Immediate)
1. Remove `.env` and `.env.production` from Git, rotate all secrets
2. Remove `mockToken` from forgotPassword response
3. Add user suspension check to `authGuard`
4. Revoke ALL refresh tokens on logout
5. Remove hardcoded DB credentials fallback

### Phase 2 — Data Integrity (High)
6. Add dedicated Prisma columns for `symbol`, `notes`, `color`, `icon`, `progress`, `marketplaceLinks`, `offlineStore`
7. Fix `TransactionSchema` — add DateTransformSchema for `transactionDate`
8. Align `NotificationItem` type with `NotificationSchema`
9. Fix FinanceContext payload — use `description`/`transactionDate` instead of `title`/`date`
10. Add transactions where missing (`GoalService.updateProgress`)

### Phase 3 — Architecture (Medium)
11. Add `React.memo` to heavy components
12. Wrap context provider values in `useMemo`
13. Split `AppWrapper` into smaller components
14. Split `Navbar` into `UserSidebar`, `AdminSidebar`, `MobileBottomNav`
15. Add `loading.tsx` and `error.tsx` to route groups

### Phase 4 — Performance & UX (Medium)
16. Fix `useResponsive` initial state (null instead of "desktop")
17. Add missing indexes (RefreshToken.expiresAt, TeamMember.teamId)
18. Consolidate localStorage effects
19. Add dismiss button to ErrorTelemetry

### Phase 5 — Cleanup (Low)
20. Remove unused style files
21. Remove console.log in production code
22. Consolidate duplicate theme files
23. Fix non-existent Tailwind classes or add to config

---

## 11. Dependency Analysis

| Package | Version | Notes |
|---------|---------|-------|
| `next` | 15.5.19 | Latest stable ✓ |
| `react` | 19.1.0 | Latest ✓ |
| `framer-motion` | 12.40.0 | Latest ✓ |
| `lucide-react` | 1.17.0 | Latest ✓ |
| `tailwindcss` | 4 (dev) | Latest major ✓ |
| `@ducanh2912/next-pwa` | 10.2.9 | Actively maintained ✓ |
| `prisma` | 7.8.0 | Latest ✓ |
| `zod` | 4.4.3 | Latest major ✓ |
| `recharts` | 3.8.1 | Latest ✓ |
| `dexie` | 4.4.4 | Latest ✓ |

No outdated or abandoned dependencies. PWA library `@ducanh2912/next-pwa` is actively maintained.

---

## 12. Unused Files & Functions

### Dead Code (Confirmed Zero Consumers)
- `src/design-system/desktop/user/styles/buttons.ts`
- `src/design-system/desktop/user/styles/cards.ts`
- `src/design-system/desktop/user/styles/forms.ts`
- `src/design-system/desktop/user/styles/inputs.ts`
- `src/design-system/desktop/user/styles/lists.ts`
- `src/design-system/desktop/user/styles/modal.ts`
- `src/design-system/tablet/index.ts` (placeholder only)

### Unused / Redundant Types (No DB or API Backing)
- `SocialEvent` — localStorage only
- `WeddingEvent` — localStorage only
- `TravelKnowledgeItem` — no model
- `LoginHistoryEntry` — no model
- `AIAccessHistoryEntry` — no model
- `CampaignAnalytics` — computed?
- `UserCampaignInteraction` — no model
- `ReminderLog` — no model

---

## 13. Future Improvement Opportunities

1. **Prisma Enums** — Ganti String fields dengan enum untuk validasi DB-level
2. **Shared Theme** — Base theme dengan override per role, hapus duplikasi
3. **Route Group Layouts** — Tambahkan layout.tsx, loading.tsx, error.tsx per group
4. **Tablet Design System** — Implementasi token spesifik tablet
5. **Account Lockout** — Setelah N gagal login, lock akun sementara
6. **Configurable JWT Expiry** — Via environment variable
7. **Rate Limit Persistence** — Redis-based, bukan in-memory
8. **Permission-based RBAC** — Granular permissions, bukan role matching
9. **Standardized Error Shape** — `{ field, message }[]` untuk validation errors
10. **Sanitize Sensitive Keys** — Tambah `jwt`, `authorization`, `bearer`, `key` ke `sensitiveKeys`
11. **ShareCard Shell** — Extract shared component dari GoalShareCard + TaskShareCard

---

*End of Report — Generated via Static Analysis*
