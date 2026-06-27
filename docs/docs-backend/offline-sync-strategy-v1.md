# NEXAI Phase 13 — Offline Sync Strategy v1

> Strategy for transitioning from a fully client-local architecture to an API-backed architecture with offline support.

---

## Current Architecture (Phase 12)

```
┌─────────────────────────────────────────────────────────┐
│                    Browser                               │
│  ┌──────────┐   ┌──────────────────┐   ┌────────────┐  │
│  │ AppState  │──▶│  AppContext.tsx  │──▶│   Dexie    │  │
│  │ (memory)  │   │  (single source  │   │ (IndexedDB)│  │
│  └──────────┘   │   of truth)      │   └────────────┘  │
│                 └──────────────────┘                    │
│  ┌──────────────────────────────────────────────────┐   │
│  │            localStorage                           │   │
│  │  nexai_registered_users   nexai_transactions     │   │
│  │  nexai_goals              nexai_settings         │   │
│  │  customPin                nexai_* (50+ keys)     │   │
│  └──────────────────────────────────────────────────┘   │
│                                                         │
│  ┌──────────────────┐  ┌──────────────────┐            │
│  │  tasks.json      │  │  projects.json   │            │
│  │  (imported at    │  │  (imported at    │            │
│  │   build time)    │  │   build time)    │            │
│  └──────────────────┘  └──────────────────┘            │
│                                                         │
│  ┌──────────────────┐  ┌──────────────────┐            │
│  │  wishlist.json   │  │  activities.json │            │
│  │  (imported)      │  │  (imported)      │            │
│  └──────────────────┘  └──────────────────┘            │
└─────────────────────────────────────────────────────────┘
```

**Key characteristics:**
- `storageService.ts` wraps both `localStorage` and Dexie (`db.store`) as dual-write cache
- Dexie mirrors every `localStorage` write for offline durability
- No backend API calls — all reads/writes hit local storage
- JSON files (`tasks.json`, `projects.json`, `wishlist.json`, `activities.json`) are imported at build time and merged into AppContext state
- No authentication tokens — login is simulated via `localStorage` match

---

## Classification of Data

| Category | Examples | Source of Truth | Sync Strategy |
|----------|----------|-----------------|---------------|
| **User Preferences** | `theme`, `language`, `sidebar_collapsed`, `customPin` | **Local** | No sync needed. Stored in `localStorage` only. |
| **Auth Tokens** | `accessToken`, `refreshToken` | **Server** | Refresh rotation. Tokens short-lived; refresh token rotated on each use. |
| **Business Data** | `tasks`, `goals`, `accounts`, `transactions`, `trips`, `projects`, `wishlists`, `teams`, `testimonials`, `campaigns`, `debts`, `memories`, `events`, `weddings` | **Server** | Server is source of truth. Local IndexedDB is cache. |
| **Cache** | API responses, dashboard summaries, statistics | **Server** | Cache-then-refresh. Show cached data immediately, refresh in background. |
| **Admin Data** | `adminUsers`, `featureFlags`, `moduleFlags`, `prompts`, `coupons`, `surveys`, `roadmap`, `plans` | **Server** | Server is source of truth. Admin writes go directly to API. |
| **Static Content** | Landing pages content, trust center, hardcoded pages | **Codebase** | No API. CMS integration deferred. |

---

## Read Strategy

### Flow

```
[Component]
    ↓
[useApi hook] ────┬───▶ [Check IndexedDB Cache]
                   │         ↓
                   │    Cache hit? ──▶ Return cached data (instant UI)
                   │         ↓ No
                   │    Return fallback / loading
                   │
                   └───▶ [ApiClient.get(/api/...)]
                              ↓
                         Success? ──▶ Update IndexedDB → Notify component
                              ↓ No
                         Use cached data (if any) → Show stale indicator
                              ↓
                         Network error → Queue retry → Retry on reconnect
```

### Rules

1. **Always fetch from API first** — the server is the single source of truth.
2. **Cache responses in IndexedDB** after each successful API call, keyed by endpoint + query params.
3. **Show cached data if API fails** — the UI must never be blank.
4. **Stale indicator** — show a subtle banner when showing cached data: `"Data mungkin tidak terbaru. Terakhir diperbarui: 5 menit lalu"`
5. **Background refresh on reconnect** — when `navigator.onLine` transitions from `false` to `true`, re-fetch active page data.
6. **TTL per domain** — business data: 5 minutes, dashboard: 1 minute, settings: 10 minutes, admin data: 2 minutes.
7. **Explicit refresh** — pull-to-refresh gesture or refresh button forces cache bypass via `Cache-Control: no-cache` header.

---

## Write Strategy

### Flow

```
[Component] → [Optimistic UI update]
    ↓
[ApiClient.post/put/delete(/api/...)]
    ↓
┌─── Success? ──▶ [Update IndexedDB cache] ──▶ [Done]
│
└─── Failure?
        ↓
    ┌── Network error? ──▶ [Queue in syncQueue (IndexedDB)] ──▶ [Show pending badge]
    │                            ↓
    │                       Retry on reconnect
    │                            ↓
    │                       Conflict? ──▶ [Conflict resolution]
    │
    └── Server error (4xx/5xx)? ──▶ [Revert optimistic UI] ──▶ [Show error toast]
```

### Rules

1. **Always write to API first** — never write to local cache before the server confirms.
2. **Optimistic UI** — update component state immediately for a responsive feel, but **do not persist to IndexedDB until the API confirms**.
3. **On API success**, persist the server response to IndexedDB (the server may have transformed the data, e.g., adding `createdAt`, `id`).
4. **On network failure**, write the pending operation to a `syncQueue` table in IndexedDB and show a pending indicator (e.g., clock icon, yellow dot).
5. **On server error (validation, conflict)**, revert the optimistic update and show the server's error message.
6. **Retry queue** — on reconnect, process queued operations in FIFO order. Show sync progress bar.

---

## Sync Queue Data Structure

```
syncQueue (IndexedDB table)
─────────────────────────────────────────────────
│ id  │ entity     │ operation │ payload     │
│     │ (domain)   │ (C/U/D)   │ (JSON)      │
│─────│────────────│───────────│─────────────│
│ 1   │ tasks      │ CREATE    │ {title:...} │
│ 2   │ tasks      │ UPDATE    │ {id:1, ...} │
│ 3   │ accounts   │ DELETE    │ {id:5}      │
│──────────────────────────────────────────────│
│ createdAt │ retryCount │ lastError │ status   │
│───────────│────────────│───────────│───────── │
│ ISO       │ 0          │ null      │ pending  │
│ ISO       │ 1          │ "Network" │ pending  │
│ ISO       │ 2          │ "Network" │ failed   │
└──────────────────────────────────────────────┘
```

---

## Conflict Resolution

| Scenario | Strategy |
|----------|----------|
| **Optimistic create fails** | Queue for retry. If server returns 409 (duplicate), merge locally. |
| **Optimistic update conflicts with server** | "Last write wins" by default. Show diff to user for manual resolution if critical. |
| **Delete of already-deleted resource** | Treat as success — no-op, remove from local cache. |
| **Stale data overwrite** | Use `updatedAt` timestamps. If server version is newer than local, prefer server. |

---

## Target Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         Browser                                  │
│                                                                   │
│  ┌──────────┐   ┌──────────────────┐   ┌──────────────────────┐ │
│  │ Component │──▶│   useApi hook    │──▶│   ApiClient          │ │
│  │ (UI)      │   │  (data fetching) │   │  (auto-refresh,      │ │
│  └──────────┘   └──────────────────┘   │   retry, dedup)       │ │
│       │                │               └──────────┬───────────┘ │
│       │                │                          │              │
│       ▼                ▼                          ▼              │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              IndexedDB (Dexie)                            │   │
│  │  ┌──────────┐  ┌──────────────┐  ┌────────────────────┐  │   │
│  │  │ cache    │  │ syncQueue    │  │ pendingOps         │  │   │
│  │  │ (domain  │  │ (offline     │  │ (optimistic        │  │   │
│  │  │  tables) │  │  writes)     │  │  rollback data)    │  │   │
│  │  └──────────┘  └──────────────┘  └────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                     Backend API                                  │
│                                                                   │
│  ┌──────────┐  ┌────────────┐  ┌──────────┐  ┌──────────────┐  │
│  │ Auth     │  │ Business   │  │ Admin    │  │ Billing/     │  │
│  │ /api/auth│  │ /api/tasks │  │ /api/    │  │ Subscription │  │
│  │          │  │ /api/acc.. │  │ admin/*  │  │              │  │
│  └──────────┘  └────────────┘  └──────────┘  └──────────────┘  │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │                      MySQL                                  │  │
│  │  User │ Session │ Task │ Account │ Transaction │ Goal     │  │
│  │  Project │ Trip │ Wishlist │ Team │ Setting │ AdminLog    │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
```

---

## Implementation Roadmap

| Step | Deliverable | Files | Dependencies |
|------|------------|-------|-------------|
| **1** | Create `ApiClient` | `src/lib/api-client.ts` ✅ **Done** | None |
| **2** | Replace auth with API calls | `AppWrapper.tsx`, `AppContext.tsx` | ApiClient, Backend auth routes |
| **3** | Add `useApi` hook with caching | `src/hooks/useApi.ts` | ApiClient, Dexie |
| **4** | Replace business CRUD with API calls | All page components (M5–M14) | `useApi` hook |
| **5** | Add offline cache layer | `src/lib/cacheService.ts` | Dexie |
| **6** | Add sync queue | `src/lib/syncQueue.ts` | Dexie, `navigator.onLine` |
| **7** | Add sync status UI | SyncIndicator component, pending badges | syncQueue |
| **8** | Add conflict resolution | `src/lib/conflictResolver.ts` | syncQueue |
| **9** | Remove `localStorage` fallback | Clean up unused code | All migrations complete |
| **10** | Remove imported JSON files | Clean up `tasks.json`, `projects.json`, `wishlist.json`, `activities.json` imports | All data migrated to API |

---

## Dexie Schema (Target)

```typescript
// src/lib/db.ts (extended)
const db = new Dexie('nexai')
db.version(2).stores({
  store: 'key',                       // existing: localStorage mirror
  apiCache: 'endpoint, updatedAt',    // cache: GET response cache
  syncQueue: '++id, entity, status, createdAt',  // queue: pending writes
  pendingOps: '++id, entity',         // rollback: optimistic UI snapshots
})
```

---

## Error Handling Matrix

| Error | User Facing | Technical Action |
|-------|-------------|------------------|
| Network offline | Toast: "Kamu sedang offline. Perubahan akan disinkronkan saat online." | Queue write to `syncQueue` |
| API 401 | Auto-refresh token → retry. If refresh fails: redirect to login. | `onAuthError` callback |
| API 403 | Toast: "Kamu tidak memiliki akses." | Show forbidden state |
| API 404 | Show empty state | Log warning |
| API 409 (conflict) | Dialog: "Data telah berubah. Muat ulang?" | Fetch latest from server, show diff |
| API 422 (validation) | Show field-level errors from `details` | Revert optimistic UI |
| API 500 | Toast: "Terjadi kesalahan server. Coba lagi nanti." | Log error, retry with backoff |
| Sync queue max retries (5) | Badge: "X perubahan gagal disinkronkan." | Mark as `failed`, require manual retry |
