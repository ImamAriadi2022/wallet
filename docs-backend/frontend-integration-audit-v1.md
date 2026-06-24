# Frontend Integration Audit — v1

## Summary

**Status: ALL FRONTEND PAGES use localStorage/mock data. Zero API calls.**

The entire frontend reads/writes through `AppContext` (`src/context/AppContext.tsx`), which initialises all state from hardcoded `initial*` arrays and syncs changes to `localStorage` via `storageService`. No page or component makes a `fetch()` call to any `/api/*` backend endpoint.

## Mock/Seed Data Patterns

| Pattern | Location | Example |
|---------|----------|---------|
| Inline initial arrays | `AppContext.tsx:69-114` | `initialAccounts`, `initialTransactions`, `initialGoals`, `initialHoldings`, `initialTrips` |
| JSON imports | `AppContext.tsx:64-67` | `import initialTasks from "@/data/tasks.json"`, `initialProjects`, `initialWishlist`, `initialActivities` |
| Data imports | `AppContext.tsx:4` | `import { initialLandingContent } from "@/data/landing"` |
| Anonymous seed users | `AppContext.tsx:241-248` | `initialAdminUsers` — 6 hardcoded users |
| Seed notifications | `AppContext.tsx:233-239` | `initialNotifications` — 5 hardcoded items |
| Seed surveys | `AppContext.tsx:250-297` | `initialSurveyCampaigns` — 3 campaigns |
| Seed testimonials | `AppContext.tsx:364-478` | `initialTestimonials` — 6 hardcoded entries |
| Seed campaigns | `AppContext.tsx:481-539` | `initialCampaigns` — 3 campaigns |
| Seed feedback logs | `AppContext.tsx:612-709` | `initialAIFeedbackLogs` — 5 entries |
| Seed roadmap | `AppContext.tsx:332-362` | `initialRoadmapFeatures` — 3 features |
| Seed shared content | `AppContext.tsx:595-599` | `initialSharedContents` — 3 entries |

### localStorage Keys Used

Every state change triggers a `useEffect` that writes back to localStorage:
`nexai_admin_users`, `nexai_module_flags`, `nexai_product_config`, `nexai_prompt_registry`, `nexai_shared_contents`, `nexai_payment_gateway_config`, `nexai_admin_activity_logs`, `nexai_ai_usage`, `nexai_coupons`, `nexai_ai_feedback_logs`, `nexai_survey_campaigns`, `nexai_survey_submissions`, `nexai_roadmap_features`, `nexai_testimonials`, `nexai_campaigns`, `nexai_campaign_analytics`, `nexai_user_campaign_interactions`, `nexai_user_testimonial_statuses`, `nexai_reminder_logs`, `nexai_landing_content`, `nexai_debts`.

## Page-by-Page Audit

### /api/* (Backend Routes)

All 26 route groups exist under `src/app/api/` with 153+ endpoints. Each uses `successResponse()` / `errorResponse()` with proper Prisma service layer.

### Frontend Pages

| Route | Page File | Data Source | API Calls | Status |
|-------|-----------|-------------|-----------|--------|
| `/workspace` — Dashboard | `src/app/workspace/page.tsx` | `useApp()` → localStorage/mock | None | ❌ Mock only |
| `/pengaturan` — Settings | `src/app/pengaturan/page.tsx` | `useApp()` → localStorage/mock | None | ❌ Mock only |
| `/tasks` — Task Management | `src/app/tasks/page.tsx` | `useApp()` → `initialTasks` from JSON | None | ❌ Mock only |
| `/goals` — Goals | `src/app/goals/page.tsx` | `useApp()` → `initialGoals` | None | ❌ Mock only |
| `/projects` — Projects | `src/app/projects/page.tsx` | `useApp()` → `initialProjects` from JSON | None | ❌ Mock only |
| `/travel` — Travel | `src/app/travel/page.tsx` | `useApp()` → `initialTrips` | None | ❌ Mock only |
| `/wishlist` — Wishlist | `src/app/wishlist/page.tsx` | `useApp()` → `initialWishlist` from JSON | None | ❌ Mock only |
| `/finance` — Finance | `src/app/finance/page.tsx` | `useApp()` → `initialAccounts`, `initialTransactions`, `initialGoals`, `initialHoldings` | None | ❌ Mock only |
| `/teams` — Teams | `src/app/teams/page.tsx` | `useApp()` → inline seed teams | None | ❌ Mock only |
| `/admin` — Admin Dashboard | `src/app/admin/page.tsx` | `useApp()` → all admin mock states | None | ❌ Mock only |
| `/testimoni` — Testimonial Form | `src/app/testimoni/page.tsx` | `useApp()` → `initialTestimonials` | None | ❌ Mock only |
| `/testimonials` — Public Testimonials | `src/app/testimonials/page.tsx` | `useApp()` → `initialTestimonials` | None | ❌ Mock only |
| `/campaigns` — Campaigns | `src/app/campaigns/page.tsx` | `useApp()` → `initialCampaigns` | None | ❌ Mock only |
| `/trust` — Trust Center | `src/app/trust/page.tsx` | `useApp()` → reading from context | None | ❌ Mock only |
| `/landing/*` — Landing Pages | `src/app/landing/*` | `useApp()` → `initialLandingContent` | None | ❌ Mock only |
| `/profile` — Profile | `src/app/profile/page.tsx` | `useApp()` → `currentUser` | None | ❌ Mock only |
| `/login` — Login | `src/app/login/page.tsx` | `useApp().login()` — mock auth | None | ❌ Mock only |
| `/register` — Register | `src/app/register/page.tsx` | `useApp()` — mock registration | None | ❌ Mock only |
| `/hutang-piutang` — Debts | `src/app/hutang-piutang/` | `useApp()` → `debts` state | None | ❌ Mock only |
| `/notifications` | `src/app/notifications/` | `useApp()` → `initialNotifications` | None | ❌ Mock only |

### Key Components

| Component | File | Data Source | Status |
|-----------|------|-------------|--------|
| `Navbar` | `src/components/Navbar.tsx` | `useApp()` — `isLoggedIn`, `currentUser`, `unreadCount` | ❌ Mock |
| `TopNavbar` | `src/components/TopNavbar.tsx` | `useApp()` | ❌ Mock |
| `Footer` | `src/components/Footer.tsx` | Static | ✅ No data needed |
| `AppWrapper` | `src/components/AppWrapper.tsx` | Wraps AppProvider | ✅ Infrastructure |
| `CampaignBanner` | `src/components/CampaignBanner.tsx` | `useApp()` → campaigns | ❌ Mock |
| `EngagementPopup` | `src/components/EngagementPopup.tsx` | `useApp()` → campaigns | ❌ Mock |
| `ErrorTelemetry` | `src/components/ErrorTelemetry.tsx` | Error boundary logging | ✅ |
| `GoalShareCard` | `src/components/GoalShareCard.tsx` | Receives goal prop | ✅ Pure display |
| `TaskShareCard` | `src/components/TaskShareCard.tsx` | Receives task prop | ✅ Pure display |
| `PWARegister` | `src/components/PWARegister.tsx` | Service Worker API | ✅ PWA only |
| Admin Components | `src/components/admin/*` | `useApp()` → admin state | ❌ Mock |

## Dummy/Hardcoded Data Examples

1. **Login** (`AppContext.tsx:1821-1845`): Sets `isLoggedIn` and `currentUser` directly — no credential validation, no token exchange.
2. **Profile save** (`pengaturan/page.tsx:40-47`): Directly mutates `currentUser.name` — no API call.
3. **PIN management**: Stored in `customPin` state default `"1234"` — no server-side validation.
4. **Feature flags**: `initialFeatureFlags` hardcoded boolean map. No database sync.
5. **Admin users**: 6 hardcoded seed users (`initialAdminUsers`). No database read.

## Components That Should Use APIs But Don't

| Component | Should Call | Current Behaviour |
|-----------|-------------|-------------------|
| Login page | `POST /api/auth/login` | Sets `isLoggedIn = true` directly |
| Register page | `POST /api/auth/register` | Likely mock (no credential check) |
| Workspace | Multiple GET endpoints | Reads from context/localStorage |
| Admin users tab | `GET /api/admin/users`, `PUT` | Reads/writes `adminUsers` state |
| Finance dashboard | `GET /api/finance/summary`, `/api/finance/accounts` | Reads `initialAccounts` |
| Tasks | `GET /api/tasks`, `POST/PUT/DELETE` | Reads `initialTasks` from JSON |
| Notifications | `GET /api/notifications`, `POST /api/notifications/read-all` | Reads `initialNotifications` |
| Profile | `GET /api/me`, `PUT /api/me` | Reads `currentUser` from context |

## Conclusion

**Frontend Integration Score: 0/100** — No frontend page currently integrates with backend APIs. The entire frontend operates as a localStorage-only SPA with hardcoded seed data. Phase 13 must replace all `useApp()` data reads/writes with API calls while maintaining offline-first through `StorageService`.
