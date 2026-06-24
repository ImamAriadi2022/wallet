# JSON Removal Final Audit — Phase 13.6 M2

## Scope
Audit seluruh project untuk *.json yang digunakan sebagai data source, business source, initial state, atau dummy state.

## JSON Files Found

| JSON File | Imported By | Usage | Can Delete After API? |
|-----------|------------|-------|-----------------------|
| `src/data/tasks.json` | AppContext.tsx:65 | Initial state for `useState<Task[]>` | YES — replace with `GET /api/tasks` |
| `src/data/projects.json` | AppContext.tsx:66 | Initial state for `useState<Project[]>` | YES — replace with `GET /api/projects` |
| `src/data/wishlist.json` | AppContext.tsx:67 | Initial state for `useState<WishlistItem[]>` | YES — replace with `GET /api/wishlist` |
| `src/data/activities.json` | AppContext.tsx:68 | Initial state for `useState<ActivityLog[]>` | YES — replace with `GET /api/activity` |
| `src/data/events.json` | 4 pages (harga-pertemanan, statistik, kenangan, kalender) | Read-only data source for charts/calendar/timeline | YES — but 4 pages need `GET /api/events` |

## Import Map

```
tasks.json        → AppContext.tsx:65
projects.json     → AppContext.tsx:66
wishlist.json     → AppContext.tsx:67
activities.json   → AppContext.tsx:68
events.json       → harga-pertemanan/page.tsx:4
events.json       → statistik/page.tsx:5
events.json       → kenangan/page.tsx:5
events.json       → kalender/page.tsx:5
```

## Non-data JSON Files (Config — DO NOT DELETE)
- `tsconfig.json` — TypeScript config
- `package.json` — NPM config
- `package-lock.json` — Lockfile

## Recommendations

### Phase 14.5:
1. Replace `useState<Task[]>(initialTasks as Task[])` with `useState<Task[]>([])` + `useEffect(() => { apiClient.get('/api/tasks').then(...) }, [])`
2. Same for projects, wishlist, activities
3. Replace `events.json` imports in 4 pages with `useEffect` + `apiClient.get('/api/events')`
4. Delete all 5 JSON files from `src/data/`

## Target: Tidak ada JSON menjadi source of truth → ❌ FAILED (5 JSON files still active as source of truth)
