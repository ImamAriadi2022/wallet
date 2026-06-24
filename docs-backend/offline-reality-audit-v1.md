# Offline Reality Audit — Phase 13.6 M12

## What Actually Works Offline

| Feature | Works Offline? | How |
|---------|---------------|-----|
| All CRUD operations (accounts, transactions, goals, trips, tasks, etc.) | ✅ YES | "Try API, fallback to local state" pattern in AppContext |
| Data persistence across refresh | ✅ YES | useState initializes from storageService (Dexie/IndexedDB) |
| Admin settings (module flags, product config, prompts) | ✅ YES | localStorage + Dexie dual-write |
| Campaign engagement system | ✅ YES | Client-side state + storageService |
| Landing CMS content | ✅ YES | storageService persistence |
| Theme preference | ✅ YES | localStorage |

## What Does NOT Work Offline

| Feature | Works Offline? | Why |
|---------|---------------|-----|
| Login | ❌ NO | API call required; no local auth |
| Register | ❌ NO | API call required |
| Profile update | ❌ NO | PUT /api/me returns error on failure |
| Settings update | ❌ NO | PUT /api/settings returns error on failure |
| Privacy update | ❌ NO | PUT /api/privacy returns error on failure |
| Cross-device sync | ❌ NO | Data is local-only |
| Admin API features | ❌ NO | Never called from frontend |

## Architecture Reality

```
Documented:  Server → API → Frontend → Dexie Cache
Actual:      Dexie/IndexedDB ← storageService ← AppContext State
             (API calls exist but silently fallback to local state)
```

The offline "fallback" is actually the PRIMARY data path — all data originates from hardcoded seed files in `src/data/`, flows through storageService to Dexie, and is served to components. API calls are fire-and-forget attempts that silently degrade to local state.

## Key Findings

| Finding | Severity | Detail |
|---------|----------|--------|
| No sync queue | HIGH | Offline writes never sync to server |
| No conflict resolution | HIGH | Server and local state can diverge |
| Dexie single-key store | MEDIUM | All data in one key-value table — no query capabilities |
| Storage vulnerable | MEDIUM | Browser clearing IndexedDB = total data loss |
| No data export | LOW | No backup/export mechanism |
| No offline indicator | LOW | UI doesn't show offline status |

## Rating
**Implementation Status**: MODERATE — basic offline works but sync, conflict resolution, and disaster recovery are missing.
