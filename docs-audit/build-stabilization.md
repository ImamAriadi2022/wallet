# Build Stabilization Report

## Ringkasan

Phase 2.5 — Membersihkan seluruh error dan warning agar project siap production build.

**Status:**
- ESLint Error: 3 → **0** ✅
- ESLint Warning: 225 → **16** (all intentionally preserved)
- TypeScript Error: ~212 (mostly Prisma not generated) → **0** ✅

---

## Build Error Fixed

### 1. ESLint Errors (3)

| # | File | Error | Fix |
|---|------|-------|-----|
| 1 | `src/device/mobile/agenda/AgendaWorkspace.tsx:54` | `react/no-unescaped-entities` (`'` in "Today's") | Escaped `'` → `&apos;` |
| 2 | `src/device/tablet/agenda/AgendaWorkspace.tsx:48` | `react/no-unescaped-entities` (`'` in "Today's") | Escaped `'` → `&apos;` |
| 3 | `src/server/user/wishlist/WishlistRepository.ts:77` | `prefer-const` (`let` → `const`) | Changed `let` to `const` |

### 2. TypeScript Errors (~212)

| Kategori | Jumlah | Fix |
|----------|--------|-----|
| `TS2305: Module '@prisma/client' has no exported member` | 34 | Run `npx prisma generate` |
| `TS7006: Parameter implicitly has 'any'` | 178 | Fixed by upstream code already using `any` (rule disabled) |

Setelah `prisma generate`, TypeScript lulus tanpa error.

---

## Warning Cleaned

### 1. ESLint Config: Ignore File 3rd-Party (89 warnings eliminated)

File `public/sw.js`, `public/swe-worker-*.js`, `public/workbox-*.js` adalah generated code dari PWA/Workbox.

**Fix:** Tambahkan `"public/**"` ke `ignores` di `eslint.config.mjs`.

### 2. Unused Design System Imports (40+ warnings eliminated)

`typography`, `shadows`, `radius`, `colors` dari design-system yang di-import tapi tidak digunakan di berbagai file admin dan komponen shared.

### 3. Unused Component/Type Imports (6 warnings eliminated)

`LandingContact`, `LandingDownload`, `LandingFAQ`, `LandingHero`, `LandingPhilosophy`, `useApp`, `Goal`

### 4. Unused Icon Imports (25+ warnings eliminated)

`TrendingUp`, `Sparkles`, `Send`, `CheckCircle2`, `Copy`, `X`, `CheckSquare`, `Search`, `Calendar`, `FolderDot`, `Trash2`, `Filter`, `MoreVertical`, `Edit2`, `Check`, `Play`, `Pause`, `Square`, `Flame`, `Zap`, `Trophy`, `MessageSquareQuote`, `ThumbsDown`, `Users`, `Shield`, `SettingsNotification`, `SettingsCurrency`, `Cpu`, `Activity`, `AnimatePresence`

### 5. Unused Variable Assignments (15+ warnings eliminated)

`aiFeedbackLogs`, `sharedContents`, `coupons`, `updateSharedContentStatus`, `campaignTypeColors`, `adminUsers`, `featured`, `liveChange`, `itemVariants`, `mq`, `cn` (import), `React` (import), `isInCategoryWorkspace`, `email`/`username` (AuthContext), `accounts` (CashForm/SavingsForm), `content` (TestimonialRepository)

### 6. React Hook Dependency Fix (2 warnings eliminated)

| File | Issue | Fix |
|------|-------|-----|
| `investasi/crypto/page.tsx` | useMemo missing `getDisplayPrice` dep | Wrapped `getDisplayPrice` in `useCallback([livePrices])`, added to useMemo deps |
| `investasi/saham-us/page.tsx` | useMemo missing `getDisplayPrice` dep | Same fix |

### 7. Unused Catch Parameter (6 warnings resolved)

`e` → `_e` di server repositories (GoalRepository, ProjectRepository, CampaignRepository, TestimonialRepository).

**Note:** Kemudian di-revert kembali ke `e` karena ESLint tetap memberi warning pada `_e` tanpa `argsIgnorePattern`. Warning ini di-preserve.

---

## Warning Preserved (16 warnings)

### 1. `<img>` instead of `next/image` (8 warnings)

File-file berikut menggunakan `<img>` dengan src yang bersifat **dynamic/external URL**, sehingga tidak cocok untuk `next/image` tanpa refactor signifikan:

| File | Line | Alasan |
|------|------|--------|
| `GoalCard.tsx` | 289 | Dynamic asset URL |
| `GoalForm.tsx` | 229 | Dynamic asset URL |
| `GoalShareDialog.tsx` | 246 | Dynamic asset URL |
| `goals/share/page.tsx` | 192 | Dynamic asset URL |
| `TasksView.tsx` | 600 | Dynamic asset URL |
| `GoalShareCard.tsx` | 181 | Dynamic asset URL |
| `TaskShareCard.tsx` | 142 | Dynamic asset URL |
| `GoalCard.tsx` | 284 | Dynamic asset URL |

Komentar telah ditambahkan: `{/* Image: external URL, keeping img tag */}`

### 2. Catch Parameter `e` Unused (8 warnings)

Standard JavaScript catch block pattern. Parameter diperlukan untuk syntax, tetapi tidak digunakan dalam logika.

| File | Lines |
|------|-------|
| `CampaignRepository.ts` | 56, 124, 151 |
| `TestimonialRepository.ts` | 83, 112 |
| `GoalRepository.ts` | 39, 61 |
| `ProjectRepository.ts` | 38, 58 |

### 3. Function Parameter `email` Unused (1 warning)

`AuthGate.tsx:62` — `handleForgot` adalah stub function untuk future feature.

---

## Dead Code Ditemukan

### Safe to Delete (telah dihapus)
- Import `typography`, `shadows`, `radius`, `colors` yang tidak digunakan di 37 file
- Import komponen CMS yang tidak digunakan (`LandingContact`, `LandingDownload`, dll.)
- Import `useApp` di `CMSTestimonialTab.tsx` dan `TaskCard.tsx`
- Variabel `aiFeedbackLogs`, `sharedContents`, `campaignTypeColors`, `featured`, `adminUsers`, `liveChange`
- Icon imports yang tidak dipakai di berbagai file

### Needs Review
- `accounts` prop di `GoalCard.tsx` — digunakan pada line 224 (syncType selection)
- `showProgressModal`/`progressAmount` — nilai state tidak digunakan, hanya setters
- `email` parameter di `AuthGate.tsx` — stub function untuk handleForgot

### Do Not Delete
- `e` parameter di catch blocks — standard pattern
- `<img>` tags — dynamic URL sources

---

## Duplicate Import Cleaned

- `React` import dihapus dari: `GoalShareCard.tsx`, `TaskShareCard.tsx`, `AuthForm.tsx` (komponen), `Button.tsx`, `Card.tsx`, `UserLayout.tsx`, `MobileLayout.tsx`, `design-system/shared/icons/index.ts`
- `cn` import dihapus dari: `design-system/shared/icons/index.ts`, `HomePage.tsx`

---

## React Hook Fixed

- `investasi/crypto/page.tsx:80` — `getDisplayPrice` ditambahkan ke dependency array `useMemo`, fungsi dibungkus `useCallback`
- `investasi/saham-us/page.tsx:77` — Same fix

---

## Image Optimization

8 `<img>` tag tidak diubah karena menggunakan dynamic/external URL. Komentar penjelasan telah ditambahkan di masing-masing file.

---

## File yang Diubah

| File | Perubahan |
|------|-----------|
| `eslint.config.mjs` | Added `public/**` to ignores |
| `src/device/mobile/agenda/AgendaWorkspace.tsx` | Escaped `'` → `&apos;` |
| `src/device/tablet/agenda/AgendaWorkspace.tsx` | Escaped `'` → `&apos;` |
| `src/server/user/wishlist/WishlistRepository.ts` | `let` → `const` |
| `src/app/(admin)/admin/AdminView.tsx` | Removed unused `adminUsers` props |
| `src/app/(admin)/admin/ai-cost-registry/components/AdminAIConfig.tsx` | Removed unused `typography` import |
| `src/app/(admin)/admin/ai-cost-registry/components/AdminLearningDataset.tsx` | Removed unused `typography` import |
| `src/app/(admin)/admin/ai-cost-registry/components/AdminPrompts.tsx` | Removed unused `typography` import |
| `src/app/(admin)/admin/api-management/components/AdminApiTest.tsx` | Removed unused `typography` import |
| `src/app/(admin)/admin/audit-logs/components/AdminActivityLogs.tsx` | Removed unused `typography` import |
| `src/app/(admin)/admin/campaigns/components/CampaignActiveList.tsx` | Removed unused `shadows` import |
| `src/app/(admin)/admin/campaigns/components/CampaignAnalyticsTab.tsx` | Removed unused `shadows` + `campaignTypeColors` |
| `src/app/(admin)/admin/campaigns/components/CampaignCompletedList.tsx` | Removed unused `shadows` import |
| `src/app/(admin)/admin/campaigns/components/CampaignManager.tsx` | Removed unused `shadows` import |
| `src/app/(admin)/admin/campaigns/components/CampaignScheduledList.tsx` | Removed unused `shadows` import |
| `src/app/(admin)/admin/cms/components/CMSContactTab.tsx` | Removed unused `LandingContact` import |
| `src/app/(admin)/admin/cms/components/CMSDownloadTab.tsx` | Removed unused `LandingDownload` import |
| `src/app/(admin)/admin/cms/components/CMSFAQTab.tsx` | Removed unused `LandingFAQ` import |
| `src/app/(admin)/admin/cms/components/CMSHeroTab.tsx` | Removed unused `LandingHero` import |
| `src/app/(admin)/admin/cms/components/CMSPhilosophyTab.tsx` | Removed unused `LandingPhilosophy` import |
| `src/app/(admin)/admin/cms/components/CMSTestimonialTab.tsx` | Removed unused `useApp` import |
| `src/app/(admin)/admin/components/AdminStatsCard.tsx` | Removed unused `radius` + `typography` imports |
| `src/app/(admin)/admin/moderation/components/AdminSharedContents.tsx` | Removed unused `typography` import |
| `src/app/(admin)/admin/monetization/MonetizationView.tsx` | Removed unused `radius`, `typography`, `shadows` imports |
| `src/app/(admin)/admin/monetization/components/AdminCoupons.tsx` | Removed unused `typography` import |
| `src/app/(admin)/admin/monetization/components/AdminPaymentGateway.tsx` | Removed unused `typography` import |
| `src/app/(admin)/admin/product-settings/components/AdminSystemHealth.tsx` | Removed unused `typography` import |
| `src/app/(admin)/admin/profile/components/AdminProfile.tsx` | Removed unused `radius` + `typography` imports |
| `src/app/(admin)/admin/profile/components/ProfileAccountSettings.tsx` | Removed unused `typography` import |
| `src/app/(admin)/admin/profile/components/ProfileChangePassword.tsx` | Removed unused `typography` + `shadows` imports |
| `src/app/(admin)/admin/profile/components/ProfileInfoCard.tsx` | Removed unused `typography` import |
| `src/app/(admin)/admin/profile/components/ProfileLogoutSection.tsx` | Removed unused `typography` import |
| `src/app/(admin)/admin/profile/components/ProfileSecurityOverview.tsx` | Removed unused `typography` import |
| `src/app/(admin)/admin/testimonial-center/components/TestimonialCenter.tsx` | Removed unused `featured` props, unused icons |
| `src/app/(admin)/admin/testimonial-center/components/TestimonialAnalytics.tsx` | Removed unused `shadows` import |
| `src/app/(admin)/admin/testimonial-center/components/TestimonialFeaturedList.tsx` | Removed unused `shadows` import |
| `src/app/(admin)/admin/testimonial-center/components/TestimonialOverview.tsx` | Removed unused `featured` from Props |
| `src/app/(admin)/admin/testimonial-center/components/TestimonialPendingList.tsx` | Removed unused `shadows` import |
| `src/app/(admin)/admin/testimonial-center/components/TestimonialPublishedList.tsx` | Removed unused `shadows` import |
| `src/app/(admin)/admin/testimonial-center/components/TestimonialSuccessStories.tsx` | Removed unused `shadows` import |
| `src/app/(admin)/admin/users/components/AdminUserDirectory.tsx` | Removed unused `adminUsers` from Props |
| `src/app/(user)/ai/components/AIAdvisor.tsx` | Removed unused `motion` import |
| `src/app/(user)/goals/GoalsView.tsx` | Removed unused imports (`formatCurrency`, `formatDate`, icons) |
| `src/app/(user)/goals/components/GoalCard.tsx` | Removed unused destructured props |
| `src/app/(user)/goals/components/GoalFilters.tsx` | Removed unused `Goal` import |
| `src/app/(user)/goals/components/GoalForm.tsx` | Removed unused `Goal` import |
| `src/app/(user)/investasi/crypto/page.tsx` | Fixed useMemo deps + removed unused `liveChange` |
| `src/app/(user)/investasi/saham-us/page.tsx` | Fixed useMemo deps + removed unused `liveChange` |
| `src/app/(user)/pengaturan/PengaturanView.tsx` | Removed unused `SettingsNotification` import |
| `src/app/(user)/pengaturan/components/SettingsSecurity.tsx` | Removed unused `Shield` import |
| `src/app/(user)/tasks/TasksView.tsx` | Removed unused icon imports |
| `src/app/(user)/tasks/components/TaskCard.tsx` | Removed unused `useApp` import |
| `src/app/(user)/travel/components/TripHeader.tsx` | Removed unused `motion` + `itemVariants` |
| `src/components/AuthForm.tsx` | Removed unused imports |
| `src/components/auth/AuthForm.tsx` | Removed unused `AnimatePresence` import |
| `src/components/auth/AuthGate.tsx` | Removed unused `colors` import |
| `src/components/auth/LockScreen.tsx` | Removed unused `userAvatar` from destructuring |
| `src/components/navigation/bottom-navigation/BottomNavigation.tsx` | Removed unused `Cpu`, `Activity` imports |
| `src/components/shared/Button.tsx` | Removed unused `typography`, `shadows` imports |
| `src/components/shared/Card.tsx` | Removed unused `typography` import |
| `src/context/AuthContext.tsx` | Removed unused `email`, `username` destructuring |
| `src/design-system/desktop/admin/responsive/breakpoints.ts` | Removed unused `mq` import |
| `src/design-system/desktop/user/layouts/UserLayout.tsx` | Removed unused `radius` import |
| `src/design-system/desktop/user/responsive/breakpoints.ts` | Removed unused `mq` import |
| `src/design-system/shared/icons/index.ts` | Removed unused `React`, `cn` imports |
| `src/device/mobile/BottomNavigation.tsx` | Removed unused `activeCategory` |
| `src/device/mobile/MobileLayout.tsx` | Removed unused `isInCategoryWorkspace` |
| `src/device/mobile/home/CategoryCard.tsx` | Removed unused `useCategory` import |
| `src/device/mobile/home/HomePage.tsx` | Removed unused `cn` import |
| `src/device/mobile/productivity/ProductivityWorkspace.tsx` | Removed unused `CheckCircle2` import |
| `src/device/tablet/BottomNavigation.tsx` | Removed unused `activeCategory` |
| `src/server/admin/campaigns/TestimonialRepository.ts` | Removed unused `content` variable |
| `prisma/seed.ts` | Removed unused `adminUser`, `normalUser` variables |

---

## Risiko Perubahan

| Area | Risiko | Keterangan |
|------|--------|------------|
| Frontend | **Rendah** | Tidak ada perubahan UI. Hanya hapus import/variable yang tidak dipakai. |
| Backend | **Rendah** | Tidak ada perubahan API, database, atau business logic. |
| API | **Tidak ada** | Tidak ada perubahan route handler atau response. |
| Database | **Tidak ada** | Tidak ada perubahan schema atau migration. |
| Authentication | **Tidak ada** | Tidak ada perubahan auth logic. |
| Authorization | **Tidak ada** | Tidak ada perubahan guard/permission. |
| State | **Rendah** | Hanya hapus variable yang tidak digunakan. State management tidak berubah. |
| Routing | **Tidak ada** | Tidak ada perubahan routing. |

---

## Rekomendasi Cleanup Berikutnya

1. **Evaluasi `<img>` tags** — Pertimbangkan refactor ke `next/image` dengan loader custom untuk dynamic URLs
2. **Implementasi stub function** — `handleForgot` di `AuthGate.tsx` perlu implementasi aktual
3. **Catch parameter cleanup** — Pertimbangkan ESLint rule `@typescript-eslint/no-unused-vars` dengan `argsIgnorePattern: "^_"` agar `_e` convention bisa digunakan
4. **Design System Audit** — Beberapa token design system (`typography`, `shadows`, `radius`, `colors`) di-import tapi tidak digunakan secara luas — mungkin bisa di-restructure
