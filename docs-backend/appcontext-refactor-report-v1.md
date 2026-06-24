# NEXAI Phase 13.5 — AppContext Refactor Report v1

> Analysis and strategy for refactoring AppContext.tsx (~2532 lines) into domain-specific contexts.

---

## Current Size Analysis

| Section | Lines | Domain |
|---------|-------|--------|
| Imports + Types | 1-64 | N/A |
| `initialAccounts` → `initialAdminActivityLogs` | 70-612 | Mock data (all domains) |
| State declarations (useState) | 922-1164 | State init with mock data |
| Auth methods | ~1165-1300 | Auth domain |
| User Core methods | ~1301-1350 | User Core |
| Finance methods | ~1351-1550 | Finance domain |
| Productivity methods | ~1551-1750 | Productivity domain |
| Travel methods | ~1751-1900 | Travel domain |
| Wishlist methods | ~1901-1980 | Wishlist domain |
| Collaboration methods | ~1981-2150 | Collaboration domain |
| AI & Subscription methods | ~2151-2250 | AI domain |
| Notification methods | ~2251-2320 | Notification domain |
| Analytics methods | ~2321-2380 | Analytics domain |
| Admin methods | ~2381-2480 | Admin domain |
| Provider + Export | ~2481-2532 | N/A |

**Total**: ~2532 lines — a single monolithic context file.

---

## Refactor Strategy: Domain-Specific Contexts

### Proposed Split

| Context | Domain | State | API Methods | Est. Size |
|---------|--------|-------|-------------|-----------|
| `AuthContext` | Auth, Session, Tokens | `isLoggedIn`, `user`, `tokens` | `login`, `logout`, `register`, `refreshToken` | ~200 lines |
| `FinanceContext` | Accounts, Transactions, Holdings, Debts | `accounts`, `transactions`, `holdings`, `debts` | CRUD + summary | ~350 lines |
| `ProductivityContext` | Tasks, Goals, Projects, Labels | `tasks`, `goals`, `projects` | CRUD + summary | ~300 lines |
| `TravelContext` | Trips, Checklists, Research, Agendas, Reviews | `trips` | CRUD + budget + save | ~300 lines |
| `WishlistContext` | Wishlist items, Links | `wishlist` | CRUD + save | ~150 lines |
| `CollaborationContext` | Teams, Feedback, Surveys, Testimonials, Campaigns | `teams`, `feedback`, etc. | CRUD + admin ops | ~350 lines |
| `AIContext` | Quota, Usage, Feedback | `aiQuota`, `aiUsage` | `executeAI`, `submitFeedback` | ~150 lines |
| `SubscriptionContext` | Plan, Subscription, Invoices | `plan`, `subscription`, `invoices` | `subscribe`, `cancel`, `validateCoupon` | ~200 lines |
| `NotificationContext` | Notifications, Announcements, Reminders | `notifications`, `unreadCount` | `markRead`, `dismiss` | ~200 lines |
| `AnalyticsContext` | Analytics events | — (fire-and-forget) | `trackEvent` | ~80 lines |
| `UIContext` | Theme, Sidebar, Preferences | `theme`, `sidebarCollapsed` | `toggleTheme`, `toggleSidebar` | ~100 lines |
| `AdminContext` | Admin-only operations | Various admin state | All admin CRUD | ~300 lines |

### Total Estimated Size After Split: ~2500 lines across 12 files

---

## Migration Path

### Phase 13.5 (Current)
- Replace localStorage with API calls in the monolithic AppContext
- All domain CRUD functions updated to use `ApiClient`
- **No structural split** — too large for this phase

### Phase 14 (Future)
1. Extract `AuthContext` — lowest dependency, highest priority
2. Extract `FinanceContext` — most complex, benefits most from isolation
3. Extract remaining domains one by one
4. Create `UIContext` for UI-only state (theme, sidebar)
5. Remove dead code and redundant storageService calls
6. Remove mock initial data arrays

### Phase 14.5 (Future)
- Remove `StorageService` dependency entirely
- Final cleanup of unused imports and legacy code

---

## Recommendations

1. **DO NOT split in Phase 13.5** — the functional changes (API integration) are already in progress; a structural refactor at this stage introduces unnecessary risk
2. **Use barrel exports** — create `src/contexts/index.ts` when split happens
3. **Shared state** — use `AuthContext.Provider` as parent, with domain contexts as children
4. **Performance** — domain contexts reduce re-renders; components only subscribe to relevant context
