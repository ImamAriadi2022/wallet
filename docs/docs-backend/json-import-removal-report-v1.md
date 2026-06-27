# NEXAI Phase 13.5 — JSON Import Removal Report v1

> Audit of all JSON file imports in the codebase for removal after API integration.

---

## JSON Imports in AppContext.tsx

| Line | Import | Source | Size |
|------|--------|--------|------|
| 65 | `import initialTasks from "@/data/tasks.json"` | `src/data/tasks.json` | ~50 lines |
| 66 | `import initialProjects from "@/data/projects.json"` | `src/data/projects.json` | ~30 lines |
| 67 | `import initialWishlist from "@/data/wishlist.json"` | `src/data/wishlist.json` | ~40 lines |
| 68 | `import initialActivities from "@/data/activities.json"` | `src/data/activities.json` | ~30 lines |

### Usage in AppContext.tsx

```typescript
const [tasks, setTasks] = useState<Task[]>(initialTasks as Task[])
const [projects, setProjects] = useState<Project[]>(initialProjects as Project[])
const [wishlist, setWishlist] = useState<WishlistItem[]>(initialWishlist as WishlistItem[])
const [activities, setActivities] = useState<ActivityLog[]>(initialActivities as ActivityLog[])
```

### Replacement

```typescript
const [tasks, setTasks] = useState<Task[]>([])
const [projects, setProjects] = useState<Project[]>([])
const [wishlist, setWishlist] = useState<WishlistItem[]>([])
const [activities, setActivities] = useState<ActivityLog[]>([])
```

Data will be loaded from API on mount via the existing `useEffect` hooks that call ApiClient.

---

## JSON Imports in Page Files

| File | Line | Import | Source |
|------|------|--------|--------|
| `src/app/harga-pertemanan/page.tsx` | 4 | `import eventsData from "@/data/events.json"` | `src/data/events.json` |
| `src/app/kenangan/page.tsx` | 5 | `import eventsData from "@/data/events.json"` | `src/data/events.json` |
| `src/app/kalender/page.tsx` | 5 | `import eventsData from "@/data/events.json"` | `src/data/events.json` |
| `src/app/statistik/page.tsx` | 5 | `import eventsData from "@/data/events.json"` | `src/data/events.json` |

These should be replaced with `apiClient.get('/api/events')`.

---

## Files to Delete

| File | Reason |
|------|--------|
| `src/data/tasks.json` | Replaced by `GET /api/tasks` |
| `src/data/projects.json` | Replaced by `GET /api/projects` |
| `src/data/wishlist.json` | Replaced by `GET /api/wishlist` |
| `src/data/activities.json` | Replaced by `GET /api/activity` |
| `src/data/events.json` | Replaced by `GET /api/events` |

---

## Status Summary

| JSON File | Import Locations | API Replacement | Status |
|-----------|-----------------|-----------------|--------|
| `tasks.json` | 1 (AppContext.tsx) | `GET /api/tasks` | 🔄 Pending |
| `projects.json` | 1 (AppContext.tsx) | `GET /api/projects` | 🔄 Pending |
| `wishlist.json` | 1 (AppContext.tsx) | `GET /api/wishlist` | 🔄 Pending |
| `activities.json` | 1 (AppContext.tsx) | `GET /api/activity` | 🔄 Pending |
| `events.json` | 4 (pages) | `GET /api/events` | 🔄 Pending |
