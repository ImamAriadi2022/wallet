# NexAI Mobile & Tablet UX Redesign — Category Based Navigation

## UX Flow

### Mobile / Tablet

```
App Open (workspace)
        │
        ▼
  ┌─────────────────────┐
  │   Category Launcher │  ← Home baru
  │   (HomePage)        │
  │                     │
  │  ┌───────────────┐  │
  │  │ Finance       │  │
  │  │ Productivity  │  │
  │  │ Travel        │  │
  │  │ Wishlist      │  │
  │  │ Privacy       │  │
  │  │ Collaboration │  │
  │  │ Agenda        │  │
  │  └───────────────┘  │
  └────────┬────────────┘
           │ tap kategori
           ▼
  ┌─────────────────────┐
  │ Category Workspace  │  ← Halaman spesifik kategori
  │                     │
  │  ┌───────────────┐  │
  │  │ Summary Cards │  │
  │  │ Quick Actions │  │
  │  │ Recent Data   │  │
  │  └───────────────┘  │
  │                     │
  │  Bottom Nav:        │
  │  [Home][item2]...   │  ← Dynamic, sesuai kategori
  └─────────────────────┘
           │ tap Bottom Nav item
           ▼
  ┌─────────────────────┐
  │ Feature Page        │  ← Route eksisting (e.g. /tasks)
  │                     │
  │  Bottom Nav tetap   │  ← Context-aware
  └─────────────────────┘
```

## Navigation Flow

### Bottom Navigation (Dynamic)

Bottom Navigation berubah secara dinamis berdasarkan kategori aktif:

| Kategori | Bottom Nav Items |
|----------|-----------------|
| **Finance** | Home, Accounts, Transactions, Reports, Settings |
| **Productivity** | Home, Tasks, Goals, Notes, Settings |
| **Travel** | Home, Trips, Budget, Places, Settings |
| **Wishlist** | Home, Wishlist, Collections, History, Settings |
| **Privacy** | Home, Vault, Passwords, Secure Notes, Settings |
| **Collaboration** | Home, Workspace, Members, Activity, Settings |
| **Agenda** | Home, Calendar, Timeline, Reminder, Settings |

Setiap Bottom Navigation memiliki maksimal 5 item (icon + label).

### State Preservation

- Kategori terakhir yang dikunjungi disimpan di `lastCategoryRef`
- Saat kembali ke Home, card kategori terakhir menampilkan badge "Continue"
- Klik "Continue Working" untuk kembali ke workspace kategori tersebut

### Home → Category Flow

1. User membuka aplikasi → melihat Category Launcher (grid kartu kategori)
2. User tap kartu kategori → masuk ke Category Workspace
3. Bottom Navigation berubah sesuai kategori
4. User tap "Home" di Bottom Nav → kembali ke Category Launcher
5. Kategori terakhir diingat dan muncul sebagai "Continue Working"

## Folder Structure

```
src/
├── context/
│   └── CategoryContext/
│       └── index.tsx              # Category state, nav config, last visited
│
├── device/
│   ├── icons.tsx                  # Icon resolver (string → LucideIcon)
│   ├── RootDeviceLayout.tsx       # Device detector + layout router
│   │
│   ├── mobile/
│   │   ├── MobileLayout.tsx       # Mobile layout wrapper
│   │   ├── BottomNavigation.tsx   # Dynamic bottom nav (mobile)
│   │   │
│   │   ├── home/
│   │   │   ├── HomePage.tsx       # Category Launcher (mobile)
│   │   │   ├── CategoryCard.tsx   # Single category card
│   │   │   └── CategoryGrid.tsx   # Category card grid
│   │   │
│   │   ├── finance/
│   │   │   └── FinanceWorkspace.tsx
│   │   ├── productivity/
│   │   │   └── ProductivityWorkspace.tsx
│   │   ├── travel/
│   │   │   └── TravelWorkspace.tsx
│   │   ├── wishlist/
│   │   │   └── WishlistWorkspace.tsx
│   │   ├── privacy/
│   │   │   └── PrivacyWorkspace.tsx
│   │   ├── collaboration/
│   │   │   └── CollaborationWorkspace.tsx
│   │   └── agenda/
│   │       └── AgendaWorkspace.tsx
│   │
│   └── tablet/
│       ├── TabletLayout.tsx       # Tablet layout wrapper
│       ├── BottomNavigation.tsx   # Dynamic bottom nav (tablet)
│       │
│       ├── home/
│       │   ├── HomePage.tsx       # Category Launcher (tablet)
│       │   ├── CategoryCard.tsx
│       │   └── CategoryGrid.tsx
│       │
│       ├── finance/
│       │   └── FinanceWorkspace.tsx
│       ├── productivity/
│       │   └── ProductivityWorkspace.tsx
│       ├── travel/
│       │   └── TravelWorkspace.tsx
│       ├── wishlist/
│       │   └── WishlistWorkspace.tsx
│       ├── privacy/
│       │   └── PrivacyWorkspace.tsx
│       ├── collaboration/
│       │   └── CollaborationWorkspace.tsx
│       └── agenda/
│           └── AgendaWorkspace.tsx
│
└── components/
    └── AppWrapper.tsx             # Modified: device-specific layout routing
```

## Dynamic Bottom Navigation Architecture

```
CategoryContext
  │
  ├── activeCategory: CategoryId     → kategori yang sedang aktif
  ├── setActiveCategory(id)          → ganti kategori
  ├── lastCategory: CategoryId | null → kategori terakhir (state preservation)
  ├── categoryConfig: CategoryConfig → konfigurasi kategori aktif
  ├── getNavItems(): BottomNavItem[] → daftar item bottom nav
  ├── isInCategoryWorkspace: boolean → apakah sedang dalam workspace kategori
  └── categories: CategoryConfig[]   → semua kategori tersedia
        │
        ▼
BottomNavigation.tsx (mobile / tablet)
  │
  ├── Membaca getNavItems() dari CategoryContext
  ├── Merender item dengan icon + label (max 5)
  ├── AnimatePresence untuk transisi item
  └── Link ke route masing-masing fitur
```

## Category Architecture

Setiap kategori didefinisikan dalam `CategoryConfig`:

```typescript
interface CategoryConfig {
  id: CategoryId
  name: string
  description: string
  icon: string       // Nama LucideIcon
  color: string      // Token warna (emerald, violet, sky, dll)
  navItems: BottomNavItem[]  // Max 5 item
}
```

Kategori workspace adalah halaman ringan yang menampilkan:
- Header dengan tombol back ke Home
- Ringkasan data (Net Worth, Active Tasks, dll)
- Quick Actions (link ke fitur spesifik)
- Data terbaru (Recent Transactions, Active Trips, dll)

## Mobile vs Tablet

| Aspek | Mobile | Tablet |
|-------|--------|--------|
| **Grid** | 1 column (list) | 2-3 columns |
| **Category Card** | Horizontal (icon + text) | Vertical (icon above text) |
| **Layout** | Full width | Max width dengan padding |
| **Bottom Nav** | Floating, rounded, 56px min | Floating, wider, 72px min |
| **Wrapper** | `block lg:hidden` | `hidden sm:block lg:hidden` |
| **Responsive** | Touch-friendly, 1 hand | Side bar ringan, layout luas |

Kedua device menggunakan pendekatan **mobile-first** dengan Tailwind breakpoints:
- Mobile: 0 - 767px
- Tablet: 768px - 1023px
- Desktop: 1024px+

## Integration Points

### AppWrapper.tsx
- Deteksi device via `useResponsive().isMobileOrTablet`
- Mobile/Tablet: render dalam `CategoryProvider` + `RootDeviceLayout`
- Desktop: tetap menggunakan layout eksisting (`Navbar` + `TopNavbar`)

### RootDeviceLayout.tsx
- Mendeteksi device (mobile/tablet/desktop)
- Route `/workspace` → Category Launcher atau Category Workspace
- Route lain → children dengan device chrome

### Workspace Page
- Tidak berubah (tetap merender `WorkspaceView`)
- Mobile/Tablet: RootDeviceLayout override tampilan di route `/workspace`
- Desktop: tetap merender `WorkspaceView` seperti biasa

## Existing Features (Preserved)

Semua fitur lama tetap berfungsi penuh:
- Finance (accounts, transactions, reports, stats)
- Tasks, Projects, Goals
- Travel, Teams, Activity
- Wishlist, Campaigns, Testimonials
- Settings, Profile, Billing
- AI, Calendar, Notifications
- Social (Kondangan, Kenangan, Harga Pertemanan)

Tidak ada perubahan pada:
- API routes
- Database schema
- Business logic
- Desktop layout

## Migration Summary

1. **New**: `src/context/CategoryContext/` — state management kategori
2. **New**: `src/device/` — komponen spesifik device (mobile/tablet)
3. **Modified**: `src/components/AppWrapper.tsx` — device-aware layout routing
4. **No change**: All existing routes, components, and business logic

## Future Scalability

- **New Category**: Tambah entry di `CATEGORIES` array di `CategoryContext`
- **New Workspace Page**: Buat file baru di `device/mobile/<category>/` dan `device/tablet/<category>/`
- **New Feature**: Tambah item di `navItems` (max 5) untuk kategori yang sesuai
- **Customization**: Per-page bottom nav override melalui `CategoryContext`
- **Desktop**: Dapat diperluas dengan menambahkan `device/desktop/` structure
