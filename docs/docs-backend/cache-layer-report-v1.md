# NEXAI Phase 13.5 — Cache Layer Report v1

> Current state and target architecture for the offline cache layer.

---

## Current State

### Dexie (IndexedDB)
- **File**: `src/lib/db.ts`
- **Schema**: Single `store` table keyed by string keys
- **Usage**: Mirrors localStorage writes for offline durability

### StorageService
- **File**: `src/lib/storageService.ts`
- **Methods**: `getItem()`, `setItem()`, `removeItem()`, `getAllItems()`
- **Behavior**: Dual-write to both localStorage and Dexie

### AppContext Integration
- **Pattern**: Every state update calls `storageService.setItem()` to persist
- **Initialization**: On mount, reads from storageService to hydrate state
- **API Integration**: New API methods (Phase 13+) write to state + storageService

```typescript
// Current pattern in AppContext.tsx
const updateAccounts = (data: Account[]) => {
  setAccounts(data)
  storageService.setItem('nexai_accounts', data)
}
```

---

## Target Architecture

```
[Server] ──→ API Response ──→ [ApiClient]
                                   │
                        ┌──────────┴──────────┐
                        ▼                     ▼
                   Success? ──→ Update [AppContext State]
                        │                     │
                        │                     ▼
                        │              [Dexie Cache] ←── Store response
                        │
                        ▼  Failure
                   [Dexie Cache] ──→ Serve cached data
                        │
                        ▼
              [Sync Queue] ←── Offline writes queued
```

### Components

| Layer | File | Purpose |
|-------|------|---------|
| ApiClient | `src/lib/api-client.ts` | HTTP client with auto-refresh, structured responses |
| Dexie Cache | `src/lib/db.ts` | IndexedDB for offline data storage |
| StorageService | `src/lib/storageService.ts` | localStorage wrapper (legacy, to be phased out) |
| Sync Queue | Future | Pending writes queue for offline operations |

### Cache Strategy

1. **Read-through**: On component mount, `ApiClient` fetches from API. On success, writes to Dexie cache. On failure, reads from Dexie.
2. **Write-through**: On user action, call API. On success, update Dexie cache. On failure, queue for later sync.
3. **TTL-based**: Business data cached for 5 minutes, dashboard for 1 minute, settings for 10 minutes.
4. **Stale indicator**: Show subtle banner when serving cached data.

---

## Implementation Status

| Capability | Status | Notes |
|------------|--------|-------|
| Dexie initialized | ✅ | Single `store` table exists |
| StorageService dual-write | ✅ | Writes to both localStorage + Dexie |
| ApiClient created | ✅ | Phase 13 implementation |
| API success → cache write | 🔄 | Needs explicit cache service |
| API failure → cache read | 🔄 | Needs fallback logic |
| Sync queue | ❌ | Future implementation (Phase 14+) |
| Conflict resolution | ❌ | Future implementation |
| Stale indicator UI | ❌ | Future implementation |

---

## Recommended Implementation Order

1. Create `src/lib/cacheService.ts` — wraps Dexie for domain-specific caching with TTL
2. Update `ApiClient` to write successful responses to cache
3. Add fallback reads from cache on API failure
4. Create `src/lib/syncQueue.ts` — queue for offline writes
5. Create `SyncIndicator` component for sync status UI
6. Create `src/lib/conflictResolver.ts` — handle version conflicts
