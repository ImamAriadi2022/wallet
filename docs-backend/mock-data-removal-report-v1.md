# NEXAI Phase 13.5 — Mock Data Removal Report v1

> Audit of all mock/fake/dummy/hardcoded data patterns in `src/`.

---

## Mock Data Audit

| File | Items | Status |
|------|-------|--------|
| `src/context/AppContext.tsx:70-81` | `initialAccounts` — 10 hardcoded accounts (Cash Dompet, DANA, GoPay, OVO, ShopeePay, Seabank, Jago, Blu, Binance, IBKR) | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:83-95` | `initialTransactions` — 11 hardcoded transactions (gaji, freelance, expenses) | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:97-106` | `initialGoals` — 8 hardcoded goals with milestones | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:108-112` | `initialHoldings` — 3 hardcoded holdings (BTC, ETH, AAPL) | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:114-117` | `initialWeddingEvents` — 2 hardcoded weddings | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:119-162+` | `initialTrips` — multiple hardcoded trips with full checklist, research, agenda | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:234-240` | `initialNotifications` — hardcoded notification items | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:242-250` | `initialAdminUsers` — hardcoded admin list | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:251-299` | `initialSurveyCampaigns` — hardcoded surveys | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:300-332` | `initialSurveySubmissions` — hardcoded responses | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:333-364` | `initialRoadmapFeatures` — hardcoded roadmap | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:365-481` | `initialTestimonials` — hardcoded testimonials | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:482-541` | `initialCampaigns` — hardcoded campaigns | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:542-547` | `initialCampaignAnalytics` — hardcoded analytics | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:548-562` | `initialModuleFlags` — hardcoded module flags | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:563-587` | `initialProductConfig` — hardcoded config | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:588-595` | `initialPromptRegistry` — hardcoded prompt registry | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:596-601` | `initialSharedContents` — hardcoded shared content | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:602-607` | `initialPaymentGatewayConfig` — hardcoded config | 🔄 Partially replaced by API |
| `src/context/AppContext.tsx:608-612` | `initialAdminActivityLogs` — hardcoded logs | 🔄 Partially replaced by API |
| `src/data/tasks.json` | Hardcoded sample tasks (imported at build time) | 🔄 Remove if API integrated |
| `src/data/projects.json` | Hardcoded sample projects | 🔄 Remove if API integrated |
| `src/data/wishlist.json` | Hardcoded sample wishlist items | 🔄 Remove if API integrated |
| `src/data/activities.json` | Hardcoded sample activity logs | 🔄 Remove if API integrated |
| `src/data/events.json` | Hardcoded events (used by 4 pages: statistik, harga-pertemanan, kenangan, kalender) | 🔄 Remove if API integrated |
| `src/data/landing.ts` | Landing page content (hero, features, philosophy, FAQ, etc.) | ✅ Keep (CMS-managed) |
| `src/components/admin/TestimonialCenter.tsx:34-36` | `mockTotalUsers` — hardcoded value for participation rate | 🔄 Replace with API data |

---

## Summary

- **Hardcoded initial state arrays in AppContext.tsx**: 21 sets of initial data, totalling ~700 lines
- **JSON data files**: 5 files identified (`tasks.json`, `projects.json`, `wishlist.json`, `activities.json`, `events.json`)
- **Landing content**: 1 file (`landing.ts`) — KEEP as CMS-managed
- **Component-level mock data**: 1 instance in `TestimonialCenter.tsx`

---

## Action Plan

| Item | Action | Priority |
|------|--------|----------|
| JSON data files (5) | DELETE after API integration complete | High |
| `initialAccounts` → `initialNotifications` | Remove/set to `[]`, load from API on mount | High |
| `initialAdminUsers` → `initialAdminActivityLogs` | Remove/set to `[]`, load from API on mount | Medium |
| `initialLandingContent` | KEEP (CMS-managed static content) | N/A |
| `mockTotalUsers` in TestimonialCenter | Replace with API call to count users | Low |
| `events.json` import in 4 pages | Replace with API call `GET /api/events` | Medium |
