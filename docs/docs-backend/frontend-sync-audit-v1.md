# Frontend-Backend Synchronization Audit — v1

## State Architecture

### Current Architecture (Phase 12 — RC)

```
User Action → AppContext (useReducer-like useState) → localStorage (via storageService)
                                                      ↓
                                              Backend API (unused)
```

Every page reads/writes through `useApp()` hook. State is initialised from hardcoded `initial*` arrays and persisted to `localStorage` via `useEffect` watchers. The backend API layer (`/api/*`) exists and is fully functional but the frontend never calls it.

### Data Flow Comparison

| Aspect | Current (Frontend) | Backend API | Gap |
|--------|-------------------|-------------|-----|
| State source | `initial*` arrays + localStorage | MySQL via Prisma | Frontend never fetches from DB |
| Auth | `login()` sets `isLoggedIn=true` mock | JWT + refresh tokens | No token exchange |
| Persistence | `storageService.setItem()` | Prisma CRUD | Dual storage, no sync |
| Real-time | None | SSE/WebSocket ready | Not implemented |
| Offline | localStorage (custom StorageService) | N/A | Pattern exists, no API layer |

## State Management Patterns

### Loading States

`AppContext` does not implement loading/error states for data fetching — because it never fetches. All reads are synchronous from initial state or localStorage.

```typescript
// Current pattern (synchronous, no loading state):
const { tasks } = useApp()

// Desired pattern:
const { tasks, tasksLoading, tasksError } = useApi('/api/tasks')
```

There is no `loading`, `error`, or `isFetching` state for any domain. The `AppContext` interface (lines 719-911) shows zero loading indicators.

### Error States

| Mechanism | Location | Status |
|-----------|----------|--------|
| Error Boundary | `src/components/ErrorTelemetry.tsx` | ✅ Exists |
| Error handling in context | `AppContext` | ❌ No error states |
| API error handling | Backend `handleError()` | ✅ (backend only) |
| Toast notifications | Layout likely has toast | ✅ (client-side) |

### Success States

| Mechanism | Usage | Status |
|-----------|-------|--------|
| Toast/snackbar | Profile save, PIN save, etc. | ✅ Used in pengaturan page |
| Inline success messages | `setSaveProfileSuccess(true)` | ✅ Timeout-based |
| Modal confirmations | AI quota modal | ✅ Exists |
| API success responses | `successResponse()` | ✅ (backend only) |

### Empty States

| Domain | Empty State | Status |
|--------|-------------|--------|
| Tasks | "Belum ada tugas" / empty list | ✅ (client-side) |
| Goals | Empty goals message | ✅ |
| Trips | "Belum ada perjalanan" | ✅ |
| Wishlist | Empty wishlist | ✅ |
| Notifications | "Tidak ada notifikasi" | ✅ |
| Transactions | Empty transaction list | ✅ |
| Accounts | Empty accounts | ✅ |

Most pages render real data from seed arrays, so empty states are rarely triggered organically.

## localStorage ⇄ API Sync Strategy

### Current localStorage Keys (21 keys)

| Key | Domain | Sync Direction | Status |
|-----|--------|---------------|--------|
| `nexai_admin_users` | Admin users | None → localStorage only | ❌ |
| `nexai_module_flags` | Feature flags | None → localStorage only | ❌ |
| `nexai_product_config` | Product config | None → localStorage only | ❌ |
| `nexai_prompt_registry` | AI prompts | None → localStorage only | ❌ |
| `nexai_shared_contents` | Shared content | None → localStorage only | ❌ |
| `nexai_payment_gateway_config` | Payment config | None → localStorage only | ❌ |
| `nexai_admin_activity_logs` | Activity logs | None → localStorage only | ❌ |
| `nexai_ai_usage` | AI quota | None → localStorage only | ❌ |
| `nexai_coupons` | Coupons | None → localStorage only | ❌ |
| `nexai_ai_feedback_logs` | AI feedback | None → localStorage only | ❌ |
| `nexai_survey_campaigns` | Surveys | None → localStorage only | ❌ |
| `nexai_survey_submissions` | Survey responses | None → localStorage only | ❌ |
| `nexai_roadmap_features` | Roadmap | None → localStorage only | ❌ |
| `nexai_testimonials` | Testimonials | None → localStorage only | ❌ |
| `nexai_campaigns` | Campaigns | None → localStorage only | ❌ |
| `nexai_campaign_analytics` | Campaign analytics | None → localStorage only | ❌ |
| `nexai_user_campaign_interactions` | User interactions | None → localStorage only | ❌ |
| `nexai_user_testimonial_statuses` | Testimonial status | None → localStorage only | ❌ |
| `nexai_reminder_logs` | Reminder logs | None → localStorage only | ❌ |
| `nexai_landing_content` | Landing page CMS | None → localStorage only | ❌ |
| `nexai_debts` | Debts | None → localStorage only | ❌ |

**21 localStorage keys**, **zero** with backend sync.

### Sync Mechanism Gaps

Each state in AppContext has a `useEffect` that writes to localStorage:
```typescript
useEffect(() => {
  storageService.setItem("nexai_debts", JSON.stringify(debts))
}, [debts])
```

The equivalent backend sync would be:
```typescript
useEffect(() => {
  if (navigator.onLine) {
    fetch('/api/finance/debts', { method: 'POST', body: JSON.stringify(debts) })
  }
  storageService.setItem("nexai_debts", JSON.stringify(debts))
}, [debts])
```

No such API call exists anywhere in the frontend.

## Offline-First Architecture Analysis

### StorageService (`src/lib/storageService`)

The project already has a `StorageService` abstraction that wraps localStorage with IndexedDB fallback. This is the correct foundation for offline-first.

### Current Implementation

```
StorageService.init() → try IndexedDB, fallback to localStorage
```

However, all AppContext operations directly call `storageService.setItem()` — there is no:
1. Queue mechanism for offline mutations
2. Conflict resolution strategy
3. Background sync when coming online
4. Cache invalidation

### Proposed Architecture for Phase 13

```
User Action → AppContext → StorageService (local)
                          ↓
                    [if online] → API Layer → Backend
                          ↓
                    Sync Queue (if offline) → flush on reconnect
```

## Performance Implications

| Concern | Current | With API Integration |
|---------|---------|---------------------|
| Initial load | Instant (in-memory state) | Loading states needed |
| Data freshness | Stale (localStorage) | Real-time from DB |
| Write speed | Instant (local state) | Async with optimistic UI |
| Storage limit | ~5MB (localStorage) | Unlimited (server DB) |
| Multi-device | Not supported | Supported via API |

## Recommendations for Phase 13

### 1. API Service Layer

Create `src/services/api/` with domain-specific API clients:
```
src/services/api/
  auth.ts      → login(), register(), refresh(), logout()
  finance.ts   → getAccounts(), createTransaction(), getSummary()
  tasks.ts     → getTasks(), createTask(), updateTaskStatus()
  goals.ts     → getGoals(), createGoal(), addMilestone()
  ...
```

### 2. Replace AppContext with API-backed Hooks

Each domain should get its own hook with loading/error states:
```typescript
// Example
function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    fetch('/api/tasks')
      .then(res => res.json())
      .then(data => { setTasks(data.data); setLoading(false) })
      .catch(err => { setError(err); setLoading(false) })
  }, [])

  return { tasks, loading, error }
}
```

### 3. Offline-First Sync

Extend `StorageService` with:
- **Mutation Queue**: Queue POST/PUT/DELETE when offline
- **Background Sync**: Flush queue when `online` event fires
- **Conflict Resolution**: Last-write-wins with server timestamp
- **Cache Layer**: Read from localStorage first, refresh from API

### 4. Loading/Error States Audit

Every page currently has:
```typescript
const { tasks } = useApp()  // synchronous, no loading
```

Must become:
```typescript
const { tasks, loading, error } = useTasks()
// or
const { tasks, loading, error } = useApi('/api/tasks')
```

### 5. Migration Priority

| Priority | Domain | Rationale |
|----------|--------|-----------|
| P0 | Auth (login/register/refresh) | Security — current mock auth is a risk |
| P0 | Profile (`/api/me`) | Core user data |
| P1 | Finance (accounts, transactions) | Data integrity critical |
| P1 | Tasks, Goals, Projects | Core productivity features |
| P2 | Travel, Wishlist | Secondary features |
| P2 | Teams, Campaigns | Collaboration features |
| P3 | Admin | Internal tool, lower risk |

## Conclusion

| Criterion | Score | Details |
|-----------|-------|---------|
| Frontend uses APIs | ❌ 0% | All data from localStorage/mock |
| Loading states | ❌ | None implemented |
| Error boundaries | ✅ | `ErrorTelemetry.tsx` exists |
| Empty states | ✅ | All pages handle empty lists |
| Offline architecture | ⚠️ Partial | `StorageService` exists but no sync queue |
| Multi-device support | ❌ | Not possible with localStorage-only |

**Phase 13 must deliver**: API service layer, loading/error states for every page, offline-first sync queue, and gradual migration of all 21 localStorage domains to backend API calls.
