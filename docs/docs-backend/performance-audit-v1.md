# Performance Audit — Phase 13.6 M15

## 1. Bundle Size

| Asset | Size | Concern |
|-------|------|---------|
| AppContext.tsx | **117.4 KB** / 2,956 lines | EXTREME — single context for all state |
| Seed data in bundle | ~40 KB | Hardcoded in AppContext.tsx + src/data/ |
| JSON imports | ~21.6 KB | 5 JSON files bundled at build time |

## 2. Largest Page Files

| Page | Size | Concern |
|------|------|---------|
| `app/travel/page.tsx` | **136.6 KB** | HIGH |
| `app/admin/page.tsx` | **100.4 KB** | HIGH |
| `app/tasks/page.tsx` | **92.3 KB** | HIGH |
| `app/goals/page.tsx` | **89.1 KB** | HIGH |
| `app/tabungan/page.tsx` | 36.7 KB | Moderate |
| `app/wishlist/page.tsx` | 35.3 KB | Moderate |
| `app/trust/page.tsx` | 34.8 KB | Moderate |

**Top 4 pages: 418.4 KB total** — significantly impacts route transition performance.

## 3. Re-render Concern: **CRITICAL**

`AppContext` provides ALL application state (~80 useState hooks) through a single context. **Every consumer of `useApp()` re-renders when ANY piece of state changes.** This is a textbook React Context anti-pattern.

Example: Adding a transaction causes re-render of components that only use `goals`, `tasks`, or `theme`.

## 4. Unused Imports

| Import | Location | Status |
|--------|----------|--------|
| `SubscriptionPlan` type | AppContext.tsx line 30 | Imported but never used |
| `trustedDevices` state | AppContext.tsx:987-990 | Initialized but no setters exposed |
| `loginHistory` state | AppContext.tsx:991-994 | Same — effectively constant |
| `activeSessions` state | AppContext.tsx:995-998 | Same |
| `aiAccessHistory` state | AppContext.tsx:999-1002 | Same |

## 5. Inline Code Duplication

| Pattern | Repetitions | Savings if Extracted |
|---------|------------|---------------------|
| API call + fallback try/catch | ~40x | ~400 lines |
| `new Date().toISOString()` formatting | ~18x | ~50 lines |
| Activity log creation | ~10x | ~80 lines |
| Identical if/else branches | 13x | ~150 lines |

## Recommendations

| Priority | Action | Expected Impact |
|----------|--------|----------------|
| CRITICAL | Split AppContext into domain-specific contexts | Eliminate cascade re-renders |
| HIGH | Extract seed data from AppContext.tsx | -40 KB bundle, -640 lines |
| HIGH | Extract API+fallback helper | -400 lines |
| MEDIUM | Code-split large pages (travel, admin, tasks, goals) | Smaller initial chunks |
| MEDIUM | Remove unused imports and dead code | -5 KB bundle |
| LOW | Lazy-load heavy components | Faster initial load |
